"""
Admin Dashboard Routes for Locaa AI
"""
from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
from functools import wraps
import json
from database.models import (
    db, User, Job, Payment, AdminUser, AuditLog, 
    SubscriptionPlan, BatchProcessing, APIUsage
)
from utils.auth import get_current_user, user_required
from utils.logger import log

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


def check_admin(f):
    """Require a fully privileged admin account for admin API access."""
    @wraps(f)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Unauthorized"}), 401

        admin_record = AdminUser.query.filter_by(user_id=user.id).first()
        if not admin_record or admin_record.role != 'admin':
            return jsonify({"error": "Administrator access required"}), 403

        return f(*args, **kwargs)
    return wrapper


@admin_bp.route('/dashboard', methods=['GET'])
@user_required
@check_admin
def admin_dashboard():
    """Get admin dashboard statistics"""
    try:
        # Calculate stats
        total_users = User.query.count()
        active_users = User.query.filter_by(is_active=True).count()
        inactive_users = User.query.filter_by(is_active=False).count()
        new_users_30d = User.query.filter(User.created_at >= datetime.utcnow() - timedelta(days=30)).count()
        total_jobs = Job.query.count()
        completed_jobs = Job.query.filter_by(status='completed').count()
        total_revenue = db.session.query(db.func.sum(Payment.amount)).filter(
            Payment.status == 'succeeded'
        ).scalar() or 0
        
        # Users by subscription tier
        tier_counts = db.session.query(
            User.subscription_tier,
            db.func.count(User.id)
        ).group_by(User.subscription_tier).all()
        
        # Last 7 days revenue
        week_ago = datetime.utcnow() - timedelta(days=7)
        week_revenue = db.session.query(db.func.sum(Payment.amount)).filter(
            Payment.status == 'succeeded',
            Payment.created_at >= week_ago
        ).scalar() or 0
        
        # Jobs per day (last 7 days)
        jobs_per_day = []
        for i in range(6, -1, -1):
            date = datetime.utcnow() - timedelta(days=i)
            start = date.replace(hour=0, minute=0, second=0, microsecond=0)
            end = start + timedelta(days=1)
            count = Job.query.filter(
                Job.created_at >= start,
                Job.created_at < end
            ).count()
            jobs_per_day.append({
                'date': start.isoformat(),
                'count': count
            })
        
        return jsonify({
            'summary': {
                'total_users': total_users,
                'active_users': active_users,
                'inactive_users': inactive_users,
                'new_users_30d': new_users_30d,
                'total_jobs': total_jobs,
                'completed_jobs': completed_jobs,
                'success_rate': round((completed_jobs / total_jobs * 100) if total_jobs > 0 else 0, 2),
                'total_revenue': round(total_revenue, 2),
                'week_revenue': round(week_revenue, 2)
            },
            'users_by_tier': {tier: count for tier, count in tier_counts},
            'jobs_per_day': jobs_per_day
        }), 200
    except Exception as e:
        log(f"Error fetching admin dashboard: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/users', methods=['GET'])
@user_required
@check_admin
def list_users():
    """List all users"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = min(max(request.args.get('limit', 25, type=int), 1), 100)
        page = max(page, 1)
        search = (request.args.get('search', '') or '').strip()[:120]
        tier = request.args.get('tier')
        status = request.args.get('status')
        verified = request.args.get('verified')
        
        query = User.query
        
        if search:
            query = query.filter(
                (User.email.ilike(f'%{search}%')) |
                (User.username.ilike(f'%{search}%')) |
                (User.first_name.ilike(f'%{search}%'))
            )
        
        if tier in {'free', 'pro', 'business'}:
            query = query.filter_by(subscription_tier=tier)
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            query = query.filter_by(is_active=False)
        if verified == 'true':
            query = query.filter_by(is_email_verified=True)
        elif verified == 'false':
            query = query.filter_by(is_email_verified=False)

        users = query.order_by(User.created_at.desc()).paginate(page=page, per_page=limit, error_out=False)
        
        return jsonify({
            'total': users.total,
            'pages': users.pages,
            'current_page': page,
            'users': [{
                'id': u.id,
                'email': u.email,
                'username': u.username,
                'first_name': u.first_name,
                'subscription_tier': u.subscription_tier,
                'subscription_status': u.subscription_status,
                'is_email_verified': u.is_email_verified,
                'is_active': u.is_active,
                'videos_processed': u.videos_processed,
                'clips_generated': u.clips_generated,
                'created_at': u.created_at.isoformat()
            } for u in users.items]
        }), 200
    except Exception as e:
        log(f"Error listing users: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@user_required
@check_admin
def get_user_details(user_id):
    """Get detailed user information"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        # Get user stats
        job_count = Job.query.filter_by(user_id=user_id).count()
        payment_count = Payment.query.filter_by(user_id=user_id).count()
        total_paid = db.session.query(db.func.sum(Payment.amount)).filter(
            Payment.user_id == user_id,
            Payment.status == 'succeeded'
        ).scalar() or 0
        
        return jsonify({
            'id': user.id,
            'email': user.email,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'subscription_tier': user.subscription_tier,
            'subscription_status': user.subscription_status,
            'is_email_verified': user.is_email_verified,
            'is_active': user.is_active,
            'created_at': user.created_at.isoformat(),
            'stats': {
                'videos_processed': user.videos_processed,
                'clips_generated': user.clips_generated,
                'uploads_published': user.uploads_published,
                'total_jobs': job_count,
                'total_payments': payment_count,
                'total_paid': round(total_paid, 2)
            }
        }), 200
    except Exception as e:
        log(f"Error fetching user details: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/users/<int:user_id>/disable', methods=['POST'])
@user_required
@check_admin
def disable_user(user_id):
    """Disable user account"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        user.is_active = False
        db.session.commit()
        
        log(f"User {user_id} disabled by admin")
        
        return jsonify({
            'success': True,
            'message': f'User {user.email} has been disabled'
        }), 200
    except Exception as e:
        log(f"Error disabling user: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/users/<int:user_id>/promote-admin', methods=['POST'])
@user_required
@check_admin
def promote_to_admin(user_id):
    """Promote user to admin"""
    try:
        admin_user = get_current_user()
        current_admin = AdminUser.query.filter_by(user_id=admin_user.id).first()
        
        if not current_admin or current_admin.role != 'admin':
            return jsonify({"error": "Only admin can promote users"}), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        existing_admin = AdminUser.query.filter_by(user_id=user_id).first()
        if existing_admin:
            return jsonify({"error": "User is already an admin"}), 400
        
        role = request.get_json().get('role', 'moderator')
        
        admin = AdminUser(
            user_id=user_id,
            role=role,
            promoted_by=admin_user.id
        )
        
        db.session.add(admin)
        db.session.commit()
        
        log(f"User {user_id} promoted to {role} admin")
        
        return jsonify({
            'success': True,
            'message': f'User promoted to {role}'
        }), 201
    except Exception as e:
        log(f"Error promoting user: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/audit-logs', methods=['GET'])
@user_required
@check_admin
def get_audit_logs():
    """Get audit logs"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 50, type=int)
        user_id = request.args.get('user_id', type=int)
        
        query = AuditLog.query.order_by(AuditLog.created_at.desc())
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        logs = query.paginate(page=page, per_page=limit)
        
        return jsonify({
            'total': logs.total,
            'pages': logs.pages,
            'current_page': page,
            'logs': [{
                'id': log.id,
                'user_id': log.user_id,
                'action': log.action,
                'resource': log.resource,
                'details': log.details,
                'ip_address': log.ip_address,
                'created_at': log.created_at.isoformat()
            } for log in logs.items]
        }), 200
    except Exception as e:
        log(f"Error fetching audit logs: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/payments', methods=['GET'])
@user_required
@check_admin
def get_all_payments():
    """Get all payment records"""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 50, type=int)
        status = request.args.get('status')
        
        query = Payment.query.order_by(Payment.created_at.desc())
        
        if status:
            query = query.filter_by(status=status)
        
        payments = query.paginate(page=page, per_page=limit)
        
        return jsonify({
            'total': payments.total,
            'pages': payments.pages,
            'current_page': page,
            'payments': [{
                'id': p.id,
                'user_id': p.user_id,
                'amount': p.amount,
                'currency': p.currency,
                'status': p.status,
                'plan_name': p.plan_name,
                'paid_at': p.paid_at.isoformat() if p.paid_at else None,
                'created_at': p.created_at.isoformat()
            } for p in payments.items]
        }), 200
    except Exception as e:
        log(f"Error fetching payments: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/system-health', methods=['GET'])
@user_required
@check_admin
def system_health():
    """Get system health status"""
    try:
        # Database status
        db_status = 'healthy'
        try:
            db.session.execute('SELECT 1')
        except:
            db_status = 'unhealthy'
        
        # Get queue stats
        pending_jobs = Job.query.filter_by(status='downloading').count()
        processing_jobs = Job.query.filter_by(status='processing').count()
        
        return jsonify({
            'database': db_status,
            'pending_jobs': pending_jobs,
            'processing_jobs': processing_jobs,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    except Exception as e:
        log(f"Error checking system health: {str(e)}", level='error')
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/users/<int:user_id>/status', methods=['PATCH'])
@user_required
@check_admin
def update_user_status(user_id):
    """Activate or deactivate a user and record the administrator action."""
    try:
        actor = get_current_user()
        data = request.get_json(silent=True) or {}
        if not isinstance(data.get('is_active'), bool):
            return jsonify({'error': 'is_active must be a boolean'}), 400

        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        if actor.id == user.id and data['is_active'] is False:
            return jsonify({'error': 'You cannot deactivate your own administrator account.'}), 400

        target_admin = AdminUser.query.filter_by(user_id=user.id, role='admin').first()
        if target_admin and data['is_active'] is False:
            active_admin_count = User.query.join(
                AdminUser, AdminUser.user_id == User.id
            ).filter(AdminUser.role == 'admin', User.is_active.is_(True)).count()
            if active_admin_count <= 1:
                return jsonify({'error': 'The last active administrator cannot be deactivated.'}), 409

        previous = bool(user.is_active)
        user.is_active = data['is_active']
        audit = AuditLog(
            user_id=user.id,
            action='admin.user.activated' if user.is_active else 'admin.user.deactivated',
            resource='user',
            details=json.dumps({
                'actor_user_id': actor.id,
                'previous_is_active': previous,
                'new_is_active': bool(user.is_active)
            }),
            ip_address=request.remote_addr,
            user_agent=(request.headers.get('User-Agent') or '')[:255]
        )
        db.session.add(audit)
        db.session.commit()

        return jsonify({
            'success': True,
            'user': {
                'id': user.id,
                'email': user.email,
                'is_active': bool(user.is_active)
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        log(f"Error updating user status: {str(e)}", level='error')
        return jsonify({'error': 'Unable to update user status.'}), 500


@admin_bp.route('/activity', methods=['GET'])
@user_required
@check_admin
def get_admin_activity():
    """Return a unified, read-only feed of jobs, API requests and audit events."""
    try:
        user_id = request.args.get('user_id', type=int)
        limit = min(max(request.args.get('limit', 50, type=int), 1), 100)

        jobs_query = Job.query
        usage_query = APIUsage.query
        audit_query = AuditLog.query
        if user_id:
            jobs_query = jobs_query.filter_by(user_id=user_id)
            usage_query = usage_query.filter_by(user_id=user_id)
            audit_query = audit_query.filter_by(user_id=user_id)

        jobs = jobs_query.order_by(Job.created_at.desc()).limit(limit).all()
        api_calls = usage_query.order_by(APIUsage.created_at.desc()).limit(limit).all()
        audit_entries = audit_query.order_by(AuditLog.created_at.desc()).limit(limit).all()

        events = []
        for job in jobs:
            events.append({
                'id': f'job-{job.id}',
                'user_id': job.user_id,
                'kind': 'job',
                'action': f'Video job {job.status}',
                'description': job.title or job.youtube_url or job.id,
                'status': job.status,
                'created_at': job.created_at.isoformat() if job.created_at else None,
                'metadata': {'job_id': job.id, 'progress': job.progress}
            })
        for call in api_calls:
            events.append({
                'id': f'api-{call.id}',
                'user_id': call.user_id,
                'kind': 'api',
                'action': f'{call.method or "API"} {call.endpoint or ""}'.strip(),
                'description': f'HTTP {call.status_code} · {round(call.response_time or 0)} ms',
                'status': 'success' if call.status_code and call.status_code < 400 else 'error',
                'created_at': call.created_at.isoformat() if call.created_at else None,
                'metadata': {'status_code': call.status_code, 'response_time_ms': call.response_time}
            })
        for entry in audit_entries:
            events.append({
                'id': f'audit-{entry.id}',
                'user_id': entry.user_id,
                'kind': 'audit',
                'action': entry.action or 'Account activity',
                'description': entry.resource or '',
                'status': 'recorded',
                'created_at': entry.created_at.isoformat() if entry.created_at else None,
                'metadata': {'details': entry.details}
            })

        events.sort(key=lambda event: event['created_at'] or '', reverse=True)
        return jsonify({'events': events[:limit], 'count': min(len(events), limit)}), 200
    except Exception as e:
        log(f"Error fetching admin activity: {str(e)}", level='error')
        return jsonify({'error': 'Unable to load activity.'}), 500
