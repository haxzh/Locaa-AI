from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from database.models import db, User, Job, UserIntegration
from utils.auth import get_current_user, user_required
from utils.youtube import is_valid_youtube_video_id
from core.youtube_analytics_service import get_youtube_video_metrics
import logging
import os
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

analytics_bp = Blueprint('analytics', __name__)

PLATFORM_META = {
    'youtube': {'name': 'YouTube', 'color': '#FF0000'},
    'instagram': {'name': 'Instagram', 'color': '#E1306C'},
    'facebook': {'name': 'Facebook', 'color': '#1877F2'},
    'tiktok': {'name': 'TikTok', 'color': '#00F2FE'},
}


def _format_count(value):
    num = int(value or 0)
    if num >= 1_000_000:
        return f"{num / 1_000_000:.1f}M"
    if num >= 1_000:
        return f"{num / 1_000:.1f}K"
    return str(num)


def _format_hours(minutes):
    if minutes is None:
        return 'N/A'
    try:
        hours = float(minutes) / 60.0
    except Exception:
        return 'N/A'
    return f"{hours:.1f}h"


def _format_currency(value):
    try:
        amount = float(value or 0)
    except Exception:
        amount = 0.0
    return f"${amount:,.2f}"


def _extract_job_youtube_ids(job):
    cfg = job.get_clips_data() if hasattr(job, 'get_clips_data') else {}
    ids = []

    if isinstance(cfg, dict):
        stored = cfg.get('youtube_video_ids')
        if isinstance(stored, list):
            for value in stored:
                if isinstance(value, str) and is_valid_youtube_video_id(value):
                    ids.append(value)

    if not ids and job.youtube_uploaded and is_valid_youtube_video_id(job.video_id):
        ids.append(job.video_id)

    return ids


def _collect_recent_youtube_video_ids(jobs, limit=15):
    collected = []
    seen = set()

    for job in jobs:
        for video_id in _extract_job_youtube_ids(job):
            if video_id in seen:
                continue
            seen.add(video_id)
            collected.append(video_id)
            if len(collected) >= limit:
                return collected

    return collected

@analytics_bp.route('/analytics', methods=['GET'])
@jwt_required()
@user_required
def get_analytics():
    """
    Get user analytics data.
    """
    try:
        user = get_current_user()
        if not user:
            return jsonify({"error": "Unauthorized"}), 401

        jobs = Job.query.filter_by(user_id=user.id).order_by(Job.created_at.desc()).all()
        connected_platforms = {
            row.provider
            for row in UserIntegration.query.filter_by(user_id=user.id, is_connected=True).all()
        }

        platform_uploads = {key: 0 for key in PLATFORM_META.keys()}
        for job in jobs:
            cfg = job.get_clips_data() if hasattr(job, 'get_clips_data') else {}
            stats = cfg.get('publish_platform_stats') if isinstance(cfg, dict) else {}
            has_stats = isinstance(stats, dict) and any(isinstance(v, int) and v > 0 for v in stats.values())

            if has_stats:
                for platform in PLATFORM_META.keys():
                    value = stats.get(platform)
                    if isinstance(value, int) and value > 0:
                        platform_uploads[platform] += value
            else:
                if job.youtube_uploaded:
                    platform_uploads['youtube'] += 1
                if job.instagram_uploaded:
                    platform_uploads['instagram'] += 1

        youtube_video_ids = _collect_recent_youtube_video_ids(jobs, limit=15)
        youtube_metrics = get_youtube_video_metrics(user.id, youtube_video_ids, days=30)

        total_youtube_views = sum(int(v.get('views') or 0) for v in youtube_metrics.values())
        total_youtube_minutes = sum(
            int(v.get('estimated_minutes_watched') or 0)
            for v in youtube_metrics.values()
            if v.get('estimated_minutes_watched') is not None
        )
        avg_engagement = 0.0
        if youtube_metrics:
            avg_engagement = sum(float(v.get('engagement_rate') or 0.0) for v in youtube_metrics.values()) / len(youtube_metrics)

        default_rpm = float(os.getenv('DEFAULT_EARNINGS_PER_1000_VIEWS', '2.50'))
        youtube_rpm = float(os.getenv('YOUTUBE_EARNINGS_PER_1000_VIEWS', str(default_rpm)))
        estimated_earnings = (total_youtube_views / 1000.0) * youtube_rpm

        # Get user's basic metrics
        metrics = {
            'totalViews': _format_count(total_youtube_views),
            'totalViewsGrowth': '+Live',
            'watchTime': _format_hours(total_youtube_minutes),
            'watchTimeGrowth': '+Live',
            'audienceGrowth': '+0',
            'engagementRate': f"{avg_engagement:.2f}%" if youtube_metrics else 'N/A',
            'estimatedEarnings': _format_currency(estimated_earnings),
            'earningsGrowth': '+Live',
            'averageRpm': _format_currency(youtube_rpm),
            'videosProcessed': user.videos_processed,
            'clipsGenerated': user.clips_generated,
            'uploadsPublished': user.uploads_published
        }

        # Get recent jobs for "Recent Activity" 
        recent_jobs = jobs[:10]
        
        top_clips = []
        for job in recent_jobs:
            platform = 'youtube'
            cfg = job.get_clips_data() if hasattr(job, 'get_clips_data') else {}
            stats = cfg.get('publish_platform_stats') if isinstance(cfg, dict) else {}
            job_youtube_ids = _extract_job_youtube_ids(job)
            job_youtube_id = job_youtube_ids[-1] if job_youtube_ids else None
            job_youtube_stats = youtube_metrics.get(job_youtube_id, {}) if job_youtube_id else {}

            if isinstance(stats, dict) and any(isinstance(v, int) and v > 0 for v in stats.values()):
                platform = max(
                    PLATFORM_META.keys(),
                    key=lambda key: int(stats.get(key, 0)) if isinstance(stats.get(key, 0), int) else 0
                )
            elif job.instagram_uploaded:
                platform = 'instagram'
            elif job.youtube_uploaded:
                platform = 'youtube'
            else:
                platform = 'Not published'
                
            top_clips.append({
                'id': job.id,
                'title': job.title or 'Untitled AI Generation',
                'platform': platform.lower(),
                'views': _format_count(job_youtube_stats.get('views')) if platform.lower() == 'youtube' and job_youtube_stats else '-',
                'engagement': (f"{float(job_youtube_stats.get('engagement_rate') or 0):.2f}%" if platform.lower() == 'youtube' and job_youtube_stats else '-'),
                'date': job.created_at.strftime('%b %d')
            })

        # Platform distribution based on stored publishing history.
        total_platform_uploads = sum(platform_uploads.values())
        platforms = []
        for platform, meta in PLATFORM_META.items():
            count = platform_uploads.get(platform, 0)
            value = round((count / total_platform_uploads) * 100, 2) if total_platform_uploads > 0 else 0
            platforms.append({'name': meta['name'], 'value': value, 'color': meta['color']})

        # Last 12 periods based on created jobs (newer periods at the end).
        chart_data = [0] * 12
        if jobs:
            for idx, job in enumerate(reversed(jobs[-12:])):
                chart_data[idx] = max(1, int(job.clips_generated or 0) + int(job.clips_published or 0))

        platform_analytics = []
        for platform, meta in PLATFORM_META.items():
            uploads = int(platform_uploads.get(platform, 0))
            recent_publish = next(
                (
                    j for j in jobs
                    if (
                        (platform == 'youtube' and j.youtube_uploaded) or
                        (platform == 'instagram' and j.instagram_uploaded) or
                        (
                            platform in ('facebook', 'tiktok') and
                            isinstance(j.get_clips_data(), dict) and
                            isinstance(j.get_clips_data().get('publish_platform_stats'), dict) and
                            int(j.get_clips_data().get('publish_platform_stats', {}).get(platform, 0)) > 0
                        )
                    )
                ),
                None
            )

            platform_views = 'N/A'
            platform_engagement = 'N/A'
            platform_watch_time = 'N/A'
            if platform == 'youtube' and youtube_metrics:
                platform_views = _format_count(total_youtube_views)
                platform_engagement = f"{avg_engagement:.2f}%"
                platform_watch_time = _format_hours(total_youtube_minutes)

            platform_analytics.append({
                'id': platform,
                'name': meta['name'],
                'color': meta['color'],
                'connected': platform in connected_platforms,
                'uploads': uploads,
                'views': platform_views,
                'watch_time': platform_watch_time,
                'engagement': platform_engagement,
                'estimated_earnings': _format_currency(estimated_earnings) if platform == 'youtube' else _format_currency(0),
                'rpm_per_1000_views': _format_currency(youtube_rpm) if platform == 'youtube' else _format_currency(0),
                'last_published_at': recent_publish.last_published_at.isoformat() if recent_publish and recent_publish.last_published_at else None,
                'live': uploads > 0 or (platform == 'youtube' and bool(youtube_metrics)),
            })

        return jsonify({
            'success': True,
            'metrics': metrics,
            'recent_jobs': top_clips,
            'platforms': platforms,
            'chart_data': chart_data,
            'platform_analytics': platform_analytics,
            'monetization': {
                'currency': 'USD',
                'earnings_per_1000_views': youtube_rpm,
                'estimated_earnings': round(estimated_earnings, 2),
            },
            'external_sync_available': bool(youtube_metrics),
        }), 200

    except Exception as e:
        logger.error(f"Error serving analytics: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Failed to load analytics data'
        }), 500
