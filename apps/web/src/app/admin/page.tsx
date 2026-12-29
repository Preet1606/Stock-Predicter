import { Badge } from "@/components/ui/Badge";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Admin &amp; System Status</h1>
        <Badge tone="accent">Local Dev Mode</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">Access Mode</div>
          <div className="mt-1 text-base font-semibold">private</div>
          <p className="mt-1 text-xs text-[var(--muted)]">Enforced server-side via <code>ACCESS_MODE</code>.</p>
        </div>
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">Data Provider</div>
          <div className="mt-1 text-base font-semibold">fixture (SAMPLE)</div>
          <p className="mt-1 text-xs text-[var(--muted)]">No broker API configured yet.</p>
        </div>
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">AI Provider &amp; Monthly Cap</div>
          <div className="mt-1 text-base font-semibold">deterministic_fallback (&#8377;0)</div>
          <p className="mt-1 text-xs text-[var(--muted)]">Zero external LLM/vision cost.</p>
        </div>
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">Database Backend</div>
          <div className="mt-1 text-base font-semibold">SQLite (local, no Docker)</div>
          <p className="mt-1 text-xs text-[var(--muted)]">Upgradeable to PostgreSQL + TimescaleDB.</p>
        </div>
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">Task Runner</div>
          <div className="mt-1 text-base font-semibold">local (in-process)</div>
          <p className="mt-1 text-xs text-[var(--muted)]">Upgradeable to Celery + Redis.</p>
        </div>
        <div className="desk-card p-5">
          <div className="text-xs text-[var(--muted)]">Exchange Hours</div>
          <div className="mt-1 text-base font-semibold">09:15–15:30 IST</div>
          <p className="mt-1 text-xs text-[var(--muted)]">Stored in UTC, displayed in IST.</p>
        </div>
      </div>
    </div>
  );
}
