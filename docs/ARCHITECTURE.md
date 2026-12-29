# Architecture — AI Stock Research Website (NSE)

> Version: 0.1 (Phase 0 Blueprint) · Target environment: Windows + Docker Desktop (local first)

## 1. High-Level System Diagram

```mermaid
flowchart LR
    U["User Browser (Next.js)"] -->|"HTTPS / Cookie Session"| API["FastAPI Backend"]
    API --> AUTH["Auth & Access Mode Guard"]
    API --> DB[("PostgreSQL + TimescaleDB")]
    API --> REDIS[("Redis (Cache + Broker)")]
    API -->|"Enqueue report job"| REDIS
    REDIS --> WORKER["Celery Workers"]
    BEAT["Celery Beat (Scheduler)"] --> REDIS
    WORKER --> PROV["DataProvider Interface"]
    PROV --> FIX["Recorded CSV/JSON Fixtures (Default)"]
    PROV -.-> BRK["Future Broker API Adapter"]
    PROV -.-> VND["Future Authorised Vendor Adapter"]
    WORKER --> AGENTS["21 In-App Analysis Agents"]
    AGENTS --> LLM["LLM / Vision Adapter"]
    LLM --> DET["Deterministic Fallback (Default, Zero Cost)"]
    LLM -.-> EXT["Future Gemini / OpenAI / Anthropic / Ollama"]
    WORKER --> DB
    WORKER -->|"Progress Events"| REDIS
    API -->|"SSE / Polling"| U
```

## 2. Technology Choices & Rationale

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS | Fast SSR/CSR pages, strict typing, clean design tokens for light/dark calm research desk. |
| Charts | TradingView Lightweight Charts + ECharts | Lightweight Charts handles interactive OHLCV candlesticks, overlays, and replay; ECharts handles fan charts, histograms, and financial visuals. |
| Backend | Python, FastAPI, Pydantic v2 | Strong numeric ecosystem integration, typed API contracts, fast async endpoints, SSE streaming. |
| Database | PostgreSQL + TimescaleDB | Reliable relational storage for accounts/wishlists/reports + efficient time-series hypertables for candles. |
| Cache & Queue | Redis | Sub-millisecond caching for quotes/reports + reliable Celery message broker and progress pub/sub. |
| Background Workers | **Celery + Celery Beat** | Selected because the user had no preference. Mature Python standard with native cron scheduling (Beat) for pre-market scans, closed-candle intraday updates, EOD runs, and results-day updates, plus built-in retries and task routing. |
| Quant / ML | pandas, NumPy, scikit-learn, LightGBM | Deterministic math, walk-forward validation, calibrated baselines before gradient boosting. |
| AI Layer | Provider-independent `LLMAdapter` & `VisionAdapter` | User currently has no AI provider. Default is a zero-cost `DeterministicFallbackAdapter` that produces structured, templated plain-English explanations from computed facts. Real LLM/vision providers can be plugged in later via env config without changing agent code. |
| Local Dev | **Native Windows (no Docker)** via `.\scripts\start-local.ps1` | Requested by user. Runs directly with Python 3.13 (`.venv` + `uvicorn`) and Node.js 24 (`npm run dev`). Uses **SQLite** (SQLAlchemy 2.0) and an in-process **local task runner** by default with zero external services required. Switching to PostgreSQL+TimescaleDB and Redis+Celery later only requires updating `.env`. |
| Testing | pytest, Vitest, Playwright | Unit/quant/anti-leak tests (Python), component/logic tests (TS), full user-flow E2E tests (browser). |

## 3. Report Request & Analysis Pipeline

Every stock analysis request follows a strict, deterministic-first pipeline:

1. **Search & Auth Check**: verify user session, record query in user's `search_history`, check server-side `ACCESS_MODE`.
2. **Cache Check**: look up recent report version for `(instrument_id, horizon, as_of_candle_ts, rule_version, model_version)`.
3. **Load Data**: fetch OHLCV, corporate actions, market context (Nifty, sector, breadth, India VIX), financials, filings, and news through `DataProvider`.
4. **Data Quality Agent**: verify freshness, missing candles, adjustment integrity, and market session status (09:15–15:30 IST).
5. **Parallel Study Agents** (deterministic Python): Market context, Trend, Momentum, Volume, Volatility, Levels, Pattern, Fundamental (long term), Valuation (long term).
6. **Chart Reader (Optional Vision Agent)**: renders fixed-setting chart image, sends to `VisionAdapter` (skipped cleanly in no-AI mode), compares commentary against computed data, flags disagreements.
7. **Prediction & Simulation Agents**: baseline/ML probabilities, walk-forward calibration metadata, fixed-seed block-bootstrap paths, fan chart bands, historical setup backtest.
8. **Plan & Risk Gate Agents**: build horizon-appropriate plan (`Intraday`, `Short term`, `Long term`), run blocking checks (stale data, liquidity, circuit limits, surveillance list, poor R:R, events), compute statutory Indian costs (brokerage, STT, exchange charges, GST, stamp duty, slippage).
9. **AI Commentary & Critic Agents**: `ReportWriter` and `Critic` produce validated structured JSON using untrusted-text boundaries for news/filings (or deterministic template in no-AI mode).
10. **Fact Checker Agent**: deterministic code compares every number and claim in the commentary against stored evidence; drops or flags anything unsupported.
11. **Persist & Stream**: save versioned report snapshot in PostgreSQL and stream live agent progress to the frontend via SSE (with polling fallback).
12. **Access Mode Filter (Server-Side)**: before sending the response, strip entry/exit/target/verdict fields if `ACCESS_MODE == public_analysis`.

## 4. User Authentication & Personalization

- Users register/log in with a **unique Login ID** (case-insensitive unique constraint, normalized lowercase/trimmed) and a **password** (hashed with **Argon2id**, never logged or stored in plaintext).
- Session management uses **HTTP-only, SameSite=Lax cookies** (Secure in production) backed by server-side session records in Postgres/Redis so sessions can be revoked immediately on logout or password change.
- **Per-user data isolation**: every API route for `search_history`, `wishlists`, `alerts`, and `saved_reports` filters strictly by `current_user.id` from the server session — never trusting a client-supplied `user_id`.
- Admin role is separate and gates system configuration, data ingestion health, AI spend caps, and access-mode visibility.

## 5. Access Modes (Server-Side Enforcement)

| Mode | Allowed Data | Blocked / Stripped on Server |
| --- | --- | --- |
| `private` (default) | Owner-only full workspace, all studies, plans, scenarios, alerts, wishlist, search history. | Public signup disabled unless owner enables local multi-user testing. |
| `public_analysis` | Studies, charts, historical/fundamental facts, methodology. | Entry zone, stop loss, targets, trade verdict, position sizing advice. Requires lawyer sign-off before public launch. |
| `public_full` | Full analysis and trade plans. | Disabled until SEBI Research Analyst registration + market data licence are verified in admin config. |

## 6. Pluggable Interfaces

### DataProvider (`apps/api/providers/base.py` — planned in Phase 3)
- `search_instruments(query)`
- `get_candles(symbol, timeframe, start_utc, end_utc)`
- `get_corporate_actions(symbol)`
- `get_financials(symbol)`
- `get_filings_and_news(symbol, since_utc)`
- `get_market_context(as_of_utc)`
- Active default: **`FixtureDataProvider`** (local CSV/JSON files for Nifty 50 starter universe, always flagged `SAMPLE` or `DELAYED`).

### LLMAdapter & VisionAdapter (`apps/api/ai/base.py` — planned in Phase 9)
- `generate_structured(prompt, schema, untrusted_context)` → returns validated Pydantic model + token/cost usage.
- `describe_chart(image_bytes, prompt)` → returns secondary visual observations.
- Active default: **`DeterministicFallbackAdapter`** (zero API cost, zero hallucination risk).

## 7. In-App Analysis Agents (21 Total)

Keep these strictly separate from `.agents/` build-time coding agents.

| Category | Agents |
| --- | --- |
| Orchestration & Safety | Orchestrator, Data quality, Risk gate, Fact checker |
| Market & Technical (Code) | Market context, Trend, Momentum, Volume, Volatility, Levels, Pattern |
| Fundamental (Code) | Fundamental, Valuation |
| Quant & Planning (Code / ML) | Prediction, Simulation, Backtest, Plan |
| AI / Vision (Optional Adapter) | News and filings, Chart reader, Report writer, Critic |

Every agent shares a typed envelope:
`{ agent_name, agent_version, status, direction, data_time_utc, findings[], evidence[], warnings[], duration_ms }`

## 8. Future Extensibility (Out of Scope Now)

- **F&O module**: can be added as a separate `derivatives` package consuming the same `instruments`, `candles`, `DataProvider`, and `RiskGate` interfaces without rewriting equity pipelines.
- **Order execution**: intentionally absent. No automatic order placement.
