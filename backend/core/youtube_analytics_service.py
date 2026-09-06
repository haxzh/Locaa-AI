"""Helpers for pulling live YouTube metrics for a user integration."""

from __future__ import annotations

import os
import pickle
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

from config import Config
from database.models import UserIntegration
from utils.logger import log


def _safe_int(value, default=0):
    try:
        return int(value)
    except Exception:
        return default


def _load_credentials_from_integration(config: dict) -> Optional[Credentials]:
    if not isinstance(config, dict):
        return None

    token = config.get("token") or config.get("access_token")
    if not token:
        return None

    creds = Credentials(
        token=token,
        refresh_token=config.get("refresh_token"),
        token_uri=config.get("token_uri") or "https://oauth2.googleapis.com/token",
        client_id=config.get("client_id") or Config.YOUTUBE_API_KEY,
        client_secret=config.get("client_secret"),
        scopes=config.get("scopes") or Config.YOUTUBE_OAUTH_SCOPES,
    )
    return creds


def _load_credentials_from_legacy_token() -> Optional[Credentials]:
    token_file = os.path.join(Config.BASE_DIR, "backend", "credentials", "token.pickle")
    if not os.path.exists(token_file):
        return None

    try:
        with open(token_file, "rb") as handle:
            creds = pickle.load(handle)
        return creds
    except Exception as exc:
        log(f"Failed to load legacy YouTube token.pickle: {exc}", level="warning")
        return None


def _refresh_credentials(creds: Credentials) -> Credentials:
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    return creds


def _build_user_services(user_id: int) -> Tuple[Optional[object], Optional[object], Optional[UserIntegration]]:
    row = UserIntegration.query.filter_by(user_id=user_id, provider="youtube", is_connected=True).first()

    creds = None
    if row:
        creds = _load_credentials_from_integration(row.get_config())

    if not creds:
        creds = _load_credentials_from_legacy_token()

    if not creds:
        return None, None, row

    try:
        creds = _refresh_credentials(creds)
        youtube = build("youtube", "v3", credentials=creds)
        youtube_analytics = build("youtubeAnalytics", "v2", credentials=creds)

        # Persist refreshed token for integration-based credentials.
        if row:
            config = row.get_config()
            if isinstance(config, dict):
                config["token"] = creds.token or config.get("token")
                if getattr(creds, "refresh_token", None):
                    config["refresh_token"] = creds.refresh_token
                row.set_config(config)

        return youtube, youtube_analytics, row
    except Exception as exc:
        log(f"Failed to build YouTube API services: {exc}", level="warning")
        return None, None, row


def get_youtube_video_metrics(user_id: int, video_ids: List[str], days: int = 30) -> Dict[str, dict]:
    """Return live YouTube metrics keyed by video id.

    Shape per video id:
    {
        'views': int,
        'likes': int,
        'comments': int,
        'estimated_minutes_watched': int | None,
        'engagement_rate': float | None,
    }
    """
    cleaned_ids = [v for v in (video_ids or []) if isinstance(v, str) and v.strip()]
    if not cleaned_ids:
        return {}

    # Dedup while preserving order and keep request volume bounded.
    deduped = []
    seen = set()
    for value in cleaned_ids:
        key = value.strip()
        if key not in seen:
            seen.add(key)
            deduped.append(key)
    deduped = deduped[:15]

    youtube, youtube_analytics, row = _build_user_services(user_id)
    if not youtube:
        return {}

    metrics: Dict[str, dict] = {
        video_id: {
            "views": 0,
            "likes": 0,
            "comments": 0,
            "estimated_minutes_watched": None,
            "engagement_rate": None,
        }
        for video_id in deduped
    }

    try:
        for idx in range(0, len(deduped), 50):
            batch = deduped[idx: idx + 50]
            response = youtube.videos().list(part="statistics", id=",".join(batch)).execute()
            for item in response.get("items", []):
                video_id = item.get("id")
                if video_id not in metrics:
                    continue
                stats = item.get("statistics", {}) or {}
                metrics[video_id]["views"] = _safe_int(stats.get("viewCount"))
                metrics[video_id]["likes"] = _safe_int(stats.get("likeCount"))
                metrics[video_id]["comments"] = _safe_int(stats.get("commentCount"))
    except Exception as exc:
        log(f"YouTube Data API stats fetch failed: {exc}", level="warning")

    if youtube_analytics:
        end_date = datetime.utcnow().date()
        start_date = end_date - timedelta(days=max(days, 1))

        for video_id in deduped:
            try:
                report = youtube_analytics.reports().query(
                    ids="channel==MINE",
                    startDate=start_date.isoformat(),
                    endDate=end_date.isoformat(),
                    metrics="estimatedMinutesWatched",
                    filters=f"video=={video_id}",
                ).execute()

                rows = report.get("rows") or []
                watched_minutes = 0
                if rows and rows[0]:
                    watched_minutes = _safe_int(rows[0][0], default=0)
                metrics[video_id]["estimated_minutes_watched"] = watched_minutes
            except Exception as exc:
                log(f"YouTube Analytics query failed for {video_id}: {exc}", level="warning")
                metrics[video_id]["estimated_minutes_watched"] = None

    for video_id, value in metrics.items():
        views = _safe_int(value.get("views"))
        likes = _safe_int(value.get("likes"))
        comments = _safe_int(value.get("comments"))
        if views > 0:
            value["engagement_rate"] = round(((likes + comments) / views) * 100.0, 2)
        else:
            value["engagement_rate"] = 0.0

    if row:
        # Commit only if we had integration row, possibly with refreshed token.
        try:
            from database.models import db

            db.session.commit()
        except Exception:
            db.session.rollback()

    return metrics
