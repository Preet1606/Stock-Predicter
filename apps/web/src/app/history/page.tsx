import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

const SAMPLE_SIGNALS = [
  { date: "2026-12-29", symbol: "RELIANCE", horizon: "Intraday", status: "Waiting", outcome: "Pending (Sample)", seed: 19 },
  { date: "2026-12-28", symbol: "TCS", horizon: "Short term", status: "No trade", outcome: "Insufficient evidence", seed: 19 },
  { date: "2026-12-26", symbol: "HDFCBANK", horizon: "Long term", status: "Waiting", outcome: "Review pending filings", seed: 19 },
];

export default function HistoryPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Signal History &amp; Paper Tracking</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Every frozen daily signal is versioned and compared against actual subsequent prices (Phase 11 tracks ≥3 months).
          </p>
        </div>
        <Badge tone="warn">SAMPLE</Badge>
      </div>

      <div className="desk-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-xs text-[var(--muted)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Date (IST)</th>
              <th className="px-4 py-2.5 font-medium">Symbol</th>
              <th className="px-4 py-2.5 font-medium">Horizon</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Seed</th>
              <th className="px-4 py-2.5 font-medium">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {SAMPLE_SIGNALS.map((s) => (
              <tr key={`${s.date}-${s.symbol}`}>
                <td className="px-4 py-3 text-xs text-[var(--muted)]">{s.date}</td>
                <td className="px-4 py-3 font-medium">
                  <Link href={`/stocks/${s.symbol}`} className="hover:text-[var(--accent)]">{s.symbol}</Link>
                </td>
                <td className="px-4 py-3 text-xs text-[var(--muted)]">{s.horizon}</td>
                <td className="px-4 py-3"><Badge>{s.status}</Badge></td>
                <td className="px-4 py-3 text-xs text-[var(--muted)]">{s.seed}</td>
                <td className="px-4 py-3 text-xs">{s.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
