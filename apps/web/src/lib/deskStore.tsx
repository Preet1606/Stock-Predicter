"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Horizon } from "@/data/sampleStocks";

export interface SearchEntry {
  symbol: string;
  query: string;
  horizon: Horizon;
  atIso: string;
}

export interface WishlistItem {
  symbol: string;
  note: string;
  addedAtIso: string;
}

interface StoredAccount {
  loginId: string;
  displayName: string;
  /** Phase 2 local-preview ONLY. Phase 3 replaces this with Argon2id server-side auth. */
  previewPasswordTag: string;
  searchHistory: SearchEntry[];
  wishlist: WishlistItem[];
}

interface DeskContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  currentUser: { loginId: string; displayName: string } | null;
  searchHistory: SearchEntry[];
  wishlist: WishlistItem[];
  registerAccount: (loginId: string, displayName: string, password: string) => { ok: boolean; error?: string };
  loginAccount: (loginId: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  recordSearch: (symbol: string, query: string, horizon: Horizon) => void;
  toggleWishlist: (symbol: string, note?: string) => void;
  updateWishlistNote: (symbol: string, note: string) => void;
  isInWishlist: (symbol: string) => boolean;
  clearUserHistory: () => void;
}

const STORAGE_KEY = "nse_research_desk_phase2_preview_v1";
const DeskContext = createContext<DeskContextValue | null>(null);

interface PersistedState {
  theme: "light" | "dark";
  activeLoginId: string | null;
  accounts: Record<string, StoredAccount>;
}

const DEFAULT_STATE: PersistedState = {
  theme: "light",
  activeLoginId: null,
  accounts: {},
};

function normalizeLoginId(id: string): string {
  return id.trim().toLowerCase();
}

export function DeskProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        setState({
          theme: parsed.theme === "dark" ? "dark" : "light",
          activeLoginId: parsed.activeLoginId ?? null,
          accounts: parsed.accounts ?? {},
        });
      }
    } catch {
      // Ignore corrupt local preview storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const activeAccount = state.activeLoginId ? state.accounts[state.activeLoginId] ?? null : null;

  const toggleTheme = () =>
    setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }));

  const registerAccount = (loginIdRaw: string, displayNameRaw: string, password: string) => {
    const loginId = normalizeLoginId(loginIdRaw);
    if (!/^[a-z0-9._-]{3,32}$/.test(loginId)) {
      return { ok: false, error: "Login ID must be 3–32 characters (letters, numbers, ., _, -)." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (state.accounts[loginId]) {
      return { ok: false, error: "That Login ID is already taken. Please choose a unique one." };
    }
    const account: StoredAccount = {
      loginId,
      displayName: displayNameRaw.trim() || loginId,
      previewPasswordTag: btoa(unescape(encodeURIComponent(password))),
      searchHistory: [],
      wishlist: [],
    };
    setState((prev) => ({
      ...prev,
      activeLoginId: loginId,
      accounts: { ...prev.accounts, [loginId]: account },
    }));
    return { ok: true };
  };

  const loginAccount = (loginIdRaw: string, password: string) => {
    const loginId = normalizeLoginId(loginIdRaw);
    const existing = state.accounts[loginId];
    if (!existing) {
      return { ok: false, error: "No account found for that Login ID. Create one first." };
    }
    const tag = btoa(unescape(encodeURIComponent(password)));
    if (existing.previewPasswordTag !== tag) {
      return { ok: false, error: "Incorrect password for this Login ID." };
    }
    setState((prev) => ({ ...prev, activeLoginId: loginId }));
    return { ok: true };
  };

  const logout = () => setState((prev) => ({ ...prev, activeLoginId: null }));

  const recordSearch = (symbol: string, query: string, horizon: Horizon) => {
    if (!state.activeLoginId) return;
    const key = state.activeLoginId;
    setState((prev) => {
      const acc = prev.accounts[key];
      if (!acc) return prev;
      const entry: SearchEntry = {
        symbol: symbol.toUpperCase(),
        query,
        horizon,
        atIso: new Date().toISOString(),
      };
      const filtered = acc.searchHistory.filter(
        (item) => !(item.symbol === entry.symbol && item.horizon === entry.horizon)
      );
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [key]: { ...acc, searchHistory: [entry, ...filtered].slice(0, 25) },
        },
      };
    });
  };

  const toggleWishlist = (symbol: string, note = "") => {
    if (!state.activeLoginId) return;
    const key = state.activeLoginId;
    const sym = symbol.toUpperCase();
    setState((prev) => {
      const acc = prev.accounts[key];
      if (!acc) return prev;
      const exists = acc.wishlist.some((w) => w.symbol === sym);
      const nextWishlist = exists
        ? acc.wishlist.filter((w) => w.symbol !== sym)
        : [{ symbol: sym, note, addedAtIso: new Date().toISOString() }, ...acc.wishlist];
      return {
        ...prev,
        accounts: { ...prev.accounts, [key]: { ...acc, wishlist: nextWishlist } },
      };
    });
  };

  const updateWishlistNote = (symbol: string, note: string) => {
    if (!state.activeLoginId) return;
    const key = state.activeLoginId;
    const sym = symbol.toUpperCase();
    setState((prev) => {
      const acc = prev.accounts[key];
      if (!acc) return prev;
      return {
        ...prev,
        accounts: {
          ...prev.accounts,
          [key]: {
            ...acc,
            wishlist: acc.wishlist.map((w) => (w.symbol === sym ? { ...w, note } : w)),
          },
        },
      };
    });
  };

  const isInWishlist = (symbol: string) =>
    Boolean(activeAccount?.wishlist.some((w) => w.symbol === symbol.toUpperCase()));

  const clearUserHistory = () => {
    if (!state.activeLoginId) return;
    const key = state.activeLoginId;
    setState((prev) => {
      const acc = prev.accounts[key];
      if (!acc) return prev;
      return { ...prev, accounts: { ...prev.accounts, [key]: { ...acc, searchHistory: [] } } };
    });
  };

  return (
    <DeskContext.Provider
      value={{
        theme: state.theme,
        toggleTheme,
        currentUser: activeAccount
          ? { loginId: activeAccount.loginId, displayName: activeAccount.displayName }
          : null,
        searchHistory: activeAccount?.searchHistory ?? [],
        wishlist: activeAccount?.wishlist ?? [],
        registerAccount,
        loginAccount,
        logout,
        recordSearch,
        toggleWishlist,
        updateWishlistNote,
        isInWishlist,
        clearUserHistory,
      }}
    >
      {children}
    </DeskContext.Provider>
  );
}

export function useDesk() {
  const ctx = useContext(DeskContext);
  if (!ctx) throw new Error("useDesk must be used inside DeskProvider");
  return ctx;
}
