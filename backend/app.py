
# app.py - Locaa AI SaaS Backend v2.5
import os
import uuid
import json
import threading
import time
import random
import secrets
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required, decode_token, create_access_token
from dotenv import load_dotenv

# Import models and auth
from database.models import db, User, Job, SubscriptionPlan, APIUsage, AuditLog, UserBrandingConfig
from core.auth_routes import auth_bp
from core.payment_routes import payment_bp
from core.scheduled_routes import scheduled_bp
from core.batch_routes import batch_bp
from core.admin_routes import admin_bp
from core.invite_routes import invite_bp
from core.watermark_routes import watermark_bp
from core.integrations_routes import integrations_bp
from core.oauth_routes import oauth_bp
from core.branding_routes import branding_bp
from core.publishing_routes import publishing_bp  # NEW: Multi-platform publishing
from core.analytics_routes import analytics_bp
from core.notifications_routes import notifications_bp
from core.ai_routes import ai_bp
from utils.auth import get_current_user, user_required, check_subscription_limit
from utils.auth import track_api_usage
from utils.notifications import create_notification
from utils.logger import log
from utils.youtube import extract_youtube_video_id, normalize_youtube_url
from core.email_handler import init_mail, send_otp_email

# Import core modules
from core.video_watcher import check_new_video
from core.youtube_uploader import upload_short
from core.clip_generator import generate_ai_clips
from core.video_downloader import download_video
from utils.text_utils import generate_title, generate_description
from utils.redis_cache import get_json, set_json

load_dotenv()

JOB_QUEUE_MODE = (os.getenv('JOB_QUEUE_MODE') or 'thread').strip().lower()
IS_PRODUCTION = (os.getenv('FLASK_ENV') or '').strip().lower() == 'production'
if IS_PRODUCTION and JOB_QUEUE_MODE != 'celery':
    raise RuntimeError('Production requires JOB_QUEUE_MODE=celery; do not process video jobs inside web workers.')


def _is_weak_secret(value):
    if not value or len(value) < 32:
        return True
    lowered = value.strip().lower()
    return any(marker in lowered for marker in (
        'change-this', 'change-in-production', 'super-secret',
        'your-secret', 'replace-me', 'placeholder', 'example-secret'
    ))


# Initialize Flask app
app = Flask(__name__)
backend_dir = os.path.dirname(os.path.abspath(__file__))
instance_db_path = os.path.join(backend_dir, 'instance', 'locaa_ai.db')
os.makedirs(os.path.dirname(instance_db_path), exist_ok=True)

jwt_secret = os.getenv('JWT_SECRET_KEY')
flask_secret = os.getenv('SECRET_KEY')
if IS_PRODUCTION:
    if _is_weak_secret(jwt_secret):
        raise RuntimeError('Production requires a strong JWT_SECRET_KEY (at least 32 characters).')
    if _is_weak_secret(flask_secret):
        raise RuntimeError('Production requires a separate strong SECRET_KEY (at least 32 characters).')
    if jwt_secret == flask_secret:
        raise RuntimeError('SECRET_KEY and JWT_SECRET_KEY must be different in production.')
else:
    jwt_secret = jwt_secret or secrets.token_urlsafe(48)
    flask_secret = flask_secret or jwt_secret

app.config['SECRET_KEY'] = flask_secret
database_url = os.getenv('DATABASE_URL')
if IS_PRODUCTION and (
    not database_url
    or not database_url.startswith(('postgresql://', 'postgresql+psycopg2://'))
):
    raise RuntimeError('Production requires DATABASE_URL to point to PostgreSQL.')
app.config['SQLALCHEMY_DATABASE_URI'] = database_url or f"sqlite:///{instance_db_path.replace(os.sep, '/')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = jwt_secret
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', '24')))
# Bearer tokens are accepted from headers only. The SSE endpoint validates its
# query token explicitly to preserve EventSource support.
app.config['JWT_TOKEN_LOCATION'] = ['headers']
app.config['SESSION_COOKIE_SECURE'] = IS_PRODUCTION
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)

cors_origins_env = os.getenv('CORS_ORIGINS') or os.getenv('FRONTEND_URL')
if IS_PRODUCTION and not cors_origins_env:
    raise RuntimeError('Production requires CORS_ORIGINS or FRONTEND_URL to be explicitly configured.')
if not cors_origins_env:
    cors_origins_env = 'http://localhost:5173,http://localhost:3000'
cors_origins = [origin.strip() for origin in cors_origins_env.split(',') if origin.strip()]
if not cors_origins or (IS_PRODUCTION and '*' in cors_origins):
    raise RuntimeError('CORS must use an explicit origin allowlist; wildcard origins are not allowed in production.')

CORS(app, resources={r"/api/*": {"origins": cors_origins}}, supports_credentials=False)

# Initialize email
init_mail(app)

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(payment_bp)
app.register_blueprint(scheduled_bp)
app.register_blueprint(batch_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(invite_bp)
app.register_blueprint(watermark_bp)
app.register_blueprint(integrations_bp)
app.register_blueprint(oauth_bp)
app.register_blueprint(branding_bp)
app.register_blueprint(publishing_bp)  # NEW: Multi-platform publishing
app.register_blueprint(analytics_bp)
app.register_blueprint(notifications_bp)
app.register_blueprint(ai_bp)

# Create tables
with app.app_context():
    db.create_all()
    
    # Ensure video directories exist
    base_dir = os.path.dirname(os.path.dirname(__file__))
    video_dirs = [
        os.path.join(base_dir, "videos", "full_videos"),
        os.path.join(base_dir, "videos", "clips"),
        os.path.join(base_dir, "videos", "temp"),
        os.path.join(base_dir, "backend", "uploads")
    ]
    for dir_path in video_dirs:
        os.makedirs(dir_path, exist_ok=True)
    
    log("Database tables and video directories initialized")


# ==================== API USAGE TRACKING ====================

@app.before_request
def _record_request_start():
    """Stamp request start time for response-time calculation."""
    import time
    from flask import g
    g._request_start = time.monotonic()


@app.after_request
def _track_authenticated_api_usage(response):
    """Record API activity for authenticated users without storing request secrets."""
    import time
    from flask import g
    try:
        current_user = getattr(g, 'current_user', None)
        if (
            current_user
            and request.path.startswith('/api/')
            and not request.path.startswith('/api/admin/')
            and request.path != '/api/auth/api-key'
        ):
            elapsed_ms = round((time.monotonic() - getattr(g, '_request_start', time.monotonic())) * 1000, 2)
            track_api_usage(
                user_id=current_user.id,
                endpoint=request.path,
                method=request.method,
                status_code=response.status_code,
                response_time_ms=elapsed_ms,
            )
    except Exception:
        pass  # Activity tracking must never break a user request.
    return response


@app.after_request
def _apply_security_headers(response):
    """Apply conservative browser security and cache headers."""
    response.headers.setdefault('X-Content-Type-Options', 'nosniff')
    response.headers.setdefault('X-Frame-Options', 'DENY')
    response.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.setdefault('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    if request.path.startswith('/api/auth/'):
        response.headers['Cache-Control'] = 'no-store'
    if IS_PRODUCTION:
        response.headers.setdefault('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    return response


# ==================== HEALTH & INFO ====================

@app.route("/", methods=["GET"])
def home():
    """Home endpoint"""
    return jsonify({
        "product": "Locaa AI",
        "status": "API running 🚀",
        "version": "2.0.0",
        "type": "SaaS Backend"
    })


@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint"""
    dubbing_ready = True
    try:
        from core.asr_engine import transcribe_audio_file  # noqa: F401
    except Exception:
        dubbing_ready = False

    ytdlp_ver = "2026.08.19"
    try:
        import yt_dlp.version
        ytdlp_ver = getattr(yt_dlp.version, "__version__", "2026.08.19")
    except Exception:
        pass

    return jsonify({
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "database": "connected",
        "dubbing_ready": dubbing_ready,
        "ytdlp_version": ytdlp_ver
    })


@app.route("/api/plans", methods=["GET"])
def get_subscription_plans():
    """Get available subscription plans using a short-lived shared Redis cache."""
    cache_key = "locaa:plans:active:v1"
    cached_plans = get_json(cache_key)
    if cached_plans is not None:
        return jsonify(cached_plans), 200

    plans = SubscriptionPlan.query.filter_by(is_active=True).all()
    payload = [{
        'id': plan.id,
        'name': plan.name,
        'price_monthly': plan.price_monthly,
        'price_yearly': plan.price_yearly,
        'videos_per_month': plan.videos_per_month,
        'clips_per_video': plan.clips_per_video,
        'api_access': plan.api_access,
        'priority_support': plan.priority_support,
        'custom_branding': plan.custom_branding,
        'description': plan.description
    } for plan in plans]
    set_json(cache_key, payload, ttl_seconds=60)
    return jsonify(payload), 200


# ==================== OTP & EMAIL VERIFICATION ====================

# In-memory OTP storage (replace with Redis in production)
otp_storage = {}


def enqueue_video_processing(job_id):
    """Dispatch processing jobs to Celery or a local thread in development."""
    if JOB_QUEUE_MODE == 'celery':
        try:
            from tasks import process_video_job

            process_video_job.delay(job_id)
            log(f"Job {job_id} queued via Celery")
            return True
        except Exception as exc:
            log(f"Celery enqueue failed for job {job_id}: {exc}", level='error')
            if IS_PRODUCTION:
                return False

    if IS_PRODUCTION:
        log("Refusing to run video processing in a web-process thread in production.", level='error')
        return False

    thread = threading.Thread(target=process_video_background, args=(job_id,))
    thread.daemon = True
    thread.start()
    log(f"Job {job_id} started in local background thread")
    return True

@app.route("/api/send-otp", methods=["POST"])
def send_otp():
    """Send OTP to email for verification"""
    data = request.get_json()
    email = data.get('email')
    
    if not email:
        return jsonify({'error': 'Email is required'}), 400
    
    # Validate email format
    import re
    if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
        return jsonify({'error': 'Invalid email format'}), 400
    
    try:
        # Generate 6-digit OTP
        otp_code = str(random.randint(100000, 999999))
        
        # Store OTP with expiration (10 minutes)
        otp_storage[email] = {
            'code': otp_code,
            'expires_at': datetime.utcnow() + timedelta(minutes=10),
            'attempts': 0
        }
        
        # Send OTP via email
        email_sent = send_otp_email(email, otp_code)
        if not email_sent:
            log(f"Failed to send OTP email to {email}, but logging OTP: {otp_code}", level='warning')
        else:
            log(f"OTP email sent successfully to {email}")
        
        # Development mode: Log OTP for testing
        log(f"[DEV MODE] OTP Code for {email}: {otp_code}", level='info')
        
        return jsonify({
            'message': 'OTP sent to your email',
            'email': email,
            'expires_in': 600  # seconds
        }), 200
        
    except Exception as e:
        log(f"Error sending OTP: {str(e)}", level='error')
        return jsonify({'error': 'Failed to send OTP'}), 500


@app.route("/api/verify-otp", methods=["POST"])
def verify_otp():
    """Verify OTP sent to email"""
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')
    
    if not email or not otp:
        return jsonify({'error': 'Email and OTP are required'}), 400
    
    try:
        if email not in otp_storage:
            return jsonify({'error': 'No OTP request found for this email'}), 400
        
        otp_data = otp_storage[email]
        
        # Check if OTP expired
        if datetime.utcnow() > otp_data['expires_at']:
            del otp_storage[email]
            return jsonify({'error': 'OTP has expired'}), 400
        
        # Check attempts
        if otp_data['attempts'] >= 5:
            del otp_storage[email]
            return jsonify({'error': 'Too many failed attempts'}), 429
        
        # Verify OTP
        if otp != otp_data['code']:
            otp_data['attempts'] += 1
            return jsonify({'error': 'Invalid OTP'}), 400
        
        # OTP verified successfully
        del otp_storage[email]
        
        return jsonify({
            'message': 'OTP verified successfully',
            'email': email,
            'verified': True
        }), 200
        
    except Exception as e:
        log(f"Error verifying OTP: {str(e)}", level='error')
        return jsonify({'error': 'Failed to verify OTP'}), 500



# ==================== BACKGROUND PROCESSING ====================

def process_video_background(job_id):
    """
    Background worker to actually download and process videos
    Runs in a separate thread to avoid blocking API responses
    """
    with app.app_context():
        try:
            job = Job.query.get(job_id)
            if not job:
                log(f"Job {job_id} not found for processing", level='error')
                return
            
            log(f"Starting background processing for job {job_id} in '{job.processing_type}' mode")
            
            # Phase 1: Download video (Skip if local upload)
            if not job.video_id.startswith('local_'):
                job.current_step = "Initializing download from YouTube..."
                job.status = "downloading"
                db.session.commit()
                
                last_update_percent = [-10] # Using list for closure mutation
                def update_download_progress(percent):
                    """Callback to update download progress"""
                    try:
                        # Throttle updates to every 5%
                        if percent < 100 and percent - last_update_percent[0] < 5:
                            return
                        last_update_percent[0] = percent
                        
                        # Check if job was cancelled during download
                        job_check = Job.query.get(job_id)
                        if job_check and job_check.status == "cancelled":
                            log(f"Job {job_id} cancelled during download")
                            return False  # Signal to stop download
                        
                        job.download_progress = int(percent)
                        job.current_step = f"Downloading video... {int(percent)}%"
                        job.progress = int(percent * 0.5)  # Download is 50% of total
                        db.session.commit()
                    except Exception as e:
                        log(f"Error updating download progress: {e}", level='error')
                
                # Actually download the video and capture real error
                success, download_error = download_video(
                    job.video_id,
                    progress_callback=update_download_progress,
                    return_details=True,
                )
                
                # Check if cancelled after download attempt
                job = Job.query.get(job_id)
                if job.status == "cancelled":
                    log(f"Job {job_id} was cancelled during download")
                    return
                
                if not success:
                    job.status = "failed"
                    job.error_message = download_error or "Failed to download video from YouTube"
                    job.current_step = "Download failed"
                    db.session.commit()
                    log(f"Job {job_id} failed: {job.error_message}", level='error')
                    return
            
            job.download_progress = 100
            job.current_step = "Download complete! Processing video..."
            job.progress = 50
            db.session.commit()
            time.sleep(1)
            
            # Check if cancelled before processing
            job = Job.query.get(job_id)
            if job.status == "cancelled":
                log(f"Job {job_id} was cancelled before processing")
                return
            
            # Resolve source video for this specific job only (avoid cross-job file mixups).
            video_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "videos", "full_videos")
            if job.video_id.startswith('local_'):
                video_path = os.path.join(video_dir, f"{job.video_id}.mp4")
            else:
                candidates = [
                    f for f in os.listdir(video_dir)
                    if f.lower().endswith('.mp4') and (f.startswith(f"{job.video_id}__") or job.video_id in f)
                ]

                if not candidates:
                    job.status = "failed"
                    job.error_message = "Downloaded file for this video was not found"
                    job.current_step = "Download file missing"
                    db.session.commit()
                    return

                candidates.sort(key=lambda x: os.path.getmtime(os.path.join(video_dir, x)), reverse=True)
                video_path = os.path.join(video_dir, candidates[0])

            if not os.path.exists(video_path):
                job.status = "failed"
                job.error_message = "Video file not found after download"
                job.current_step = "Download file missing"
                db.session.commit()
                return
            
            log(f"Processing video: {video_path} (mode: {job.processing_type})")
            
            # Phase 2: Process based on type
            extra_config = job.get_clips_data() if job.get_clips_data() else {}
            target_language = extra_config.get('target_language')
            
            if job.processing_type == 'full_video':
                if target_language:
                    # AI Dubbing Pipeline
                    job.status = "processing"
                    job.current_step = f"Starting AI Dubbing to {target_language}..."
                    job.progress = 60
                    db.session.commit()
                    
                    from core.video_dubber import process_dubbing_pipeline
                    
                    def dubbing_status_callback(msg, progress_val):
                        current_prog = 60 + int((progress_val / 100) * 35)
                        try:
                            # Re-fetch job to avoid stale session
                            j = Job.query.get(job_id)
                            if j and j.status != "cancelled":
                                j.current_step = msg
                                j.progress = current_prog
                                db.session.commit()
                        except:
                            pass
                            
                    base_dir = os.path.dirname(os.path.dirname(__file__))
                    temp_dir = os.path.join(base_dir, "videos", "temp")
                    output_dir = os.path.join(base_dir, "videos", "full_videos")
                    
                    try:
                        branding_row = UserBrandingConfig.query.filter_by(
                            user_id=job.user_id,
                            project_type='full_video'
                        ).first()
                        branding_config = branding_row.get_config() if branding_row else {}
                        overrides = extra_config.get('branding_overrides') if isinstance(extra_config, dict) else {}
                        if isinstance(overrides, dict):
                            branding_config.update(overrides)
                        
                        dubbed_vid, thumb = process_dubbing_pipeline(
                            video_path=video_path,
                            target_language=target_language,
                            temp_dir=temp_dir,
                            output_dir=output_dir,
                            logo_path=job.logo_path,
                            branding_config=branding_config,
                            status_callback=dubbing_status_callback
                        )
                        
                        job = Job.query.get(job_id)
                        if job.status == "cancelled": return
                        
                        job.clips_generated = 1
                        job.total_clips = 1
                        job.thumbnail_url = os.path.basename(thumb) if thumb else None
                        
                        # Store the downloaded dubbed video path for publishing
                        extra_config['dubbed_video_path'] = dubbed_vid
                        job.set_clips_data(extra_config)
                        
                        job.progress = 100
                        job.status = "completed"
                        job.current_step = "AI Dubbing complete! Ready for publishing."
                        job.completed_at = datetime.utcnow()
                        db.session.commit()

                        create_notification(
                            user_id=job.user_id,
                            notif_type='success',
                            source='jobs',
                            title='Dubbing Completed',
                            message=f"Your dubbed video is ready in {target_language.capitalize()}.",
                            meta={'job_id': job.id, 'status': 'completed'}
                        )
                        
                        log(f"Job {job_id} completed AI Dubbing successfully to {target_language}")
                    except Exception as e:
                        job = Job.query.get(job_id)
                        job.status = "failed"
                        job.error_message = f"AI Dubbing failed: {str(e)}"
                        job.current_step = "Dubbing failed"
                        db.session.commit()
                        create_notification(
                            user_id=job.user_id,
                            notif_type='error',
                            source='jobs',
                            title='Dubbing Failed',
                            message=f"Job {job.id} failed during dubbing. {str(e)[:140]}",
                            meta={'job_id': job.id, 'status': 'failed'}
                        )
                        log(f"Job {job_id} AI Dubbing failed: {e}", level='error')
                        return
                        
                else:
                    # Full video upload mode - skip clip generation
                    job.status = "processing"
                    job.current_step = "Preparing full video for upload..."
                    job.progress = 75
                    db.session.commit()
                    time.sleep(1)
                    
                    # Check if cancelled
                    job = Job.query.get(job_id)
                    if job.status == "cancelled":
                        log(f"Job {job_id} cancelled before full video upload")
                        return
                    
                    job.clips_generated = 0
                    job.total_clips = 0
                    job.progress = 100
                    job.status = "completed"
                    job.current_step = "Full video ready for publishing!"
                    job.completed_at = datetime.utcnow()
                    db.session.commit()

                    create_notification(
                        user_id=job.user_id,
                        notif_type='success',
                        source='jobs',
                        title='Processing Completed',
                        message='Your full video is ready for publishing.',
                        meta={'job_id': job.id, 'status': 'completed'}
                    )
                    
                    log(f"Job {job_id} completed in full_video mode")
                
            else:
                # Clips mode - generate AI clips
                job.status = "processing"
                job.current_step = "Analyzing video content..."
                job.total_clips = 5  # Default, will be updated by clip generator
                db.session.commit()
                
                # Check if cancelled
                job = Job.query.get(job_id)
                if job.status == "cancelled":
                    log(f"Job {job_id} cancelled before clip generation")
                    return
                
                try:
                    job.current_step = "Generating AI clips..."
                    db.session.commit()

                    branding_row = UserBrandingConfig.query.filter_by(
                        user_id=job.user_id,
                        project_type='clips'
                    ).first()
                    branding_config = branding_row.get_config() if branding_row else {}
                    overrides = extra_config.get('branding_overrides') if isinstance(extra_config, dict) else {}
                    if isinstance(overrides, dict):
                        branding_config.update(overrides)

                    # Request-level logo_path should override saved branding when provided.
                    if job.logo_path:
                        branding_config['logo_path'] = job.logo_path
                    
                    clips = generate_ai_clips(video_path, branding_config=branding_config)
                    
                    # Check if cancelled after clip generation
                    job = Job.query.get(job_id)
                    if job.status == "cancelled":
                        log(f"Job {job_id} cancelled after clip generation")
                        return
                    
                    job.clips_generated = len(clips) if clips else 0
                    job.clips_completed = job.clips_generated
                    job.total_clips = job.clips_generated

                    if clips:
                        extra_config['generated_clips'] = [os.path.basename(c) for c in clips]
                        job.set_clips_data(extra_config)
                        
                        if not job.thumbnail_url:
                            try:
                                thumb_dir = os.path.join(base_dir, "videos", "clips", "thumbnails")
                                os.makedirs(thumb_dir, exist_ok=True)
                                from core.thumbnail_generator import extract_frame
                                thumb_filename = f"{job_id}_thumb.jpg"
                                thumb_target = os.path.join(thumb_dir, thumb_filename)
                                if extract_frame(clips[0], thumb_target, timestamp="00:00:01"):
                                    job.thumbnail_url = thumb_filename
                            except Exception as ex_thumb:
                                log(f"Thumbnail generation error for job {job_id}: {ex_thumb}", level='warning')
                    
                    # --- AUTO-PUBLISH LOGIC ---
                    auto_publish = extra_config.get("publish_platforms", [])
                    if auto_publish and clips:
                        job.current_step = "Auto-publishing clips..."
                        db.session.commit()
                        try:
                            if 'youtube' in auto_publish:
                                from core.youtube_uploader import upload_short
                                title = f"{job.title[:60] if job.title else 'AI Generated Clip'} #shorts"
                                desc = "Generated via Locaa AI\n#shorts #viral #ai"
                                upload_short(clips[0], title, desc)
                                job.youtube_uploaded = True
                                log(f"Job {job_id} auto-published to YouTube successfully")
                        except Exception as e:
                            create_notification(
                                user_id=job.user_id,
                                notif_type='warning',
                                source='jobs',
                                title='Auto-Publish Failed',
                                message=f"Processing finished but auto-publish failed: {str(e)[:140]}",
                                meta={'job_id': job.id, 'stage': 'auto-publish'}
                            )
                            log(f"Auto-publish failed for job {job_id}: {e}", level='error')
                    
                    job.progress = 100
                    job.status = "completed"
                    job.current_step = "Processing complete!"
                    job.completed_at = datetime.utcnow()
                    db.session.commit()

                    create_notification(
                        user_id=job.user_id,
                        notif_type='success',
                        source='jobs',
                        title='Clips Ready',
                        message=f"Your job is complete with {job.clips_generated} clips generated.",
                        meta={'job_id': job.id, 'clips_generated': job.clips_generated}
                    )
                    
                    log(f"Job {job_id} completed successfully with {job.clips_generated} clips")
                    
                except Exception as e:
                    job.status = "failed"
                    job.error_message = f"Clip generation failed: {str(e)}"
                    job.current_step = "Clip generation failed"
                    db.session.commit()
                    create_notification(
                        user_id=job.user_id,
                        notif_type='error',
                        source='jobs',
                        title='Clip Generation Failed',
                        message=f"Job {job.id} failed while generating clips. {str(e)[:140]}",
                        meta={'job_id': job.id, 'status': 'failed'}
                    )
                    log(f"Job {job_id} clip generation failed: {e}", level='error')
                
        except Exception as e:
            log(f"Critical error in background processing for job {job_id}: {e}", level='error')
            try:
                job = Job.query.get(job_id)
                if job:
                    job.status = "failed"
                    job.error_message = str(e)
                    job.current_step = "Processing failed"
                    db.session.commit()
                    create_notification(
                        user_id=job.user_id,
                        notif_type='error',
                        source='jobs',
                        title='Processing Failed',
                        message=f"Job {job.id} encountered a critical error. {str(e)[:140]}",
                        meta={'job_id': job.id, 'status': 'failed'}
                    )
            except:
                pass


def _resolve_publish_video_path(job, preferred_path=None):
    """Resolve a video file path for publishing based on job type."""
    if preferred_path and os.path.exists(preferred_path):
        return preferred_path

    extra_config = job.get_clips_data() if job.get_clips_data() else {}
    dubbed_path = extra_config.get('dubbed_video_path')
    if job.processing_type == "full_video" and dubbed_path and os.path.exists(dubbed_path):
        return dubbed_path

    base_dir = os.path.dirname(os.path.dirname(__file__))
    target_dir = "full_videos" if job.processing_type == "full_video" else "clips"
    video_dir = os.path.join(base_dir, "videos", target_dir)

    if not os.path.isdir(video_dir):
        return None

    candidates = [
        os.path.join(video_dir, f)
        for f in os.listdir(video_dir)
        if f.lower().endswith(".mp4")
    ]

    if not candidates:
        return None

    # Prefer filenames containing the source video id for better match.
    id_matches = [p for p in candidates if job.video_id and job.video_id in os.path.basename(p)]
    selected = id_matches if id_matches else candidates
    selected.sort(key=os.path.getmtime, reverse=True)
    return selected[0]


# ==================== VIDEO PROCESSING API ====================

@app.route("/api/process-video", methods=["POST"])
@jwt_required()
def process_video():
    """
    Process YouTube video - Extract clips, add logo, prepare for publishing
    """
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    # Check subscription limits
    can_process, message = check_subscription_limit(user, 'videos')
    if not can_process:
        return jsonify({"error": message}), 403
    
    try:
        is_multipart = request.content_type and request.content_type.startswith('multipart/form-data')
        
        if is_multipart:
            data = request.form.to_dict()
            video_file = request.files.get("video_file")
            logo_file = request.files.get("logo_file")
            youtube_url = data.get("youtube_url", "").strip()
            publish_platforms_str = data.get("publish_platforms")
            if publish_platforms_str:
                try:
                    publish_platforms = json.loads(publish_platforms_str)
                except:
                    publish_platforms = []
            else:
                publish_platforms = []
        else:
            data = request.get_json(silent=True) or {}
            youtube_url = (data.get("youtube_url") or "").strip()
            video_file = None
            logo_file = None
            publish_platforms = data.get("publish_platforms", [])
            
        logo_path = data.get("logo_path")
        processing_type = data.get("processing_type", "clips")  # 'clips' or 'full_video'
        target_language = data.get("target_language") # Optional, for dubbing
        branding_overrides_raw = data.get("branding_overrides")

        branding_overrides = {}
        if branding_overrides_raw:
            if isinstance(branding_overrides_raw, str):
                try:
                    branding_overrides = json.loads(branding_overrides_raw)
                except Exception:
                    branding_overrides = {}
            elif isinstance(branding_overrides_raw, dict):
                branding_overrides = branding_overrides_raw
        
        if not youtube_url and not video_file:
            return jsonify({"error": "youtube_url or video_file is required"}), 400
        
        if processing_type not in ['clips', 'full_video']:
            return jsonify({"error": "Invalid processing_type. Must be 'clips' or 'full_video'"}), 400
        
        job_id = str(uuid.uuid4())[:8]

        # Save logo file if uploaded directly
        if logo_file and getattr(logo_file, "filename", ""):
            upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend", "uploads")
            os.makedirs(upload_dir, exist_ok=True)
            ext = os.path.splitext(logo_file.filename)[1] or ".png"
            saved_logo_name = f"logo_{job_id}_{int(time.time())}{ext}"
            saved_logo_path = os.path.join(upload_dir, saved_logo_name)
            logo_file.save(saved_logo_path)
            logo_path = saved_logo_path
        
        if video_file:
            video_id = f"local_{job_id}"
            canonical_url = f"local://{video_id}"
            # Ensure dir exists and save
            video_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "videos", "full_videos")
            os.makedirs(video_dir, exist_ok=True)
            video_file.save(os.path.join(video_dir, f"{video_id}.mp4"))
        else:
            video_id = extract_youtube_video_id(youtube_url)
            if not video_id:
                return jsonify({
                    "error": "Invalid YouTube URL. Supported: watch, shorts, youtu.be, embed, or raw 11-char video ID"
                }), 400
            canonical_url = normalize_youtube_url(video_id)
        
        # Create job in database
        job = Job(
            id=job_id,
            user_id=user.id,
            video_id=video_id,
            youtube_url=canonical_url,
            status="downloading",
            progress=0,
            logo_path=logo_path,
            processing_type=processing_type
        )
        
        # Store extra config in clips_data JSON to avoid database migration
        extra_config = {}
        if target_language:
            extra_config['target_language'] = target_language
        if publish_platforms:
            extra_config['publish_platforms'] = publish_platforms
        if branding_overrides:
            extra_config['branding_overrides'] = branding_overrides
        
        if extra_config:
            job.set_clips_data(extra_config)
            
        db.session.add(job)
        user.videos_processed += 1
        db.session.commit()
        
        # Log action
        audit_log = AuditLog(
            user_id=user.id,
            action='video_processing_started',
            resource='Job',
            details=json.dumps({'job_id': job_id, 'video_id': video_id, 'type': processing_type, 'language': target_language})
        )
        db.session.add(audit_log)
        db.session.commit()
        
        # Start background processing using configured queue mode.
        if not enqueue_video_processing(job_id):
            job.status = 'failed'
            job.current_step = 'Background queue unavailable'
            job.error_message = 'The video processing queue is unavailable. Please retry shortly.'
            db.session.commit()
            return jsonify({'error': job.error_message, 'job_id': job_id}), 503

        log(f"Job {job_id} created and processing started for user {user.id}")
        
        return jsonify({
            "job_id": job_id,
            "video_id": video_id,
            "youtube_url": canonical_url,
            "processing_type": processing_type,
            "target_language": target_language,
            "status": "processing_started",
            "message": f"Video processing started in '{processing_type}' mode. Check status for updates."
        }), 202
        
    except Exception as e:
        log(f"Error processing video: {str(e)}", level="error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/jobs", methods=["GET"])
@jwt_required()
def get_jobs():
    """Get all jobs for current user"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    jobs = Job.query.filter_by(user_id=user.id).order_by(Job.created_at.desc()).all()
    
    return jsonify([job.to_dict() for job in jobs]), 200


@app.route("/api/jobs/stream-token", methods=["POST"])
@jwt_required()
def create_jobs_stream_token():
    """Issue a short-lived token scoped only to the jobs SSE endpoint."""
    user = get_current_user()
    if not user or not user.is_active:
        return jsonify({"error": "Unauthorized"}), 401

    stream_token = create_access_token(
        identity=str(user.id),
        additional_claims={"purpose": "jobs_stream"},
        expires_delta=timedelta(seconds=90)
    )
    return jsonify({"stream_token": stream_token, "expires_in": 90}), 200


@app.route("/api/jobs/stream", methods=["GET"])
def stream_jobs():
    """SSE endpoint; accepts only a short-lived, stream-scoped token."""
    token = request.args.get('stream_token')
    if not token:
        return jsonify({"error": "Unauthorized", "message": "Stream token required"}), 401

    try:
        decoded = decode_token(token)
        if decoded.get('purpose') != 'jobs_stream':
            return jsonify({"error": "Unauthorized", "message": "Invalid stream token"}), 401
        user_id_val = decoded.get('sub') or decoded.get('user_id')
        if not user_id_val:
            return jsonify({"error": "Unauthorized", "message": "Invalid token payload"}), 401
        user_id = int(user_id_val)
    except Exception:
        return jsonify({"error": "Unauthorized", "message": "Invalid or expired stream token"}), 401

    user = User.query.get(user_id)
    if not user or not user.is_active:
        return jsonify({"error": "Unauthorized", "message": "User not found or inactive"}), 401

    def generate_jobs_events():
        # Emit initial jobs list immediately
        try:
            with app.app_context():
                user_jobs = Job.query.filter_by(user_id=user_id).order_by(Job.created_at.desc()).all()
                payload = json.dumps({"jobs": [j.to_dict() for j in user_jobs]})
                yield f"event: jobs\ndata: {payload}\n\n"
        except Exception as e:
            log(f"Job stream initial emit failed: {e}", level='warning')

        while True:
            time.sleep(2)
            try:
                with app.app_context():
                    db.session.expire_all()
                    user_jobs = Job.query.filter_by(user_id=user_id).order_by(Job.created_at.desc()).all()
                    payload = json.dumps({"jobs": [j.to_dict() for j in user_jobs]})
                    yield f"event: jobs\ndata: {payload}\n\n"
            except GeneratorExit:
                break
            except Exception as e:
                log(f"Job stream loop error: {e}", level='warning')
                break

    return Response(
        stream_with_context(generate_jobs_events()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-store, no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@app.route("/api/jobs/<job_id>", methods=["GET"])
@jwt_required()
def get_job(job_id):
    """Get specific job details"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    
    if not job:
        return jsonify({"error": "Job not found"}), 404
    
    return jsonify(job.to_dict()), 200


@app.route("/api/status/<job_id>", methods=["GET"])
@jwt_required()
def get_status(job_id):
    """Get job processing status"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    
    if not job:
        return jsonify({"error": "Job not found"}), 404
    
    return jsonify({
        "job_id": job.id,
        "status": job.status,
        "progress": job.progress,
        "clips_generated": job.clips_generated,
        "clips_published": job.clips_published,
        "error_message": job.error_message,
        "title": job.title,
        "description": job.description,
        "duration": job.duration,
        "youtube_uploaded": job.youtube_uploaded,
        "instagram_uploaded": job.instagram_uploaded
    }), 200


@app.route("/api/upload-logo", methods=["POST"])
@jwt_required()
def upload_logo():
    """Upload logo for processing"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    if 'file' not in request.files:
        return jsonify({"error": "No file provided"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400
    
    # Validate file type
    if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif')):
        return jsonify({"error": "Invalid file type. Allowed: PNG, JPG, GIF"}), 400
    
    try:
        # Create uploads directory if it doesn't exist
        upload_dir = os.path.join(os.path.dirname(__file__), 'uploads', str(user.id))
        os.makedirs(upload_dir, exist_ok=True)
        
        # Save file with unique name
        filename = f"logo_{datetime.utcnow().timestamp()}_{file.filename}"
        filepath = os.path.join(upload_dir, filename)
        file.save(filepath)
        
        return jsonify({
            "message": "Logo uploaded successfully",
            "logo_path": filepath,
            "filename": filename
        }), 200
    
    except Exception as e:
        log(f"Error uploading logo: {str(e)}", level="error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/publish/<job_id>", methods=["POST"])
@jwt_required()
def publish_job(job_id):
    """Publish job clips to YouTube/Instagram"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    
    if not job:
        return jsonify({"error": "Job not found"}), 404
    
    if job.status != "completed":
        return jsonify({"error": "Job must be completed before publishing"}), 400
    
    data = request.json or {}
    publish_to_youtube = data.get('youtube', True)
    publish_to_instagram = data.get('instagram', False)
    title = (data.get('title') or '').strip()
    description = (data.get('description') or '').strip()
    
    try:
        # Publish to YouTube
        if publish_to_youtube:
            video_path = _resolve_publish_video_path(job, preferred_path=data.get('video_path'))
            if not video_path:
                return jsonify({"error": "No processed video found for publishing"}), 400

            if not title:
                title = generate_title(video_path)
            if not description:
                description = generate_description()

            uploaded_video_id = upload_short(video_path, title, description)
            job.youtube_uploaded = bool(uploaded_video_id)
        
        # Publish to Instagram
        if publish_to_instagram:
            # Instagram publishing logic
            job.instagram_uploaded = True
        
        job.last_published_at = datetime.utcnow()
        job.clips_published = job.clips_generated if job.processing_type == 'clips' else int(job.youtube_uploaded)
        user.uploads_published += 1
        
        db.session.commit()
        
        return jsonify({
            "message": "Publishing completed",
            "youtube_uploaded": job.youtube_uploaded,
            "instagram_uploaded": job.instagram_uploaded
        }), 200
    
    except Exception as e:
        log(f"Error publishing job: {str(e)}", level="error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/cancel-job/<job_id>", methods=["POST"])
@jwt_required()
def cancel_job(job_id):
    """Cancel a processing job"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    
    if not job:
        return jsonify({"error": "Job not found"}), 404
    
    if job.status in ["completed", "cancelled", "failed"]:
        return jsonify({"error": f"Cannot cancel {job.status} job"}), 400
    
    # Mark as cancelled
    job.status = "cancelled"
    job.current_step = "Cancelled by user"
    job.error_message = "Processing cancelled by user"
    db.session.commit()
    
    log(f"Job {job_id} cancelled by user {user.id}")
    
    return jsonify({
        "message": "Job cancelled successfully",
        "job_id": job_id,
        "status": "cancelled"
    }), 200


# ==================== DOWNLOAD ENDPOINTS ====================

from flask import send_file, send_from_directory
import zipfile
import io

def _get_job_clip_files(job, clips_dir):
    """Resolve all generated clip filenames for a given job safely and reliably."""
    if not os.path.exists(clips_dir):
        return []

    # 1. Check if clips were explicitly stored in extra_config
    try:
        cfg = job.get_clips_data()
        if isinstance(cfg, dict) and 'generated_clips' in cfg:
            saved = [f for f in cfg['generated_clips'] if os.path.exists(os.path.join(clips_dir, f))]
            if saved:
                return saved
    except Exception:
        pass

    # 2. Match against video_id, job id, or sanitized filename prefixes
    candidates = []
    tokens = []
    if job.video_id:
        tokens.append(job.video_id)
    if job.id:
        tokens.append(job.id)

    for f in os.listdir(clips_dir):
        if not f.endswith('.mp4'):
            continue
        if any(t in f for t in tokens):
            candidates.append(f)

    # Sort deterministically
    candidates.sort()
    return candidates


@app.route("/api/download/clip/<job_id>/<int:clip_index>", methods=["GET"])
@jwt_required()
def download_clip(job_id, clip_index):
    """Download a specific clip from a job"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    if not job:
        return jsonify({"error": "Job not found"}), 404

    if job.status != "completed":
        return jsonify({"error": "Job not completed yet"}), 400

    base_dir = os.path.dirname(os.path.dirname(__file__))
    clips_dir = os.path.join(base_dir, "videos", "clips")
    clip_files = _get_job_clip_files(job, clips_dir)

    if not clip_files or clip_index >= len(clip_files):
        return jsonify({"error": "Clip index out of range"}), 404

    clip_file = clip_files[clip_index]
    clip_path = os.path.join(clips_dir, clip_file)

    log(f"User {user.id} downloading clip {clip_index} from job {job_id}")
    return send_file(
        clip_path,
        as_attachment=True,
        download_name=f"locaa_ai_clip_{clip_index+1}_{job_id}.mp4",
        mimetype='video/mp4'
    )


@app.route("/api/download/all/<job_id>", methods=["GET"])
@jwt_required()
def download_all_clips(job_id):
    """Download all clips from a job as a ZIP file"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    if not job:
        return jsonify({"error": "Job not found"}), 404

    if job.status != "completed":
        return jsonify({"error": "Job not completed yet"}), 400

    base_dir = os.path.dirname(os.path.dirname(__file__))

    if job.processing_type == 'full_video':
        video_dir = os.path.join(base_dir, "videos", "full_videos")
        video_files = [f for f in os.listdir(video_dir) if f.endswith('.mp4') and (job.video_id in f if job.video_id else job.id in f)]
        if not video_files:
            video_files = [f for f in os.listdir(video_dir) if f.endswith('.mp4')]
        if not video_files:
            return jsonify({"error": "Video file not found"}), 404

        video_files.sort(key=lambda x: os.path.getmtime(os.path.join(video_dir, x)), reverse=True)
        video_path = os.path.join(video_dir, video_files[0])

        return send_file(
            video_path,
            as_attachment=True,
            download_name=f"locaa_ai_full_video_{job_id}.mp4",
            mimetype='video/mp4'
        )

    clips_dir = os.path.join(base_dir, "videos", "clips")
    clip_files = _get_job_clip_files(job, clips_dir)
    if not clip_files:
        return jsonify({"error": "No clips found"}), 404

    memory_file = io.BytesIO()
    with zipfile.ZipFile(memory_file, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for idx, clip_file in enumerate(clip_files):
            clip_path = os.path.join(clips_dir, clip_file)
            zipf.write(clip_path, f"clip_{idx+1}_{job_id}.mp4")

    memory_file.seek(0)
    log(f"User {user.id} downloading all {len(clip_files)} clips from job {job_id} as ZIP")

    return send_file(
        memory_file,
        as_attachment=True,
        download_name=f"locaa_ai_clips_{job_id}.zip",
        mimetype='application/zip'
    )


@app.route("/api/clips/<job_id>", methods=["GET"])
@jwt_required()
def get_clips_list(job_id):
    """Get list of all clips for a job with metadata and thumbnails"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    if not job:
        return jsonify({"error": "Job not found"}), 404

    base_dir = os.path.dirname(os.path.dirname(__file__))
    clips_dir = os.path.join(base_dir, "videos", "clips")
    thumb_dir = os.path.join(base_dir, "videos", "clips", "thumbnails")
    os.makedirs(thumb_dir, exist_ok=True)

    clip_files = _get_job_clip_files(job, clips_dir)

    clips_info = []
    for idx, clip_file in enumerate(clip_files):
        clip_path = os.path.join(clips_dir, clip_file)
        file_size = os.path.getsize(clip_path) if os.path.exists(clip_path) else 0

        # Ensure clip thumbnail exists
        thumb_name = f"{os.path.splitext(clip_file)[0]}_thumb.jpg"
        thumb_path = os.path.join(thumb_dir, thumb_name)
        if not os.path.exists(thumb_path) and os.path.exists(clip_path):
            try:
                from core.thumbnail_generator import extract_frame
                extract_frame(clip_path, thumb_path, timestamp="00:00:01")
            except Exception:
                pass

        clips_info.append({
            "index": idx,
            "filename": clip_file,
            "size": file_size,
            "size_mb": round(file_size / (1024 * 1024), 2),
            "download_url": f"/api/download/clip/{job_id}/{idx}",
            "stream_url": f"/api/stream/clip/{job_id}/{idx}",
            "thumbnail_url": f"/api/thumbnails/{thumb_name}" if os.path.exists(thumb_path) else None,
        })

    return jsonify({
        "job_id": job_id,
        "total_clips": len(clips_info),
        "clips": clips_info
    }), 200


# ==================== STREAMING & STATIC ASSETS ====================

@app.route("/api/stream/clip/<job_id>/<int:clip_index>", methods=["GET"])
def stream_clip(job_id, clip_index):
    """Stream a clip with HTTP range support for instant preview and scrubbing."""
    job = Job.query.filter_by(id=job_id).first()
    if not job:
        return jsonify({"error": "Job not found"}), 404

    base_dir = os.path.dirname(os.path.dirname(__file__))
    clips_dir = os.path.join(base_dir, "videos", "clips")
    clip_files = _get_job_clip_files(job, clips_dir)

    if not clip_files or clip_index >= len(clip_files):
        return jsonify({"error": "Clip not found"}), 404

    return send_from_directory(clips_dir, clip_files[clip_index], mimetype="video/mp4")


@app.route("/videos/<folder>/<path:filename>", methods=["GET"])
def serve_video_static(folder, filename):
    """Direct static file serving for clips, full videos, and thumbnails."""
    base_dir = os.path.dirname(os.path.dirname(__file__))
    safe_folder = folder if folder in ["clips", "full_videos", "temp", "thumbnails"] else "clips"
    target_dir = os.path.join(base_dir, "videos", safe_folder)
    if not os.path.exists(os.path.join(target_dir, filename)):
        return jsonify({"error": "File not found"}), 404
    return send_from_directory(target_dir, filename)


@app.route("/api/thumbnails/<path:filename>", methods=["GET"])
def serve_thumbnail(filename):
    """Serve generated thumbnail image."""
    base_dir = os.path.dirname(os.path.dirname(__file__))
    search_dirs = [
        os.path.join(base_dir, "videos", "full_videos", "thumbnails"),
        os.path.join(base_dir, "videos", "clips", "thumbnails"),
        os.path.join(base_dir, "videos", "temp"),
    ]
    for s_dir in search_dirs:
        if os.path.exists(os.path.join(s_dir, filename)):
            return send_from_directory(s_dir, filename)
    return jsonify({"error": "Thumbnail not found"}), 404


@app.route("/api/retry-job/<job_id>", methods=["POST"])
@jwt_required()
def retry_job(job_id):
    """Retry a failed or cancelled job."""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    if not job:
        return jsonify({"error": "Job not found"}), 404

    job.status = "downloading"
    job.progress = 0
    job.download_progress = 0
    job.translation_progress = 0
    job.error_message = None
    job.current_step = "Restarting job download..."
    job.completed_at = None
    db.session.commit()

    if not enqueue_video_processing(job.id):
        job.status = 'failed'
        job.current_step = 'Background queue unavailable'
        job.error_message = 'The video processing queue is unavailable. Please retry shortly.'
        db.session.commit()
        return jsonify({'error': job.error_message, 'job_id': job.id}), 503

    log(f"Job {job_id} restarted for user {user.id}")
    return jsonify({
        "message": f"Job {job_id} restarted successfully.",
        "job": job.to_dict()
    }), 200


# ==================== ANALYTICS & DASHBOARD ====================

@app.route("/api/dashboard", methods=["GET"])
@jwt_required()
def get_dashboard():
    """Get dashboard data for user"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    # Get stats for last 30 days
    last_30_days = datetime.utcnow() - timedelta(days=30)
    
    jobs_last_30 = Job.query.filter(
        Job.user_id == user.id,
        Job.created_at >= last_30_days
    ).all()
    
    completed_jobs = [j for j in jobs_last_30 if j.status == "completed"]
    failed_jobs = [j for j in jobs_last_30 if j.status == "failed"]
    
    total_clips = sum(j.clips_generated for j in jobs_last_30)
    total_published = sum(j.clips_published for j in jobs_last_30)
    
    return jsonify({
        "user": user.to_dict(),
        "subscription": {
            "tier": user.subscription_tier,
            "status": user.subscription_status,
            "plan_details": user.get_plan_info()
        },
        "stats": {
            "total_videos_processed": user.videos_processed,
            "total_clips_generated": user.clips_generated,
            "total_published": user.uploads_published,
            "last_30_days": {
                "videos_processed": len(jobs_last_30),
                "completed_jobs": len(completed_jobs),
                "failed_jobs": len(failed_jobs),
                "clips_generated": total_clips,
                "clips_published": total_published
            }
        },
        "recent_jobs": [j.to_dict() for j in sorted(jobs_last_30, key=lambda x: x.created_at, reverse=True)[:10]]
    }), 200


@app.route("/api/videos", methods=["GET"])
@jwt_required()
def get_videos():
    """Get recent source videos/jobs for the Videos page."""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    jobs = Job.query.filter_by(user_id=user.id).order_by(Job.created_at.desc()).limit(25).all()
    items = []
    for job in jobs:
        items.append({
            "id": job.id,
            "title": job.title or f"Source {job.video_id}",
            "video_id": job.video_id,
            "youtube_url": job.youtube_url,
            "status": job.status,
            "processing_type": job.processing_type,
            "created_at": job.created_at.isoformat() if job.created_at else None,
            "thumbnail_url": job.thumbnail_url,
            "clips_generated": job.clips_generated,
            "clips_published": job.clips_published,
        })

    return jsonify({"videos": items, "count": len(items)}), 200


@app.route("/api/analytics", methods=["GET"])
@jwt_required()
def get_analytics():
    """Get detailed analytics for user"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    # Get all jobs
    all_jobs = Job.query.filter_by(user_id=user.id).all()
    
    # Calculate metrics
    total_duration = sum(j.duration or 0 for j in all_jobs)
    success_rate = len([j for j in all_jobs if j.status == "completed"]) / len(all_jobs) * 100 if all_jobs else 0
    
    return jsonify({
        "total_jobs": len(all_jobs),
        "completed": len([j for j in all_jobs if j.status == "completed"]),
        "failed": len([j for j in all_jobs if j.status == "failed"]),
        "processing": len([j for j in all_jobs if j.status not in ["completed", "failed"]]),
        "total_video_duration": total_duration,
        "total_clips": sum(j.clips_generated for j in all_jobs),
        "success_rate": round(success_rate, 2),
        "avg_clips_per_video": round(sum(j.clips_generated for j in all_jobs) / len(all_jobs), 2) if all_jobs else 0
    }), 200


# ==================== ERROR HANDLERS ====================

@app.errorhandler(401)
def unauthorized(error):
    return jsonify({"error": "Unauthorized access"}), 401


@app.errorhandler(403)
def forbidden(error):
    return jsonify({"error": "Access forbidden"}), 403


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Resource not found"}), 404


@app.route("/api/delete-job/<job_id>", methods=["DELETE"])
@jwt_required()
def delete_job(job_id):
    """Delete a job (only failed or completed jobs)"""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    job = Job.query.filter_by(id=job_id, user_id=user.id).first()
    
    if not job:
        return jsonify({"error": "Job not found"}), 404
    
    # Only allow deletion of failed or completed jobs
    if job.status not in ["failed", "completed", "cancelled"]:
        return jsonify({"error": f"Cannot delete {job.status} job. Only failed, cancelled or completed jobs can be deleted."}), 400
    
    try:
        # Delete associated video files if they exist
        base_dir = os.path.dirname(os.path.dirname(__file__))
        
        folders_to_clean = [
            os.path.join(base_dir, "videos", "full_videos"),
            os.path.join(base_dir, "videos", "clips"),
            os.path.join(base_dir, "videos", "temp"),
            os.path.join(base_dir, "videos", "full_videos", "thumbnails"),
            os.path.join(base_dir, "videos", "clips", "thumbnails"),
        ]
        
        for folder in folders_to_clean:
            if os.path.exists(folder):
                for f in os.listdir(folder):
                    if (job.video_id and job.video_id in f) or (job.id and job.id in f):
                        try:
                            file_path = os.path.join(folder, f)
                            if os.path.isfile(file_path):
                                os.remove(file_path)
                                log(f"Deleted file: {f}")
                        except Exception as e:
                            log(f"Error deleting file {f}: {e}", level="warning")
        
        # Delete job from database
        db.session.delete(job)
        db.session.commit()
        
        log(f"Job {job_id} deleted by user {user.id}")
        
        return jsonify({
            "message": "Job deleted successfully",
            "job_id": job_id
        }), 200
    
    except Exception as e:
        db.session.rollback()
        log(f"Error deleting job {job_id}: {str(e)}", level="error")
        return jsonify({"error": str(e)}), 500


# ==================== SUBSCRIPTION & PAYMENT CHECKOUT ====================

@app.route("/api/create-checkout-session", methods=["POST"])
@app.route("/api/subscription/checkout", methods=["POST"])
@jwt_required()
def create_checkout_session():
    """Create subscription checkout session and upgrade user tier."""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    
    data = request.get_json() or {}
    plan_id = (data.get("plan_id") or "pro").lower()
    billing_cycle = (data.get("billing_cycle") or "monthly").lower()
    payment_method = data.get("payment_method", "card")
    
    # Map tier
    if plan_id in ["agency", "team", "business", "scale"]:
        target_tier = "business"
    elif plan_id in ["pro", "creator"]:
        target_tier = "pro"
    else:
        target_tier = "free"
        
    days_duration = 365 if billing_cycle == "yearly" else 30
    now = datetime.utcnow()
    end_date = now + timedelta(days=days_duration)
    
    user.subscription_tier = target_tier
    user.subscription_status = "active"
    user.billing_cycle = billing_cycle
    user.subscription_start_date = now
    user.subscription_end_date = end_date
    
    db.session.commit()
    
    txn_id = f"TXN_{uuid.uuid4().hex[:10].upper()}"
    inv_id = f"INV-2026-{uuid.uuid4().hex[:6].upper()}"
    
    amount = 19 if target_tier == "pro" else (49 if target_tier == "business" else 0)
    if billing_cycle == "yearly" and amount > 0:
        amount = 189 if target_tier == "pro" else 479
        
    log(f"User {user.id} ({user.email}) upgraded to {target_tier.upper()} via {payment_method.upper()}")
    
    return jsonify({
        "success": True,
        "message": f"Successfully subscribed to {target_tier.upper()} Plan!",
        "transaction_id": txn_id,
        "invoice_id": inv_id,
        "plan_id": target_tier,
        "plan_name": "Pro Creator" if target_tier == "pro" else ("Agency & Team" if target_tier == "business" else "Starter Free"),
        "billing_cycle": billing_cycle,
        "amount_paid": amount,
        "currency": "USD",
        "payment_method": payment_method,
        "valid_until": end_date.isoformat(),
        "user": user.to_dict()
    }), 200


@app.route("/api/subscription/current", methods=["GET"])
@jwt_required()
def get_current_subscription():
    """Get active subscription status and limits."""
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
        
    return jsonify({
        "tier": user.subscription_tier,
        "status": user.subscription_status,
        "billing_cycle": user.billing_cycle,
        "start_date": user.subscription_start_date.isoformat() if user.subscription_start_date else None,
        "end_date": user.subscription_end_date.isoformat() if user.subscription_end_date else None,
        "plan_info": user.get_plan_info(),
        "videos_processed": user.videos_processed,
        "clips_generated": user.clips_generated,
        "user": user.to_dict()
    }), 200


@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(debug=(os.getenv('FLASK_DEBUG') or '').strip().lower() == 'true' and not IS_PRODUCTION, host='0.0.0.0', port=5000)
