export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
          Phase 1 Foundation &middot; SAMPLE DATA MODE
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          NSE AI Stock Research Desk
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Local no-Docker foundation is ready. Phase 2 will add the calm research
          desk design system, Login ID &amp; password page, saved search history,
          personal wishlist, and clickable stock report screens.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border)] p-4">
            <div className="text-xs text-[var(--muted)]">Market Hours</div>
            <div className="mt-1 text-sm font-medium">09:15 &ndash; 15:30 IST</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <div className="text-xs text-[var(--muted)]">Data Provider</div>
            <div className="mt-1 text-sm font-medium">Recorded Fixtures (Sample)</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <div className="text-xs text-[var(--muted)]">AI Provider</div>
            <div className="mt-1 text-sm font-medium">Deterministic Fallback (&#8377;0)</div>
          </div>
        </div>
      </div>
    </main>
  );
}
