"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SAMPLE_STOCKS, type Horizon } from "@/data/sampleStocks";
import { useDesk } from "@/lib/deskStore";
import { formatInr } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { DirectionChip } from "@/components/ui/DirectionChip";

export default function HomePage() {
  const router = useRouter();
  const { currentUser, searchHistory, recordSearch, toggleWishlist, isInWishlist } = useDesk();
  const [query, setQuery] = useState("");
  const [horizon, setHorizon] = useState<Horizon>("intraday");

  const filtered = SAMPLE_STOCKS.filter(
    (s) =>
      s.symbol.toLowerCase().includes(query.trim().toLowerCase()) ||
      s.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const match = filtered[0];
    if (!match) return;
    recordSearch(match.symbol, query.trim() || match.symbol, horizon);
    router.push(`/stocks/${match.symbol}?horizon=${horizon}`);
  };

  return (
    <div className="space-y-6">
      <section className="desk-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="warn">SAMPLE DATA</Badge>
          <Badge tone="accent">NSE Cash Equities</Badge>
          <Badge>AI Fallback (&#8377;0)</Badge>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Search an NSE stock for calm, deterministic research
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
          Every calculation, level, and risk check runs in code. AI commentary is optional and strictly fact-checked against stored evidence.
        </p>

        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol or name (e.g., RELIANCE, TCS, HDFCBANK)..."
            className="desk-input flex-1"
            aria-label="Search NSE stock"
          />
          <select
            value={horizon}
            onChange={(e) => setHorizon(e.target.value as Horizon)}
            className="desk-input sm:w-48"
            aria-label="Select research horizon"
          >
            <option value="intraday">Intraday (Same day)</option>
            <option value="short_term">Short term (2d–3m)</option>
            <option value="long_term">Long term (1+ yr)</option>
          </select>
          <button type="submit" className="desk-btn-primary">
            Open Report
          </button>
        </form>

        {!currentUser ? (
          <p className="mt-4 text-xs text-[var(--muted)]">
            <Link href="/login" className="font-medium text-[var(--accent)] underline">
              Log in with a unique Login ID
            </Link>{" "}
            to save your searched stocks and personal wishlist for daily studies.
          </p>
        ) : (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Signed in as <strong className="text-[var(--text)]">{currentUser.loginId}</strong>. Your searches and wishlist are saved automatically.
          </p>
        )}
      </section>

      {currentUser && searchHistory.length > 0 && (
        <section className="desk-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Your Recent Searches</h2>
            <Link href="/watchlist" className="text-xs font-medium text-[var(--accent)] hover:underline">
              View wishlist &amp; full history &rarr;
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {searchHistory.slice(0, 6).map((item) => (
              <Link
                key={`${item.symbol}-${item.horizon}`}
                href={`/stocks/${item.symbol}?horizon=${item.horizon}`}
                className="desk-btn px-3 py-1.5 text-xs"
              >
                {item.symbol} <span className="ml-1.5 text-[var(--muted)]">({item.horizon.replace("_", " ")})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Starter Universe Preview (5 Sample Stocks)</h2>
          <span className="text-xs text-[var(--muted)]">09:15–15:30 IST &middot; Synthetic prices</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stock) => {
            const saved = isInWishlist(stock.symbol);
            return (
              <div key={stock.symbol} className="desk-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-semibold">{stock.symbol}</div>
                      <div className="text-xs text-[var(--muted)]">{stock.name}</div>
                    </div>
                    <DirectionChip direction={stock.changePct >= 0 ? "bullish" : "bearish"} />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-xl font-semibold">{formatInr(stock.price)}</span>
                    <span
                      className={`text-xs font-medium ${
                        stock.changePct >= 0 ? "text-[var(--bull)]" : "text-[var(--bear)]"
                      }`}
                    >
                      {stock.changePct >= 0 ? "▲ +" : "▼ "}
                      {stock.changePct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{stock.sector} &middot; {stock.marketStatus}</div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    href={`/stocks/${stock.symbol}?horizon=${horizon}`}
                    onClick={() => recordSearch(stock.symbol, stock.symbol, horizon)}
                    className="desk-btn-primary flex-1 text-xs"
                  >
                    View Report
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        router.push("/login");
                        return;
                      }
                      toggleWishlist(stock.symbol);
                    }}
                    className="desk-btn px-3 text-xs"
                    aria-label={saved ? `Remove ${stock.symbol} from wishlist` : `Add ${stock.symbol} to wishlist`}
                  >
                    {saved ? "★ Saved" : "☆ Wishlist"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="desk-card p-6 text-center text-sm text-[var(--muted)]">
            No sample stocks match &ldquo;{query}&rdquo;. Full NSE search connects in Phase 3.
          </div>
        )}
      </section>
    </div>
  );
}
