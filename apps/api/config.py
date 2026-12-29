"""Application settings loaded from environment variables."""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


AccessMode = Literal["private", "public_analysis", "public_full"]
TaskRunner = Literal["local", "celery"]
DataProviderMode = Literal["fixture", "broker", "vendor"]
AIProviderMode = Literal["deterministic_fallback", "gemini", "openai", "anthropic", "ollama"]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "NSE AI Stock Research API"
    app_env: str = "local"
    app_version: str = "0.1.0"
    access_mode: AccessMode = "private"
    log_level: str = "INFO"

    api_host: str = "127.0.0.1"
    api_port: int = 8000
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    database_url: str = "sqlite:///./data/local/stock_research.db"
    task_runner: TaskRunner = "local"
    redis_url: str | None = None

    data_provider: DataProviderMode = "fixture"
    ai_provider: AIProviderMode = "deterministic_fallback"
    ai_monthly_budget_inr: float = 0.0

    session_secret: str = "dev-local-change-me"
    session_ttl_hours: int = 168

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
