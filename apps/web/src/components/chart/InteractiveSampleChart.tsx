"use client";

import { useEffect, useMemo, useState } from "react";
import type { SampleStock } from "@/data/sampleStocks";
import { Badge } from "@/components/ui/Badge";

interface OverlayConfig {
  id: "sr" | "ma20" | "trendline" | "or" | "levels";
  label: string;
  explanation: string;
}

const OVERLAYS: OverlayConfig[] = [
  { id: "sr", label: "Support / Resistance", explanation: "Horizontal sample swing boundaries derived from candle highs and lows." },
  { id: "ma20", label: "Moving Average (MA)", explanation: "Rolling mean of completed closes showing short-term drift." },
  { id: "trendline", label: "Trendline", explanation: "Line connecting earlier low to latest completed close (sample illustration)." },
  { id: "or", label: "Opening Range", explanation: "First 15-minute range (09:15–09:30 IST) used for intraday breakout rules." },
  { id: "levels", label: "Trade Plan Levels", explanation: "Entry, Stop Loss, and Target lines from the computed plan." },
];

export function InteractiveSampleChart({ stock }: { stock: SampleStock }) {
  const [active, setActive] = useState<Record<OverlayConfig["id"], boolean>>({
    sr: true,
    ma20: true,
    trendline: false,
    or: true,
    levels: true,
  });
  const [replayIndex, setReplayIndex] = useState(stock.candles.length);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setReplayIndex(stock.candles.length);
    setPlaying(false);
  }, [stock.symbol, stock.candles.length]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= stock.candles.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 350);
    return () => window.clearInterval(id);
  }, [playing, stock.candles.length]);

  const visibleCandles = useMemo(
    () => stock.candles.slice(0, Math.max(2, replayIndex)),
    [stock.candles, replayIndex]
  );

  const width = 820;
  const height = 310;
  const padX = 48;
  const padY = 22;

  const prices = [
    ...visibleCandles.flatMap((c) => [c.high, c.low]),
    stock.levels.support,
    stock.levels.resistance,
    stock.levels.stop,
    stock.levels.target,
  ];
  const minP = Math.min(...prices) - 2;
  const maxP = Math.max(...prices) + 2;
  const scaleY = (p: number) =>
    padY + ((maxP - p) / Math.max(1, maxP - minP)) * (height - padY * 2);
  const stepX = (width - padX * 2) / Math.max(1, stock.candles.length);

  const maPath = useMemo(() => {
    return visibleCandles
      .map((c, idx) => {
        const start = Math.max(0, idx - 4);
        const slice = visibleCandles.slice(start, idx + 1);
        const avg = slice.reduce((acc, b) => acc + b.close, 0) / slice.length;
        const x = padX + idx * stepX + stepX / 2;
        const y = scaleY(avg);
        return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  }, [visibleCandles, minP, maxP, stepX]);

  const lastCandle = visibleCandles[visibleCandles.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Interactive Candle Chart</h3>
          <Badge tone="warn">SAMPLE OHLCV</Badge>
          <span className="text-xs text-[var(--muted)]">
            Showing {visibleCandles.length} of {stock.candles.length} completed candles ({lastCandle.label} IST)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="desk-btn px-2.5 py-1 text-xs"
            onClick={() => {
              if (replayIndex >= stock.candles.length) setReplayIndex(3);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "Pause replay" : "▶ Replay candles"}
          </button>
          <button
            type="button"
            className="desk-btn px-2.5 py-1 text-xs"
            onClick={() => setReplayIndex((i) => Math.max(2, i - 1))}
          >
            Step &minus;
          </button>
          <button
            type="button"
            className="desk-btn px-2.5 py-1 text-xs"
            onClick={() => setReplayIndex((i) => Math.min(stock.candles.length, i + 1))}
          >
            Step +
          </button>
          <button
            type="button"
            className="desk-btn px-2.5 py-1 text-xs"
            onClick={() => {
              setPlaying(false);
              setReplayIndex(stock.candles.length);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[290px] w-full min-w-[600px]" role="img" aria-label={`Sample candlestick chart for ${stock.symbol}`}>
          {/* Horizontal grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const p = maxP - t * (maxP - minP);
            const y = scaleY(p);
            return (
              <g key={t}>
                <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="var(--border)" strokeDasharray="3 4" />
                <text x={width - padX + 4} y={y + 4} fontSize="10" fill="var(--muted)">
                  {p.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Opening Range band */}
          {active.or && (
            <rect
              x={padX}
              y={scaleY(stock.levels.orHigh)}
              width={width - padX * 2}
              height={Math.max(2, scaleY(stock.levels.orLow) - scaleY(stock.levels.orHigh))}
              fill="var(--accent)"
              fillOpacity="0.08"
            />
          )}

          {/* Support / Resistance */}
          {active.sr && (
            <>
              <line x1={padX} x2={width - padX} y1={scaleY(stock.levels.support)} y2={scaleY(stock.levels.support)} stroke="#64748b" strokeDasharray="6 4" strokeWidth="1.2" />
              <text x={padX + 4} y={scaleY(stock.levels.support) - 4} fontSize="10" fill="var(--muted)">S: ₹{stock.levels.support.toFixed(2)}</text>
              <line x1={padX} x2={width - padX} y1={scaleY(stock.levels.resistance)} y2={scaleY(stock.levels.resistance)} stroke="#64748b" strokeDasharray="6 4" strokeWidth="1.2" />
              <text x={padX + 4} y={scaleY(stock.levels.resistance) - 4} fontSize="10" fill="var(--muted)">R: ₹{stock.levels.resistance.toFixed(2)}</text>
            </>
          )}

          {/* Trade plan levels */}
          {active.levels && (
            <>
              <line x1={padX} x2={width - padX} y1={scaleY(stock.levels.entry)} y2={scaleY(stock.levels.entry)} stroke="#0f766e" strokeWidth="1.2" strokeDasharray="3 3" />
              <line x1={padX} x2={width - padX} y1={scaleY(stock.levels.stop)} y2={scaleY(stock.levels.stop)} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1={padX} x2={width - padX} y1={scaleY(stock.levels.target)} y2={scaleY(stock.levels.target)} stroke="#059669" strokeWidth="1.2" strokeDasharray="4 3" />
            </>
          )}

          {/* Candles */}
          {visibleCandles.map((c, idx) => {
            const up = c.close >= c.open;
            const color = up ? "#059669" : "#dc2626";
            const cx = padX + idx * stepX + stepX / 2;
            const bodyTop = scaleY(Math.max(c.open, c.close));
            const bodyBot = scaleY(Math.min(c.open, c.close));
            const bodyW = Math.max(5, stepX * 0.52);
            return (
              <g key={c.label}>
                <line x1={cx} x2={cx} y1={scaleY(c.high)} y2={scaleY(c.low)} stroke={color} strokeWidth="1.4" />
                <rect
                  x={cx - bodyW / 2}
                  y={bodyTop}
                  width={bodyW}
                  height={Math.max(2, bodyBot - bodyTop)}
                  fill={color}
                  rx="1"
                />
              </g>
            );
          })}

          {/* MA line */}
          {active.ma20 && <path d={maPath} fill="none" stroke="#2563eb" strokeWidth="1.8" />}

          {/* Trendline */}
          {active.trendline && (
            <line
              x1={padX + stepX / 2}
              y1={scaleY(visibleCandles[0].low)}
              x2={padX + (visibleCandles.length - 1) * stepX + stepX / 2}
              y2={scaleY(lastCandle.close)}
              stroke="#d97706"
              strokeWidth="1.6"
            />
          )}
        </svg>
      </div>

      {/* Overlay toggles + plain-English explanation */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {OVERLAYS.map((ov) => (
          <label
            key={ov.id}
            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
              active[ov.id]
                ? "border-[var(--accent)] bg-[var(--accent-soft)]/50"
                : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <input
              type="checkbox"
              checked={active[ov.id]}
              onChange={() => setActive((prev) => ({ ...prev, [ov.id]: !prev[ov.id] }))}
              className="mt-0.5 accent-[var(--accent)]"
            />
            <span>
              <span className="block font-semibold text-[var(--text)]">{ov.label}</span>
              <span className="mt-0.5 block text-[var(--muted)]">{ov.explanation}</span>
            </span>
          </label>
        ))}
      </div>

      <p className="text-xs text-[var(--muted)]">
        Phase 4 replaces this SVG preview with <strong>TradingView Lightweight Charts</strong> and <strong>ECharts</strong> connected to real completed OHLCV candles from <code>DataProvider</code>.
      </p>
    </div>
  );
}
