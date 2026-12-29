"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDesk } from "@/lib/deskStore";
import { Badge } from "@/components/ui/Badge";

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, registerAccount, loginAccount, logout } = useDesk();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginId, setLoginId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result =
      mode === "signup"
        ? registerAccount(loginId, displayName, password)
        : loginAccount(loginId, password);
    if (!result.ok) {
      setError(result.error ?? "Unable to sign in.");
      return;
    }
    router.push("/watchlist");
  };

  if (currentUser) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <div className="desk-card p-6 text-center">
          <Badge tone="bull">Signed in</Badge>
          <h1 className="mt-3 text-xl font-semibold">Welcome, {currentUser.displayName}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Unique Login ID: {currentUser.loginId}</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link href="/watchlist" className="desk-btn-primary">
              Go to My Wishlist &amp; History
            </Link>
            <button type="button" onClick={logout} className="desk-btn">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="desk-card p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">
            {mode === "login" ? "Sign in" : "Create account"}
          </h1>
          <Badge tone="warn">LOCAL PREVIEW</Badge>
        </div>
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          Set your own <strong>unique Login ID</strong> and password. This saves your searched stocks and personal wishlist for daily studies and analysis.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-1.5 text-xs font-medium transition ${
              mode === "login" ? "bg-[var(--surface)] text-[var(--text)] shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`rounded-lg py-1.5 text-xs font-medium transition ${
              mode === "signup" ? "bg-[var(--surface)] text-[var(--text)] shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="loginId" className="mb-1 block text-xs font-medium">
              Unique Login ID
            </label>
            <input
              id="loginId"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="e.g., preet.research"
              autoComplete="username"
              required
              className="desk-input"
            />
          </div>

          {mode === "signup" && (
            <div>
              <label htmlFor="displayName" className="mb-1 block text-xs font-medium">
                Display Name (optional)
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Preet"
                className="desk-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              className="desk-input"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-300 bg-[var(--bear-bg)] px-3 py-2 text-xs text-[var(--bear)] dark:border-rose-800">
              {error}
            </div>
          )}

          <button type="submit" className="desk-btn-primary w-full">
            {mode === "login" ? "Sign In with Login ID" : "Create Unique Account"}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 p-3 text-[11px] leading-5 text-[var(--muted)]">
          <strong>Security note:</strong> Phase 2 stores this preview in your browser only. In Phase 3, authentication moves to the FastAPI backend with <strong>Argon2id</strong> password hashing, HTTP-only session cookies, and database persistence. Do not reuse a real banking password here.
        </div>
      </div>
    </div>
  );
}
