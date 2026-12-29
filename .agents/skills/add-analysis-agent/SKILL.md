---
name: add-analysis-agent
description: Repeatable procedure for implementing a new runtime in-app analysis agent under apps/api/agents/ with typed Pydantic I/O, hand-checked unit tests, and anti-look-ahead checks.
---

# Skill: Add In-App Analysis Agent

Use this build-time skill whenever implementing one of the 21 runtime analysis agents defined in `docs/ARCHITECTURE.md`.

## Checklist

1. Create a typed Pydantic input schema and output envelope:
   `{ agent_name, agent_version, status, direction, data_time_utc, findings[], evidence[], warnings[], duration_ms }`.
2. Keep all numeric calculations in pure deterministic Python functions (never inside an LLM prompt).
3. Enforce completed-candle-only filtering (`is_complete == True`) and point-in-time cutoff (`ts_utc <= as_of_utc`).
4. Add unit tests covering:
   - At least one hand-checked numeric example.
   - An anti-look-ahead test proving future candles cannot change past output.
   - Graceful `unavailable` / `insufficient_evidence` output when data is missing or stale.
5. Register the agent version in the Orchestrator config and update `docs/PROGRESS.md`.
