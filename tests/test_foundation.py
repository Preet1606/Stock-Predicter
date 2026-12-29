"""Baseline Phase 1 foundation tests (offline, deterministic)."""

import json
from datetime import datetime, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from apps.api.config import Settings
from apps.api.main import app
from apps.api.time_utils import ensure_utc, format_ist, utc_to_ist

ROOT = Path(__file__).resolve().parent.parent


def test_health_endpoints() -> None:
    client = TestClient(app)
    for path in ("/health", "/api/v1/health"):
        resp = client.get(path)
        assert resp.status_code == 200
        body = resp.json()
        assert body["status"] == "ok"
        assert body["access_mode"] == "private"
        assert body["data_provider"] == "fixture"
        assert body["ai_provider"] == "deterministic_fallback"
        assert body["task_runner"] == "local"
        assert body["labels"]["sample_data"] is True
        assert body["labels"]["no_ai_cost_mode"] is True


def test_default_settings_safe_local_mode() -> None:
    s = Settings(_env_file=None)
    assert s.access_mode == "private"
    assert s.data_provider == "fixture"
    assert s.ai_provider == "deterministic_fallback"
    assert s.task_runner == "local"
    assert s.database_url.startswith("sqlite")


def test_utc_to_ist_nse_open_and_close() -> None:
    # Frozen timestamps: NSE opens at 09:15 IST (03:45 UTC) and closes at 15:30 IST (10:00 UTC)
    nse_open_utc = datetime(2026, 12, 29, 3, 45, 0, tzinfo=timezone.utc)
    nse_close_utc = datetime(2026, 12, 29, 10, 0, 0, tzinfo=timezone.utc)

    assert utc_to_ist(nse_open_utc).strftime("%H:%M") == "09:15"
    assert utc_to_ist(nse_close_utc).strftime("%H:%M") == "15:30"
    assert format_ist(nse_open_utc) == "2026-12-29 09:15:00 IST"


def test_ensure_utc_rejects_naive_datetime() -> None:
    with pytest.raises(ValueError, match="Naive datetime"):
        ensure_utc(datetime(2026, 12, 29, 9, 15, 0))


def test_config_files_valid_json() -> None:
    market_hours = json.loads((ROOT / "config" / "market_hours.json").read_text(encoding="utf-8"))
    assert market_hours["exchange"] == "NSE"
    assert market_hours["regular_session"]["open_ist"] == "09:15"
    assert market_hours["regular_session"]["close_ist"] == "15:30"
    assert market_hours["intraday_defaults"]["completed_candles_only"] is True

    costs = json.loads((ROOT / "config" / "statutory_costs.example.json").read_text(encoding="utf-8"))
    assert costs["status"] == "TEMPLATE_VERIFY_OFFICIAL_RATES"

    universe = json.loads((ROOT / "config" / "nifty50_universe.json").read_text(encoding="utf-8"))
    assert len(universe["symbols"]) >= 5
