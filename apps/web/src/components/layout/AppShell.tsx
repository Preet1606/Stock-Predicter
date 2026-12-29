"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDesk } from "@/lib/deskStore";
import { Badge } from "@/components/ui/Badge";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/watchlist", label: "Wishlist" },
  { href: "/alerts", label: "Alerts" },
  { href: "/history", label: "Signals" },
  { href: "/methodology", label: "Methodology" },
  { href: "/admin", label: "Admin" },
  { href: "/legal", label: "Legal" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme, currentUser } = useDesk();

  return (
    <div className="min-h-screen flex flex-col">
      <div className="border-b border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-1.5 text-center text-xs text-[var(--warn)]">
        <strong>PHASE 2 PREVIEW &middot; SAMPLE DATA ONLY</strong> — Not live NSE quotes or investment advice. Zero-cost fallback AI mode.
      </div>

      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-semibold tracking-tight sm:text-base">
              NSE Research Desk
            </Link>
            <Badge tone="warn">SAMPLE</Badge>
          </div>

          <nav className="flex flex-wrap items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="desk-btn px-2.5 py-1.5 text-xs"
              aria-label="Toggle light or dark theme"
            >
              {theme === "dark" ? "☀ Light" : "☾ Dark"}
            </button>

            {currentUser ? (
              <Link href="/account" className="desk-btn px-3 py-1.5 text-xs">
                ID: {currentUser.loginId}
              </Link>
            ) : (
              <Link href="/login" className="desk-btn-primary px-3 py-1.5 text-xs">
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-center text-xs text-[var(--muted)]">
        NSE AI Stock Research Desk &middot; Education &amp; research tooling only &middot; Never promises profit or accuracy &middot;{" "}
        <Link href="/legal" className="underline hover:text-[var(--text)]">
          Disclaimers &amp; Legal
        </Link>
      </footer>
    </div>
  );
}
