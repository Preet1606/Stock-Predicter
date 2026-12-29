export default function LegalPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="desk-card space-y-4 p-6 sm:p-8 text-sm leading-6">
        <h1 className="text-2xl font-semibold tracking-tight">Disclaimers &amp; Legal Notice</h1>
        <p className="text-[var(--muted)]">
          This application is a personal stock research and software engineering tool for Indian equities (NSE). It is <strong>not investment advice</strong> and never promises profit, accuracy, or future performance.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-xs text-[var(--muted)]">
          <li><strong>No automatic order placement:</strong> This website never connects to your broker to place orders automatically.</li>
          <li><strong>Data labels:</strong> All Phase 2 screens show clearly labelled <code>SAMPLE</code> and <code>SIMULATED</code> data. Always verify prices, corporate actions, taxes, and holidays against official exchange and broker sources.</li>
          <li><strong>Public access gates:</strong> <code>public_analysis</code> requires legal review before public launch. <code>public_full</code> requires SEBI Research Analyst registration and an authorised market data licence.</li>
          <li><strong>MIT attribution:</strong> Architecture lessons studied from <code>day-trader-skill</code> (MIT License, Copyright (c) 2026 Jake Schincariol).</li>
        </ul>
      </div>
    </div>
  );
}
