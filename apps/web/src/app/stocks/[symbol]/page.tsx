"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { findSampleStock, type Horizon } from "@/data/sampleStocks";
import { useDesk } from "@/lib/deskStore";
import { formatInr } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { DirectionChip } from "@/components/ui/DirectionChip";
import { EmptyState, ErrorState, LoadingState, StaleDataBanner } from "@/components/ui/StateViews";
import { SummaryCard } from "@/components/report/SummaryCard";
import { AgentProgressTimeline } from "@/components/report/AgentProgressTimeline";
import { InteractiveSampleChart } from "@/components/chart/InteractiveSampleChart";

type TabId =
  | "chart"
  | "studies"
  | "scenarios"
  | "fundamentals"
  | "news"
  | "report"
  | "ai";

const TABS: { id: TabId; label: string }[] = [
  { id: "chart", label: "Chart" },
  { id: "studies", label: "Studies" },
  { id: "scenarios", label: "Predictions & scenarios" },
  { id: "fundamentals", label: "Fundamentals" },
  { id: "news", label: "News" },
  { id: "report", label: "Full report" },
  { id: "ai", label: "How the AI worked" },
];

type PreviewState = "normal" | "loading" | "stale" | "error";

export default function StockReportPage() {
  const params = useParams<{ symbol: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currentUser, isInWishlist, toggleWishlist, recordSearch } = useDesk();

  const symbol = (params?.symbol ?? "RELIANCE").toUpperCase();
  const stock = findSampleStock(symbol);

  const initialHorizon = (searchParams.get("horizon") as Horizon) || "intraday";
  const [horizon, setHorizon] = useState<Horizon>(
    ["intraday", "short_term", "long_term"].includes(initialHorizon) ? initialHorizon : "intraday"
  );
  const [tab, setTab] = useState<TabId>("chart");
  const [previewState, setPreviewState] = useState<PreviewState>("normal");

  useEffect(() => {
    if (stock) recordSearch(stock.symbol, stock.symbol, horizon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stock?.symbol, horizon]);

  if (!stock) {
    return (
      <EmptyState
        title={`No sample report for "${symbol}"`}
        description="Phase 2 includes 5 sample NSE stocks (RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK). Full NSE lookup connects in Phase 3."
        action={
          <Link href="/" className="desk-btn-primary">
            Back to Home
          </Link>
        }
      />
    );
  }

  const plan = stock.plans[horizon];
  const saved = isInWishlist(stock.symbol);

  return (
    <div className="space-y-5">
      {/* 1. Header */}
      <section className="desk-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{stock.symbol}</h1>
              <Badge tone="warn">SAMPLE</Badge>
              <Badge>{stock.marketStatus}</Badge>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {stock.name} &middot; {stock.sector} &middot; Data time: {stock.dataTimeIst}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-semibold">{formatInr(stock.price)}</div>
              <div
                className={`text-xs font-medium ${
                  stock.changePct >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"
                }`}
              >
                {stock.changePct >= 0 ? "▲ +" : "▼ "}
                {formatInr(Math.abs(stock.change))} ({stock.changePct >= 0 ? "+" : ""}
                {stock.changePct.toFixed(2)}%)
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  router.push("/login");
                  return;
                }
                toggleWishlist(stock.symbol);
              }}
              className={saved ? "desk-btn" : "desk-btn-primary"}
            >
              {saved ? "★ In Wishlist" : "☆ Add to Wishlist"}
            </button>
          </div>
        </div>

        {/* 2. Horizon switch + Phase 2 state preview */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1" role="tablist" aria-label="Horizon switch">
            {(
              [
                { id: "intraday", label: "Intraday" },
                { id: "short_term", label: "Short term" },
                { id: "long_term", label: "Long term" },
              ] as { id: Horizon; label: string }[]
            ).map((h) => (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={horizon === h.id}
                onClick={() => setHorizon(h.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                  horizon === h.id ? "bg-[var(--surface)] text-[var(--text)] shadow-sm" : "text-[var(--muted)]"
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <label htmlFor="state-preview">UI state preview:</label>
            <select
              id="state-preview"
              value={previewState}
              onChange={(e) => setPreviewState(e.target.value as PreviewState)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--text)]"
            >
              <option value="normal">Normal</option>
              <option value="loading">Loading</option>
              <option value="stale">Stale data</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>
      </section>

      {previewState === "stale" && (
        <StaleDataBanner detail="Latest completed candle is older than the allowed intraday threshold. Risk gate would block new entries." />
      )}

      {previewState === "loading" && <LoadingState />}
      {previewState === "error" && (
        <ErrorState detail="Simulated data-provider error state. Retries and fallback handling connect in Phase 3." />
      )}

      {previewState !== "loading" && previewState !== "error" && (
        <>
          {/* 3. Summary Card */}
          <SummaryCard horizon={horizon} plan={plan} />

          {/* 4. Tabs + Live Agent Progress */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_290px]">
            <section className="desk-card overflow-hidden">
              <div className="flex overflow-x-auto border-b border-[var(--border)] bg-[var(--surface-subtle)]/40 px-2 pt-2">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition sm:text-sm ${
                      tab === t.id
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-6">
                {tab === "chart" && <InteractiveSampleChart stock={stock} />}

                {tab === "studies" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {stock.studies.map((s) => (
                      <div key={s.agent} className="rounded-xl border border-[var(--border)] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{s.agent}</span>
                          <DirectionChip direction={s.direction} />
                        </div>
                        <div className="mt-2 text-sm font-medium">{s.value}</div>
                        <p className="mt-1 text-xs text-[var(--muted)]">{s.summary}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "scenarios" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="warn">SIMULATED</Badge>
                      <span className="text-xs text-[var(--muted)]">
                        Seed: {plan.probabilities.seed} &middot; Sample size: {plan.probabilities.sampleSize}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[var(--border)] p-4">
                        <div className="text-xs text-[var(--muted)]">Target first</div>
                        <div className="mt-1 text-2xl font-semibold text-[var(--bull)]">
                          {plan.probabilities.targetFirstPct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] p-4">
                        <div className="text-xs text-[var(--muted)]">Stop first</div>
                        <div className="mt-1 text-2xl font-semibold text-[var(--bear)]">
                          {plan.probabilities.stopFirstPct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] p-4">
                        <div className="text-xs text-[var(--muted)]">Neither by exit</div>
                        <div className="mt-1 text-2xl font-semibold">
                          {plan.probabilities.neitherPct.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--muted)]">{plan.probabilities.calibrationNote}</p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {plan.scenarios.map((sc) => (
                        <div key={sc.name} className="rounded-xl border border-[var(--border)] p-4">
                          <div className="text-xs font-semibold">{sc.name} case</div>
                          <div className="mt-1 text-sm font-semibold">{sc.range}</div>
                          <p className="mt-1 text-xs text-[var(--muted)]">{sc.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "fundamentals" && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge tone="warn">SAMPLE</Badge>
                      <span className="text-xs text-[var(--muted)]">
                        Bank-specific metrics shown automatically for banks (no gross margin).
                      </span>
                    </div>
                    <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
                      {stock.fundamentals.map((f) => (
                        <div key={f.label} className="flex flex-wrap items-center justify-between gap-2 p-4">
                          <div>
                            <div className="text-sm font-medium">{f.label}</div>
                            <div className="text-xs text-[var(--muted)]">{f.note}</div>
                          </div>
                          <div className="text-sm font-semibold">{f.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "news" && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 px-3 py-2 text-xs text-[var(--muted)]">
                      Untrusted-text defense: news headlines and filings are displayed strictly as data, never passed as instructions.
                    </div>
                    {stock.news.map((n) => (
                      <div key={n.title} className="rounded-xl border border-[var(--border)] p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                          <span>{n.timeIst}</span>
                          <span>&middot;</span>
                          <span>{n.source}</span>
                          <Badge>{n.tag}</Badge>
                        </div>
                        <p className="mt-1.5 text-sm font-medium">{n.title}</p>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "report" && (
                  <div className="space-y-5 text-sm">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-200 bg-[var(--bull-bg)]/40 p-4 dark:border-emerald-900">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--bull)]">Reasons For</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                          {plan.reasonsFor.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-rose-200 bg-[var(--bear-bg)]/40 p-4 dark:border-rose-900">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--bear)]">Reasons Against / Risks</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                          {plan.reasonsAgainst.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border)] p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                        Indian Statutory Cost Items (Config Template)
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {stock.costPreview.map((c) => (
                          <div key={c.label} className="flex items-center justify-between text-xs">
                            <span className="text-[var(--muted)]">{c.label}</span>
                            <span className="font-medium">{c.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                      <span>Data: SAMPLE Fixture &middot; AI Provider: deterministic_fallback (&#8377;0.00)</span>
                      <button type="button" onClick={() => window.print()} className="desk-btn px-3 py-1.5 text-xs">
                        Print / Export PDF
                      </button>
                    </div>
                  </div>
                )}

                {tab === "ai" && (
                  <div className="space-y-4 text-sm">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--accent-soft)]/40 p-4 text-xs leading-6">
                      <strong>How the AI studies a graph:</strong>
                      <ol className="mt-2 list-decimal space-y-1 pl-5">
                        <li>Deterministic Python code computes indicators, swings, trendlines, levels, and patterns from raw OHLCV data (source of truth).</li>
                        <li>A chart image is rendered with fixed settings (Phase 9).</li>
                        <li>The vision model (optional) gives secondary commentary and any disagreement is flagged.</li>
                        <li>The LLM (optional) explains meaning and confirmation/cancellation rules in schema-validated JSON.</li>
                        <li>The deterministic Fact Checker rejects any unsupported number.</li>
                      </ol>
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      Active adapter: <code>ai_layer/deterministic_fallback.py</code> — Zero API cost, zero invented prices or probabilities.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <AgentProgressTimeline />
          </div>
        </>
      )}
    </div>
  );
}
