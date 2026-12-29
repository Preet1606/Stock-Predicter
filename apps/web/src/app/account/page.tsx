"use client";

import Link from "next/link";
import { useDesk } from "@/lib/deskStore";
import { EmptyState } from "@/components/ui/StateViews";
import { Badge } from "@/components/ui/Badge";

export default function AccountPage() {
  const { currentUser, wishlist, searchHistory, logout, clearUserHistory } = useDesk();

  if (!currentUser) {
    return (
      <EmptyState
        title="Not signed in"
        description="Log in with your unique Login ID and password to manage your profile, saved searches, and wishlist."
        action={
          <Link href="/login" className="desk-btn-primary">
            Sign In / Create Account
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="desk-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Account</h1>
          <Badge tone="warn">LOCAL PREVIEW</Badge>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] p-4">
            <dt className="text-xs text-[var(--muted)]">Unique Login ID</dt>
            <dd className="mt-1 text-sm font-semibold">{currentUser.loginId}</dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <dt className="text-xs text-[var(--muted)]">Display Name</dt>
            <dd className="mt-1 text-sm font-semibold">{currentUser.displayName}</dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <dt className="text-xs text-[var(--muted)]">Saved Wishlist Stocks</dt>
            <dd className="mt-1 text-sm font-semibold">{wishlist.length}</dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] p-4">
            <dt className="text-xs text-[var(--muted)]">Saved Search Entries</dt>
            <dd className="mt-1 text-sm font-semibold">{searchHistory.length}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/watchlist" className="desk-btn-primary">
            Open Wishlist &amp; History
          </Link>
          <button type="button" onClick={clearUserHistory} className="desk-btn">
            Clear Search History
          </button>
          <button type="button" onClick={logout} className="desk-btn text-[var(--bear)]">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
