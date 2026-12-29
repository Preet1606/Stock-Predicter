import type { Horizon, HorizonPlan } from "@/data/sampleStocks";
import { Badge } from "@/components/ui/Badge";

const HORIZON_LABEL: Record<Horizon, string> = {
  intraday: "Intraday (same day)",
  short_term: "Short term (2 days – 3 months)",
  long_term: "Long term (1+ year)",
};

export function SummaryCard({ horizon, plan }: { horizon: Horizon; plan: HorizonPlan }) {
  const statusTone =
    plan.status === "Triggered"
      ? "bull"
      : plan.status === "Invalidated"
      ? "bear"
      : plan.status === "Waiting"
      ? "accent"
      : "neutral";

  return (
    <section className="desk-card p-5 sm:p-6" aria-label="Trade plan summary">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone}>{plan.status}</Badge>
          <Badge tone="warn">SAMPLE</Badge>
          <span className="text-xs text-[var(--muted)]">{HORIZON_LABEL[horizon]}</span>
        </div>
        <div className="text-xs text-[var(--muted)]">
          Evidence strength: <strong className="text-[var(--text)]">{plan.evidenceStrength}</strong>
        </div>
      </div>

      <p className="mt-2 text-sm font-medium">{plan.verdictLabel}</p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
          <div className="text-xs text-[var(--muted)]">Entry zone</div>
          <div className="mt-1 text-sm font-semibold">{plan.entryZone}</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
          <div className="text-xs text-[var(--muted)]">Stop / Thesis check</div>
          <div className="mt-1 text-sm font-semibold">{plan.stopLoss}</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
          <div className="text-xs text-[var(--muted)]">Targets</div>
          <div className="mt-1 text-sm font-semibold">{plan.targets.join(" · ")}</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
          <div className="text-xs text-[var(--muted)]">Reward : Risk</div>
          <div className="mt-1 text-sm font-semibold">{plan.rewardRisk}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-2">
        <div>
          <span className="font-semibold text-[var(--text)]">Exit rule:</span>{" "}
          <span className="text-[var(--muted)]">{plan.exitRule}</span>
        </div>
        <div>
          <span className="font-semibold text-[var(--text)]">What cancels this idea:</span>{" "}
          <span className="text-[var(--muted)]">{plan.invalidation}</span>
        </div>
      </div>
    </section>
  );
}
