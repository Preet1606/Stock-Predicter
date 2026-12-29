import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

const SAMPLE_ALERTS = [
  { id: "sample-1", symbol: "RELIANCE", type: "Stop check", trigger: "Below ₹1,288.00", status: "Active (Sample)" },
  { id: "sample-2", symbol: "TCS", type: "Opening range", trigger: "09:30 IST close above range", status: "Waiting (Sample)" },
  { id: "sample-3", symbol: "ALL", type: "Time rule", trigger: "15:15 IST forced flat-by exit", status: "Scheduled (Sample)" },
];

export default function AlertsPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Price &amp; Time Alerts</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Alerts ring once per rule/day and never place orders automatically.
          </p>
        </div>
        <Badge tone="warn">SAMPLE</Badge>
      </div>

      <div className="desk-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-xs text-[var(--muted)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Symbol</th>
              <th className="px-4 py-2.5 font-medium">Rule Type</th>
              <th className="px-4 py-2.5 font-medium">Condition</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {SAMPLE_ALERTS.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-medium">
                  {a.symbol === "ALL" ? "ALL" : <Link href={`/stocks/${a.symbol}`} className="hover:text-[var(--accent)]">{a.symbol}</Link>}
                </td>
                <td className="px-4 py-3 text-xs text-[var(--muted)]">{a.type}</td>
                <td className="px-4 py-3 text-xs">{a.trigger}</td>
                <td className="px-4 py-3"><Badge>{a.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-[var(--muted)]">Real database-backed alerts and background checks are wired in Phase 10.</p>
    </div>
  );
}
