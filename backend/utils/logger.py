"""Structured JSON logging shared by the Locaa AI backend."""
import json
import logging
import os
from datetime import datetime, timezone
from logging.handlers import RotatingFileHandler

LOG_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "logs"
)
LOG_FILE = os.path.join(LOG_DIR, "app.log")
os.makedirs(LOG_DIR, exist_ok=True)


class JsonFormatter(logging.Formatter):
    """Emit one machine-readable JSON object per log line."""

    def format(self, record):
        payload = {
            "timestamp": datetime.fromtimestamp(
                record.created, tz=timezone.utc
            ).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False, default=str)


_logger = logging.getLogger("locaa_ai")
_logger.setLevel(os.getenv("LOG_LEVEL", "INFO").upper())
_logger.propagate = False

if not _logger.handlers:
    formatter = JsonFormatter()
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    _logger.addHandler(console_handler)

    try:
        file_handler = RotatingFileHandler(
            LOG_FILE,
            maxBytes=int(os.getenv("LOG_FILE_MAX_BYTES", str(10 * 1024 * 1024))),
            backupCount=int(os.getenv("LOG_FILE_BACKUP_COUNT", "5")),
            encoding="utf-8",
        )
        file_handler.setFormatter(formatter)
        _logger.addHandler(file_handler)
    except OSError:
        # Container stdout remains available when the filesystem is read-only.
        pass


def log(message, level="INFO"):
    """Write a structured log record without raising into application code."""
    numeric_level = getattr(logging, str(level).upper(), logging.INFO)
    try:
        _logger.log(numeric_level, str(message))
    except Exception:
        # Logging must never interrupt a request or background job.
        pass


def log_error(message):
    log(message, "ERROR")


def log_warning(message):
    log(message, "WARNING")


def log_info(message):
    log(message, "INFO")


def log_success(message):
    log(message, "INFO")
