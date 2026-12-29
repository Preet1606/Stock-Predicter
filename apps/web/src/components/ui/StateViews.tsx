export function LoadingState({ label = "Running deterministic checks..." }: { label?: string }) {
  return (
    <div className="desk-card p-8" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
        <span className="h-3 w-3 animate-pulse rounded-full bg-[var(--accent)]" />
        <span>{label}</span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="h-16 animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        <div className="h-16 animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        <div className="h-16 animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="desk-card p-10 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function StaleDataBanner({ detail }: { detail: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-3 text-sm text-[var(--warn)]"
    >
      <span className="font-semibold">STALE DATA:</span> {detail}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  detail,
}: {
  title?: string;
  detail: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-300 bg-[var(--bear-bg)] p-6 text-sm text-[var(--bear)] dark:border-rose-800"
    >
      <div className="font-semibold">▲ Warning &middot; {title}</div>
      <p className="mt-1 opacity-90">{detail}</p>
    </div>
  );
}
