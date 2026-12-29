# Reference Repository Study — `day-trader-skill`

- **Source**: `https://github.com/Jakeschincariol/day-trader-skill.git` (cloned into `reference/`)
- **License**: MIT License, Copyright (c) 2026 Jake Schincariol (`reference/LICENSE`). Keep this notice if any logic is reused.
- **Test run observed (2026-12-29)**: `python -m unittest discover -s reference/tests -v` → **314 passed, 1 failed** out of 315 tests.
  - Failure: `test_entry.Network.test_still_busy_is_one_plain_error` returned `"Yahoo keeps 5-minute bars for about 60 days: 2026-10-19 is too far back"` because that test compared a hardcoded fixture date against the real wall clock (`2026-12-29`).
  - **Lesson for our repo**: always inject/freeze the clock in every test so test suites never rot over time.

## 1. Key Architectural Patterns to Keep

1. **Narrow single-job agents**: every skill is one clear instruction file (`SKILL.md`) paired with a deterministic Python script.
2. **Clear handoff pipeline**: `scanner -> news -> entry -> exit -> timemachine -> budget -> risk -> broker`, plus scheduled `alerts` and `analyst`. In our web app, typed Pydantic schemas + database tables replace local JSON files.
3. **Math and rules live in code**: LLMs coordinate and explain; they never compute prices, levels, probabilities, or pass/fail decisions.
4. **Blocking risk gate**: a deterministic check returns `PASS` or `BLOCK` with explicit plain-English reasons. No plan skips it.
5. **Completed candles only**: live in-progress ticks are ignored; a bar counts only once its close time passes.
6. **Fixed-seed simulations**: `random.Random(seed)` ensures exact reproducibility of Monte Carlo paths across machines.
7. **Honest language**: call a coin flip a coin flip, report partial scans accurately, label delayed/unofficial data, never promise returns.
8. **Offline fixture testing**: every module ships real recorded fixtures so tests run fast without network access.

## 2. Module-by-Module Decision Matrix

| Reference Module | Decision | Reason & What Changes for NSE |
| --- | --- | --- |
| `trader-scanner` (`scan.py`) | **Adapt** | Keep rule-based scanning (`breakout_20d`, `bull_flag`, `reclaim_ma20`, `oversold`, `orb`) and partial-scan reporting. Replace Nasdaq Trader symbol list & Yahoo spark endpoint with our `DataProvider` interface and NSE symbol master (starting with Nifty 50). Replace US market hours with `09:15–15:30 IST` and NSE holiday calendar. |
| `trader-news` (`news.py`) | **Replace** | Keep event tagging (`earnings`, `deal`, `legal`, `regulatory`, `risk`, `halt`, `macro`), deduplication, and "filings beat headlines" rule. Replace Yahoo RSS + SEC EDGAR 8-K Atom feeds with NSE/BSE corporate announcements & results-calendar feeds via `DataProvider`, plus prompt-injection defenses treating all text as untrusted. |
| `trader-entry` (`entry.py`) | **Adapt** | Keep completed-bar-only trigger logic, opening range (`09:15–09:30 IST` for 15m), level breakouts, optional relative volume check, and statuses (`waiting`, `triggered`, `expired`). Extend beyond long-only US setups to support our structured intraday and swing rules. |
| `trader-exit` (`exit.py`) | **Adapt** | Keep pre-entry stop/target definition, rounding stop away from entry (to NSE tick size `₹0.05` where applicable), minimum risk-distance sanity check, and forced flat-by exit before broker square-off. Add short-term trailing/time exits and long-term thesis-break rules (no tight intraday stop for long term). |
| `trader-timemachine` (`timemachine.py`) | **Adapt** | Keep fixed-seed simulation, full-session historical pool, target-first/stop-first/neither breakdown, fan chart bands, break-even-adjusted verdict, and historical replay. **Upgrade**: add block bootstrap, gap risk, Indian statutory cost deductions, calibration metrics, and walk-forward validation. |
| `trader-budget` (`size.py`) | **Adapt** | Keep the 4-limit position sizing calculator (max loss, position cap, max order, cash after buffer) and plain-English refusal when risk > max loss. Change currency to INR (`₹`), accept user-entered capital and max loss in the UI, and remove Alpaca order formatting. |
| `trader-risk` (`check.py`) | **Adapt** | Keep deterministic `PASS`/`BLOCK` gate, order/plan fingerprinting, stale-price protection, entry-window checks, and never blocking exits. Replace US PDT guard with NSE-specific blocks: stale data, low liquidity, circuit limits, surveillance-list stocks (ASM/GSM), poor R:R, and major events/results dates. |
| `trader-broker` (`ticket.py`) | **Drop** | No automatic order placement in our product scope. Keep only the concept of displaying a human-readable plan summary with explicit warnings. |
| `trader-alerts` (`alerts.py`) | **Adapt** | Keep once-per-day/once-per-trigger rule types (`above`, `below`, `stop`, `target`, `pct_move`, `time`) and clock utility. Replace NYSE hours/DST/holidays with IST (`Asia/Kolkata`, no DST) and official NSE calendar. Store alerts in PostgreSQL per `user_id`. |
| `trader-analyst` (`facts.py`) | **Replace** | Keep filed-numbers-first principle, YoY seasonality comparison, derived-Q4 labeling, lagging-data warning, one-off flag, and bank-specific handling (no gross margin). Replace SEC EDGAR XBRL with NSE/BSE quarterly & annual Indian financials (≥5 years), shareholding, pledging, and bank metrics (NII, NIM, GNPA, NNPA, CASA). |
| `trader-pelosi` (`ptr.py`) | **Drop** | US Congressional STOCK Act disclosures are irrelevant to Indian equities. |

## 3. Specific Gaps in `day-trader-skill` We Must Build Properly

1. **Indian statutory costs & slippage**: reference repo models zero commissions/taxes/slippage. We will build a versioned cost config with **brokerage, STT, exchange charges, GST, stamp duty, and realistic slippage**.
2. **Survivorship bias & corporate actions**: reference repo doesn't adjust historical series for splits/bonuses/dividends or retain delisted stocks.
3. **Time-series validation**: reference repo lacks walk-forward validation, probability calibration, and drift monitoring.
4. **User accounts & persistence**: reference repo uses local JSON files in `trader/`. We need unique Login ID + password authentication, per-user search history, and personal wishlists in PostgreSQL.
5. **Web UI & calm research desk**: reference repo is CLI-only.
6. **AI verification layer**: we will add a deterministic fact checker that checks every number and claim in any LLM commentary against stored evidence.
7. **Access mode enforcement**: server-side `private`, `public_analysis`, and `public_full` gates.
