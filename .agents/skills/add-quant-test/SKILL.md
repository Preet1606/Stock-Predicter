---
name: add-quant-test
description: Write deterministic, clock-frozen, anti-look-ahead tests for technical studies, cost models, simulations, and backtests.
---

# Skill: Add Quant & Anti-Leakage Test

Use this build-time skill for every calculation, indicator, statutory cost check, simulation, or backtest.

## Checklist

1. **Freeze/inject the clock**: never let tests depend on today's live date (learned from `reference/tests/test_entry.py`).
2. **Offline fixtures only**: tests must pass with zero network access and zero paid API keys.
3. **Hand-checked fixture**: assert exact expected outputs against values verified independently.
4. **Fixed seed**: pass an explicit `seed` to every simulation and assert repeatability.
5. **Anti-look-ahead check**: append extreme future candles after `as_of_utc` and assert outputs at `as_of_utc` remain identical.
6. **Statutory costs check**: verify brokerage, STT, exchange charges, GST, stamp duty, and slippage match the configured rate snapshot.
