"""Small, fail-open Redis JSON cache used for non-sensitive read endpoints."""
import json
import os
from functools import lru_cache

from redis import Redis


@lru_cache(maxsize=1)
def _client():
    """Create one lazy Redis client per worker process."""
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    return Redis.from_url(
        redis_url,
        decode_responses=True,
        socket_connect_timeout=0.5,
        socket_timeout=0.5,
        health_check_interval=30,
    )


def get_json(key):
    """Return a cached JSON value, or None on a miss/unavailable Redis."""
    try:
        raw_value = _client().get(key)
        return json.loads(raw_value) if raw_value is not None else None
    except Exception:
        # Cache failures must never make the API unavailable.
        return None


def set_json(key, value, ttl_seconds=60):
    """Store a JSON value with a bounded TTL; return False if Redis is unavailable."""
    try:
        _client().setex(key, max(1, int(ttl_seconds)), json.dumps(value))
        return True
    except Exception:
        return False
