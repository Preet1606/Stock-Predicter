# Development Roadmap — AI Stock Research Website (NSE)

> Build **one phase at a time**, and **one task at a time**. Write an implementation plan before starting each phase. Update `docs/PROGRESS.md` and stop for user approval after each phase.

## Phase 0 — Study & Plan *(Current)*
- **Tasks**:
  - Clone `day-trader-skill` into `reference/` and inspect all `SKILL.md` files and tests.
  - Create `AGENTS.md`, `docs/REPO_STUDY.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/ROADMAP.md`, `docs/PROGRESS.md`.
  - Create `.agents/skills/*/SKILL.md` and `.agents/workflows/` (`start-phase.md`, `verify-phase.md`).
- **Outputs**: Complete documentation and build-agent setup (zero application code).
- **Exit condition**: User approves Phase 0 docs and confirms Phase 1 start.

## Phase 1 — Foundation
- **Tasks**:
  - Scaffold monorepo (`apps/web`, `apps/api`, `workers/`, `config/`, `tests/`).
  - Add Docker Compose (PostgreSQL + TimescaleDB, Redis, FastAPI, Celery worker, Celery Beat, Next.js).
  - Add `.env.example`, Indian market config (NSE hours `09:15–15:30 IST`, holidays, statutory cost config skeleton), structured logging, health checks.
  - Set up CI checks and starter `pytest`, Vitest, and Playwright configs.
- **Tests**: Health endpoint test, config validation test, frontend build smoke test.
- **Exit condition**: **One command starts everything cleanly** on Windows + Docker Desktop.

## Phase 2 — Frontend Design System & Sample Screens
- **Tasks**:
  - Calm research-desk design tokens (light/dark themes, tabular numbers, mobile-first, accessible P&L words + icons).
  - Build **Login / Sign Up page** (unique Login ID + password) with saved search history and personal wishlist preview (sample state).
  - Build clickable screens with clearly labelled `SAMPLE` data: Home (search), Stock report (header, horizon switch, summary card, all 7 tabs), Watchlist/Wishlist, Alerts, Signal history, Methodology, Account, Admin, Legal.
  - Build interactive chart shell with toggleable overlay explanations, candle replay UI, loading/empty/stale/error states, and live agent progress UI.
- **Tests**: Vitest component tests, accessibility checks, Playwright navigation smoke tests.
- **Exit condition**: User approves the design system and all clickable screens before connecting real data.

## Phase 3 — Data Layer & User Persistence
- **Tasks**:
  - Implement Alembic migrations for `docs/DATA_MODEL.md` (TimescaleDB hypertable for `candles`, `users`, `user_sessions`, `search_history`, `wishlist_items`, corporate actions, symbol history, delisted flags).
  - Implement `DataProvider` interface and `FixtureDataProvider` (Nifty 50 starter universe CSV/JSON fixtures).
  - Implement corporate-action adjustments (splits, bonuses, dividends), UTC→IST helpers, NSE calendar, and data-quality checks.
  - Wire unique Login ID + password auth (Argon2id + HTTP-only cookies) and per-user `search_history` + `wishlist_items` APIs.
- **Tests**: Hand-checked corporate-action tests, UTC/IST boundary tests, auth & per-user isolation tests, missing/stale candle checks.
- **Exit condition**: Data quality checks pass and user login/wishlist/search persistence work end-to-end.

## Phase 4 — Charts & Deterministic Study Agents
- **Tasks**:
  - Connect real fixture OHLCV data to TradingView Lightweight Charts + ECharts with toggleable overlays and candle replay.
  - Implement Orchestrator + deterministic code agents: Data quality, Market context, Trend, Momentum, Volume, Volatility, Levels, Pattern.
  - Stream live agent progress to Stock Report page via SSE.
- **Tests**: Hand-checked indicator/pattern math tests + anti-look-ahead leak tests.
- **Exit condition**: All code study agents match hand-checked known values.

## Phase 5 — Intraday Engine
- **Tasks**:
  - Closed-candle intraday triggers, volatility/structure stop, forced exit before broker square-off.
  - Versioned Indian statutory cost & slippage module (`brokerage`, `STT`, `exchange`, `GST`, `stamp duty`, `slippage`).
  - Blocking Risk Gate (stale data, liquidity, circuit limits, surveillance list, poor R:R, events).
  - Deterministic intraday backtest & replay.
- **Tests**: Replay determinism test, statutory cost arithmetic test, Risk Gate block tests.
- **Exit condition**: Replaying the same day produces byte-for-byte identical outputs and costs.

## Phase 6 — Short-Term (Swing) Engine
- **Tasks**:
  - Breakout/pullback entry zone, structure stop, targets, trailing rule, time exit, results-date warning.
  - Walk-forward out-of-sample swing backtest with full statutory costs.
- **Tests**: Walk-forward anti-leak test, results-date block/warning test.
- **Exit condition**: Out-of-sample swing report reviewed and approved by user.

## Phase 7 — Long-Term (Fundamentals & Valuation) Engine
- **Tasks**:
  - ≥5-year financial ingestion schema & fixture dataset, growth/margins/debt/cash-flow/returns/shareholding/pledging analysis.
  - Valuation vs history & peers (P/E, P/B, EV/EBITDA) plus bank-specific metrics (NII, NIM, GNPA, NNPA, CASA).
  - Accumulation zone, thesis, review triggers, thesis-break conditions, position limits (no tight stop).
- **Tests**: Calculations verified against real filed financial numbers; point-in-time `filed_at_utc` leak tests.
- **Exit condition**: Figures match source filings and bank vs non-bank logic passes.

## Phase 8 — Prediction & Simulation Engine
- **Tasks**:
  - Simple baselines first; add scikit-learn/LightGBM only if beating baselines out-of-sample after costs.
  - Walk-forward validation, probability calibration, sample size & error reporting, `insufficient evidence` threshold.
  - Fixed-seed block-bootstrap simulation with gap risk, fan chart bands, and target-first/stop-first/neither outcomes.
  - Drift monitoring and past prediction vs actual tracking.
- **Tests**: Fixed-seed reproducibility tests, zero-leakage tests, calibration sanity tests.
- **Exit condition**: Calibration report reviewed and approved by user.

## Phase 9 — AI Commentary & Verification Layer
- **Tasks**:
  - Provider-independent `LLMAdapter` and `VisionAdapter`, defaulting to zero-cost `DeterministicFallbackAdapter` (ready for Gemini/OpenAI/Anthropic/Ollama later).
  - News & filings summarizer (untrusted text / prompt-injection defense), Vision chart reader (secondary commentary + disagreement surfacing), Report writer, Critic.
  - Deterministic Fact Checker matching every number/claim to stored evidence.
  - AI cost ledger, caching, spending limit enforcement, and PDF report export.
- **Tests**: Fact-checker rejection tests, schema-failure fallback tests, prompt-injection defense tests, spending-cap tests.
- **Exit condition**: Zero unsupported numbers pass into final reports.

## Phase 10 — Full Accounts, Alerts, Admin & E2E
- **Tasks**:
  - Complete Login ID / password flows, password change, session revocation, watchlist/wishlist daily study view, search history management.
  - Alerts evaluation via Celery Beat (once-per-day/trigger, NSE hours), Admin dashboard (health, access mode, AI spend, config versions), Legal & Methodology pages.
  - Enforce `private` / `public_analysis` / `public_full` on server APIs.
- **Tests**: Full Playwright E2E suite covering login, search persistence, wishlist persistence, report run, alerts, and server-side access-mode stripping.
- **Exit condition**: All E2E tests pass.

## Phase 11 — Paper Tracking
- **Tasks**:
  - Freeze daily signals into immutable `report_versions` and track actual outcomes in `signal_outcomes`.
  - Run continuously for **at least 3 months** and review calibration, drawdowns, cost impact, and failure modes.
- **Exit condition**: ≥3-month paper-tracking report reviewed and signed off.

## Phase 12 — Launch Readiness
- **Tasks**:
  - Security review, monitoring/alerting, automated backups & restore drill, rate limits, legal review, SEBI/data-licence checks before enabling `public_analysis` or `public_full`.
- **Exit condition**: Launch checklist signed off by user (and legal counsel for public modes).
