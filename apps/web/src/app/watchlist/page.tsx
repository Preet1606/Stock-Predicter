"use client";

import Link from "next/link";
import { useDesk } from "@/lib/deskStore";
import { findSampleStock } from "@/data/sampleStocks";
import { formatInr } from "@/lib/format";
import { EmptyState } from "@/components/ui/StateViews";
import { Badge } from "@/components/ui/Badge";

export default function WatchlistPage() {
  const { currentUser, wishlist, searchHistory, toggleWishlist, updateWishlistNote, clearUserHistory } = useDesk();

  if (!currentUser) {
    return (
      <EmptyState
        title="Sign in to view your personal wishlist & search history"
        description="Your unique Login ID saves the stocks you add for daily studies and keeps track of every stock you search."
        action={
          <Link href="/login" className="desk-btn-primary">
            Go to Login / Sign Up
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Personal Wishlist &amp; Daily Study History</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Saved under Login ID <strong className="text-[var(--text)]">{currentUser.loginId}</strong>
          </p>
        </div>
        <Badge tone="warn">LOCAL PREVIEW</Badge>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Saved Wishlist ({wishlist.length})</h2>
        {wishlist.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Open any stock from the Home page and click Wishlist to track it for daily studies."
            action={
              <Link href="/" className="desk-btn-primary">
                Browse Stocks
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {wishlist.map((item) => {
              const stock = findSampleStock(item.symbol);
              return (
                <div key={item.symbol} className="desk-card space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link href={`/stocks/${item.symbol}`} className="text-base font-semibold hover:text-[var(--accent)]">
                        {item.symbol}
                      </Link>
                      <div className="text-xs text-[var(--muted)]">{stock?.name ?? "Saved stock"}</div>
                    </div>
                    {stock && <div className="text-sm font-semibold">{formatInr(stock.price)}</div>}
                  </div>

                  <div>
                    <label htmlFor={`note-${item.symbol}`} className="mb-1 block text-xs text-[var(--muted)]">
                      Daily study note
                    </label>
                    <input
                      id={`note-${item.symbol}`}
                      type="text"
                      value={item.note}
                      onChange={(e) => updateWishlistNote(item.symbol, e.target.value)}
                      placeholder="Write what level or event you are watching..."
                      className="desk-input text-xs"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Link href={`/stocks/${item.symbol}`} className="text-xs font-medium text-[var(--accent)] hover:underline">
                      Open report &rarr;
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.symbol)}
                      className="text-xs text-[var(--bear)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Saved Search History ({searchHistory.length})</h2>
          {searchHistory.length > 0 && (
            <button type="button" onClick={clearUserHistory} className="text-xs text-[var(--muted)] hover:text-[var(--text)]">
              Clear history
            </button>
          )}
        </div>

        {searchHistory.length === 0 ? (
          <div className="desk-card p-6 text-sm text-[var(--muted)]">
            No searches recorded yet. Search or open a stock from Home and it will appear here.
          </div>
        ) : (
          <div className="desk-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-xs text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Symbol</th>
                  <th className="px-4 py-2.5 font-medium">Horizon</th>
                  <th className="px-4 py-2.5 font-medium">Saved Time</th>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {searchHistory.map((h) => (
                  <tr key={`${h.symbol}-${h.horizon}-${h.atIso}`}>
                    <td className="px-4 py-2.5 font-medium">{h.symbol}</td>
                    <td className="px-4 py-2.5 text-xs text-[var(--muted)]">{h.horizon.replace("_", " ")}</td>
                    <td className="px-4 py-2.5 text-xs text-[var(--muted)]">
                      {new Date(h.atIso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
                    </td>
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/stocks/${h.symbol}?horizon=${h.horizon}`}
                        className="text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        Re-open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
