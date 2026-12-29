"""Optional Celery worker skeleton (active only when TASK_RUNNER=celery and Redis is configured)."""

from apps.api.config import get_settings


def create_celery_app():
    """Lazily build the Celery app so local no-Docker dev needs no Redis or Celery install."""
    settings = get_settings()
    if settings.task_runner != "celery":
        return None
    if not settings.redis_url:
        raise ValueError("REDIS_URL must be set when TASK_RUNNER=celery.")

    from celery import Celery  # type: ignore

    celery_app = Celery("stock_research", broker=settings.redis_url, backend=settings.redis_url)
    celery_app.conf.timezone = "Asia/Kolkata"
    celery_app.conf.beat_schedule = {}
    return celery_app
