# Data Model — AI Stock Research Website (NSE)

> Version: 0.1 (Phase 0 Blueprint) · Database: PostgreSQL + TimescaleDB · All timestamps stored in **UTC** (`TIMESTAMPTZ`) and converted to **IST (`Asia/Kolkata`)** only at presentation time.

## 1. Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ USER_SESSIONS : has
    USERS ||--o{ SEARCH_HISTORY : logs
    USERS ||--o{ WISHLIST_ITEMS : saves
    USERS ||--o{ ALERTS : creates
    INSTRUMENTS ||--o{ CANDLES : has
    INSTRUMENTS ||--o{ CORPORATE_ACTIONS : has
    INSTRUMENTS ||--o{ SYMBOL_HISTORY : tracks
    INSTRUMENTS ||--o{ FINANCIALS : reports
    INSTRUMENTS ||--o{ FILINGS_NEWS : references
    INSTRUMENTS ||--o{ REPORT_JOBS : analyzes
    REPORT_JOBS ||--o{ STUDY_RESULTS : produces
    REPORT_JOBS ||--o{ PREDICTIONS : produces
    REPORT_JOBS ||--o{ TRADE_PLANS : produces
    REPORT_JOBS ||--o{ REPORT_VERSIONS : snapshots
    INSTRUMENTS ||--o{ WISHLIST_ITEMS : included_in
    INSTRUMENTS ||--o{ SEARCH_HISTORY : queried_in
```

## 2. Core Tables

### 2.1 User Accounts, Login ID & Personalization

| Table | Key Columns | Constraints / Notes |
| --- | --- | --- |
| `users` | `id (UUID PK)`, `login_id (VARCHAR(50) UNIQUE NOT NULL)`, `password_hash (TEXT NOT NULL)`, `display_name`, `role (user/admin)`, `is_active`, `created_at_utc`, `last_login_at_utc` | `login_id` stored normalized (trimmed, lowercase) with case-insensitive unique index. Passwords hashed with **Argon2id**. |
| `user_sessions` | `id (UUID PK)`, `user_id (FK -> users.id)`, `token_hash (TEXT UNIQUE)`, `created_at_utc`, `expires_at_utc`, `revoked_at_utc`, `user_agent` | Server-side session revocation; raw cookie token is never stored. |
| `search_history` | `id (UUID PK)`, `user_id (FK -> users.id)`, `query_text`, `instrument_id (FK NULLABLE)`, `horizon`, `searched_at_utc` | Indexed by `(user_id, searched_at_utc DESC)`. Saves every stock searched by the user for quick recall and daily study review. |
| `wishlist_items` | `id (UUID PK)`, `user_id (FK -> users.id)`, `instrument_id (FK -> instruments.id)`, `notes (TEXT)`, `preferred_horizon`, `created_at_utc` | `UNIQUE(user_id, instrument_id)`. Powers each user's personal daily study wishlist/watchlist. |
| `alerts` | `id (UUID PK)`, `user_id (FK -> users.id)`, `instrument_id (FK -> instruments.id)`, `rule_type (above/below/stop/target/pct_move/time)`, `threshold_json`, `active_date_ist`, `status (active/triggered/paused)`, `triggered_at_utc`, `last_checked_at_utc` | Triggered alerts ring once per rule/day unless `rearm` is enabled. |

### 2.2 Instruments & Market Data (TimescaleDB)

| Table | Key Columns | Constraints / Notes |
| --- | --- | --- |
| `instruments` | `id (UUID PK)`, `symbol (VARCHAR(30) UNIQUE)`, `isin (VARCHAR(20))`, `name`, `exchange ('NSE')`, `series ('EQ')`, `sector`, `industry`, `is_active`, `is_delisted`, `delisted_at`, `surveillance_flag`, `circuit_band_pct`, `lot_size (1)` | `is_delisted` retained so backtests avoid survivorship bias. Ready for future F&O fields via separate module tables. |
| `symbol_history` | `id (UUID PK)`, `instrument_id (FK)`, `old_symbol`, `new_symbol`, `effective_date`, `reason` | Tracks NSE ticker renames seamlessly across historical candles. |
| `market_holidays` | `holiday_date (DATE PK)`, `exchange ('NSE')`, `description`, `is_special_session`, `open_time_ist`, `close_time_ist` | Official NSE calendar (e.g. Muhurat/early sessions handled explicitly). |
| `candles` *(hypertable)* | `instrument_id (FK)`, `timeframe ('1m','5m','15m','1d','1w')`, `ts_utc (TIMESTAMPTZ)`, `open`, `high`, `low`, `close`, `volume`, `delivery_pct (NULLABLE)`, `is_complete (BOOL)`, `source`, `data_quality_label ('live','delayed','sample','eod')` | `PRIMARY KEY (instrument_id, timeframe, ts_utc)`. **Only `is_complete = true` bars enter study/trigger logic.** Partitioned by `ts_utc` via TimescaleDB. |
| `corporate_actions` | `id (UUID PK)`, `instrument_id (FK)`, `action_type ('split','bonus','dividend','rights','merger')`, `ex_date`, `ratio_num`, `ratio_den`, `cash_amount_inr`, `source`, `applied_at_utc` | Adjustments applied consistently when reading adjusted series; raw candles remain auditable. |

### 2.3 Fundamentals, Filings & News

| Table | Key Columns | Constraints / Notes |
| --- | --- | --- |
| `financials` | `id (UUID PK)`, `instrument_id (FK)`, `period_end`, `period_type ('Q1','Q2','Q3','Q4','FY')`, `is_consolidated`, `is_derived`, `filed_at_utc`, `metrics_json (JSONB)`, `source_url` | Stores ≥5 years of income statement, balance sheet, cash flow, ratios, shareholding, pledging, and bank-specific fields (NII, NIM, GNPA, NNPA, CASA). `filed_at_utc` prevents look-ahead leakage. |
| `filings_news` | `id (UUID PK)`, `instrument_id (FK NULLABLE)`, `published_at_utc`, `ingested_at_utc`, `kind ('filing','news','results_date')`, `title`, `source_name`, `source_url`, `content_hash (UNIQUE)`, `tags_json`, `is_untrusted_text (BOOL DEFAULT true)`, `summary_json (JSONB)` | All text treated as untrusted input. `content_hash` deduplicates repeated headlines. |

### 2.4 Analysis Jobs, Studies, Predictions, Plans & Audit Trail

| Table | Key Columns | Constraints / Notes |
| --- | --- | --- |
| `report_jobs` | `id (UUID PK)`, `requested_by_user_id (FK NULLABLE)`, `instrument_id (FK)`, `horizon ('intraday','short_term','long_term')`, `as_of_utc`, `status ('queued','running','completed','failed','partial')`, `progress_json`, `access_mode_snapshot`, `started_at_utc`, `finished_at_utc`, `error_summary` | Tracks live per-agent progress streamed to the UI. |
| `study_results` | `id (UUID PK)`, `report_job_id (FK)`, `agent_name`, `agent_version`, `status`, `direction ('bullish','bearish','neutral','unavailable')`, `data_time_utc`, `findings_json`, `evidence_json`, `warnings_json`, `duration_ms` | Standardized typed envelope for every analysis agent. |
| `predictions` | `id (UUID PK)`, `report_job_id (FK)`, `model_name`, `model_version`, `feature_version`, `horizon`, `seed`, `sample_size`, `calibration_error`, `p_target_first`, `p_stop_first`, `p_neither`, `return_p05`, `return_p50`, `return_p95`, `insufficient_evidence (BOOL)`, `simulation_json` | Stores exact seed, sample size, calibration stats, and fan-chart bands for reproducibility and drift monitoring. |
| `trade_plans` | `id (UUID PK)`, `report_job_id (FK)`, `rule_version`, `status ('no_trade','waiting','triggered','invalidated','closed')`, `entry_low`, `entry_high`, `stop_loss`, `targets_json`, `exit_rule`, `reward_risk`, `invalidation_reason`, `risk_gate_passed (BOOL)`, `risk_gate_reasons_json`, `cost_breakdown_json` | Stores Indian statutory cost breakdown (`brokerage`, `stt`, `exchange`, `gst`, `stamp_duty`, `slippage`) from config version used at run time. |
| `report_versions` | `id (UUID PK)`, `report_job_id (FK)`, `version_num`, `report_json (JSONB)`, `fact_check_passed (BOOL)`, `fact_check_issues_json`, `ai_provider`, `ai_tokens_in`, `ai_tokens_out`, `ai_cost_inr`, `created_at_utc` | Immutable snapshot for signal history, PDF export, and ≥3-month paper tracking review. |
| `signal_outcomes` | `id (UUID PK)`, `trade_plan_id (FK)`, `evaluated_at_utc`, `outcome ('target_first','stop_first','neither','invalidated','open')`, `realized_r`, `realized_return_pct`, `notes` | Compares frozen past predictions/plans against actual subsequent prices. |
| `ai_usage_ledger` | `id (UUID PK)`, `report_job_id (FK NULLABLE)`, `provider`, `model`, `tokens_in`, `tokens_out`, `cost_usd`, `cost_inr`, `created_at_utc` | Enforces per-report and monthly AI spending limits. |
| `config_snapshots` | `id (UUID PK)`, `config_kind ('costs','risk_rules','access_mode')`, `version`, `payload_json`, `effective_from_utc` | Keeps historical statutory tax/brokerage rates auditable for past backtests. |

## 3. Data Integrity & Anti-Leakage Rules

- **Point-in-time queries**: every backtest or historical replay filters `candles.ts_utc <= as_of_utc` and `financials.filed_at_utc <= as_of_utc`.
- **UTC storage, IST display**: `09:15–15:30 IST` = `03:45–10:00 UTC` (India has no DST).
- **Survivorship bias**: never delete delisted stocks; mark `is_delisted = true`.
- **Reproducibility**: every prediction/simulation row stores `seed`, `model_version`, `feature_version`, and `config_snapshot` reference.
