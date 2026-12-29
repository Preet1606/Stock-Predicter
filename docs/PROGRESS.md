# Project Progress

> Updated at the end of every phase.

| Phase | Name | Status | Approved By User | Notes |
| --- | --- | --- | --- | --- |
| 0 | Study and plan | **Approved** | Yes (2026-12-29) | Reference repo cloned & tested (314/315; 1 clock-dependent test noted). All Phase 0 docs, skills, and workflows created. |
| 1 | Foundation | **Approved** | Yes (2026-12-29) | Native Windows no-Docker stack pushed to GitHub (`1c9d1a4`). |
| 2 | Frontend design | **Ready for Review** | Pending | Separated folders (`apps/web`, `apps/api`, `ai_layer`, `quant_engine`, `workers`), Login ID + password page, saved search history, personal wishlist, all 11 clickable routes, toggleable chart overlays & replay. Verified: pytest 8/8, tsc 0 errors, Vitest 1/1, Next.js build OK (12/12 pages). |
| 3 | Data layer | Pending | — | Default: `FixtureDataProvider` (no broker API yet). |
| 4 | Charts and studies | Pending | — | — |
| 5 | Intraday | Pending | — | — |
| 6 | Short term | Pending | — | — |
| 7 | Long term | Pending | — | — |
| 8 | Predictions | Pending | — | — |
| 9 | AI layer | Pending | — | Default: `DeterministicFallbackAdapter` (no AI provider yet). |
| 10 | Accounts and alerts | Pending | — | — |
| 11 | Paper tracking | Pending | — | Requires ≥3 months frozen daily signals. |
| 12 | Launch | Pending | — | — |

## Decisions Log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-29 | Unique Login ID + password auth saving search history & personal wishlist | Explicitly requested by user for daily studies and analysis. |
| 2026-12-29 | `FixtureDataProvider` as default data source | User currently has no broker API; pluggable interface keeps future API integration simple. |
| 2026-12-29 | Celery + Redis + Celery Beat for background workers | User had no preference; strong Python standard with native scheduling for NSE market scans. |
| 2026-12-29 | `DeterministicFallbackAdapter` as default AI provider | User currently has no AI provider; keeps site functional at ₹0 cost until a provider is added. |
| 2026-12-29 | Starter universe: Nifty 50 (extensible to Nifty 500 / all NSE) | Keeps Phase 3–5 testing fast and verifiable while preserving full NSE schema. |
| 2026-12-29 | Local dev without Docker (SQLite default + optional Postgres/TimescaleDB, local task runner + optional Celery/Redis) | Explicitly requested by user; runs natively on Windows with Python 3.13 and Node 24 with zero extra installs. |
