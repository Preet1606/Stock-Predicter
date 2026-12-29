type BadgeTone = "neutral" | "warn" | "bull" | "bear" | "accent";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]",
  warn: "border-[var(--warn-border)] bg-[var(--warn-bg)] text-[var(--warn)]",
  bull: "border-emerald-300 dark:border-emerald-800 bg-[var(--bull-bg)] text-[var(--bull)]",
  bear: "border-rose-300 dark:border-rose-800 bg-[var(--bear-bg)] text-[var(--bear)]",
  accent: "border-teal-300 dark:border-teal-800 bg-[var(--accent-soft)] text-[var(--accent)]",
};

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
