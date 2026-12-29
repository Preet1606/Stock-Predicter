import { AGENT_PIPELINE_STEPS } from "@/data/sampleStocks";
import { Badge } from "@/components/ui/Badge";

export function AgentProgressTimeline() {
  return (
    <aside className="desk-card p-5" aria-label="Agent pipeline progress">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Analysis Pipeline</h3>
        <Badge tone="accent">Sample run</Badge>
      </div>
      <ol className="mt-4 space-y-3">
        {AGENT_PIPELINE_STEPS.map((step, i) => (
          <li key={step.name} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bull-bg)] text-[10px] font-bold text-[var(--bull)]">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-medium">{step.name}</span>
                <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                  {step.method}
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted)]">{step.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
