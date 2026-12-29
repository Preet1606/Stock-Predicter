import type { Direction } from "@/data/sampleStocks";

const META: Record<Direction, { icon: string; label: string; cls: string }> = {
  bullish: {
    icon: "▲",
    label: "Bullish",
    cls: "bg-[var(--bull-bg)] text-[var(--bull)] border-emerald-300 dark:border-emerald-800",
  },
  bearish: {
    icon: "▼",
    label: "Bearish",
    cls: "bg-[var(--bear-bg)] text-[var(--bear)] border-rose-300 dark:border-rose-800",
  },
  neutral: {
    icon: "●",
    label: "Neutral",
    cls: "bg-[var(--surface-subtle)] text-[var(--muted)] border-[var(--border)]",
  },
  unavailable: {
    icon: "○",
    label: "Unavailable",
    cls: "bg-[var(--surface-subtle)] text-[var(--muted)] border-[var(--border)]",
  },
};

export function DirectionChip({ direction }: { direction: Direction }) {
  const m = META[direction];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${m.cls}`}
    >
      <span aria-hidden="true">{m.icon}</span>
      <span>{m.label}</span>
    </span>
  );
}
