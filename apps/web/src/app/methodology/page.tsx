export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="desk-card p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">Methodology &amp; Quality Rules</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Plain-English rules governing every chart, study, simulation, and report on this desk.
        </p>

        <div className="mt-6 space-y-4 text-sm leading-6">
          <div className="rounded-xl border border-[var(--border)] p-4">
            <h2 className="font-semibold">1. Deterministic Code Is the Source of Truth</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              All indicators, swing levels, patterns, probabilities, and risk gates are computed by tested Python code in <code>quant_engine/</code> and <code>apps/api/agents/</code>. Optional AI commentary in <code>ai_layer/</code> never invents or changes numbers.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <h2 className="font-semibold">2. Completed Candles &amp; No Look-Ahead</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Intraday signals only use completed candles (never live partial ticks). Every backtest runs chronologically with walk-forward validation, zero random shuffling, and delisted stocks preserved to prevent survivorship bias.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <h2 className="font-semibold">3. Honest Costs &amp; Fixed-Seed Simulations</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Backtests deduct brokerage, STT, exchange charges, GST, stamp duty, and slippage from versioned configuration. Simulations use saved random seeds so any user can reproduce the exact numbers.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <h2 className="font-semibold">4. Server-Side Access Modes</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              <code>private</code> (owner workspace), <code>public_analysis</code> (studies &amp; charts only — no entry/exit/target/verdict), and <code>public_full</code> (enabled only after SEBI RA cover and data licensing).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
