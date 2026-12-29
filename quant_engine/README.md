# Quant Engine (`quant_engine/`)

Dedicated folder for all **deterministic** market math, technical indicators, pattern definitions, fixed-seed simulations, walk-forward backtests, and Indian statutory cost models (brokerage, STT, exchange charges, GST, stamp duty, slippage).

- Populated in **Phases 4–8**.
- Every function here must be pure Python/NumPy/pandas with hand-checked unit tests and anti-look-ahead checks.
