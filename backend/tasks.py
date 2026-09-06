"""Celery task entrypoint for async video processing."""

from celery import Celery
from dotenv import load_dotenv
import os

load_dotenv()

celery = Celery(
    'locaa_ai',
    broker=os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0'),
    backend=os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0'),
)

celery.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
)


@celery.task(name='tasks.process_video_job')
def process_video_job(job_id):
    """Run full pipeline for a job inside Flask application context."""
    from app import app, process_video_background

    with app.app_context():
        process_video_background(job_id)
