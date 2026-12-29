"""FastAPI entrypoint (Phase 1 Foundation)."""

from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from apps.api.config import get_settings
from apps.api.logging_config import configure_logging
from apps.api.time_utils import format_ist

settings = get_settings()
configure_logging(settings.log_level)

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _health_payload() -> dict:
    now_utc = datetime.now(timezone.utc)
    return {
        "status": "ok",
        "service": "api",
        "version": settings.app_version,
        "env": settings.app_env,
        "access_mode": settings.access_mode,
        "data_provider": settings.data_provider,
        "ai_provider": settings.ai_provider,
        "task_runner": settings.task_runner,
        "database_backend": "sqlite" if settings.database_url.startswith("sqlite") else "postgresql",
        "time_utc": now_utc.isoformat(),
        "time_ist": format_ist(now_utc),
        "labels": {
            "sample_data": settings.data_provider == "fixture",
            "no_ai_cost_mode": settings.ai_provider == "deterministic_fallback",
        },
    }


@app.get("/health")
def health() -> dict:
    return _health_payload()


@app.get("/api/v1/health")
def api_health() -> dict:
    return _health_payload()
