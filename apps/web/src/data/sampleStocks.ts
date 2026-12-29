export type Horizon = "intraday" | "short_term" | "long_term";
export type Direction = "bullish" | "bearish" | "neutral" | "unavailable";
export type PlanStatus = "No trade" | "Waiting" | "Triggered" | "Invalidated" | "Closed";

export interface SampleCandle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface HorizonPlan {
  status: PlanStatus;
  verdictLabel: string;
  entryZone: string;
  stopLoss: string;
  targets: string[];
  exitRule: string;
  rewardRisk: string;
  evidenceStrength: "Strong" | "Moderate" | "Weak" | "Insufficient evidence";
  invalidation: string;
  probabilities: {
    targetFirstPct: number;
    stopFirstPct: number;
    neitherPct: number;
    sampleSize: number;
    seed: number;
    calibrationNote: string;
  };
  scenarios: {
    name: "Bullish" | "Sideways" | "Bearish";
    range: string;
    note: string;
  }[];
  reasonsFor: string[];
  reasonsAgainst: string[];
}

export interface StudyFinding {
  agent: string;
  direction: Direction;
  summary: string;
  value: string;
}

export interface SampleStock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePct: number;
  dataTimeIst: string;
  marketStatus: "Closed (Sample)" | "Open (Sample)";
  candles: SampleCandle[];
  levels: {
    support: number;
    resistance: number;
    orHigh: number;
    orLow: number;
    entry: number;
    stop: number;
    target: number;
  };
  plans: Record<Horizon, HorizonPlan>;
  studies: StudyFinding[];
  fundamentals: {
    label: string;
    value: string;
    note: string;
  }[];
  news: {
    timeIst: string;
    title: string;
    source: string;
    tag: string;
  }[];
  costPreview: {
    label: string;
    value: string;
  }[];
}

function buildSyntheticCandles(base: number, step: number): SampleCandle[] {
  const offsets = [
    -0.4, -0.2, 0.3, 0.1, 0.5, 0.4, 0.7, 0.3, 0.6, 0.9,
    0.8, 1.1, 0.9, 1.3, 1.0, 1.2, 1.5, 1.2, 1.4, 1.7,
    1.5, 1.8, 1.6, 1.9,
  ];
  const labels = [
    "09:15", "09:30", "09:45", "10:00", "10:15", "10:30",
    "10:45", "11:00", "11:15", "11:30", "11:45", "12:00",
    "12:15", "12:30", "12:45", "13:00", "13:15", "13:30",
    "13:45", "14:00", "14:15", "14:30", "14:45", "15:00",
  ];
  let prev = base;
  return offsets.map((o, i) => {
    const close = Number((base + o * step).toFixed(2));
    const open = prev;
    const high = Number((Math.max(open, close) + Math.abs(step) * 0.35).toFixed(2));
    const low = Number((Math.min(open, close) - Math.abs(step) * 0.3).toFixed(2));
    prev = close;
    return {
      label: labels[i],
      open,
      high,
      low,
      close,
      volume: 120000 + (i % 5) * 35000 + i * 2500,
    };
  });
}

function makeStock(
  symbol: string,
  name: string,
  sector: string,
  base: number,
  step: number,
  changePct: number,
  bankMetrics = false
): SampleStock {
  const candles = buildSyntheticCandles(base, step);
  const last = candles[candles.length - 1].close;
  const change = Number(((last * changePct) / 100).toFixed(2));
  const risk = Number((Math.abs(step) * 1.1).toFixed(2));

  return {
    symbol,
    name,
    sector,
    price: last,
    change,
    changePct,
    dataTimeIst: "2026-12-29 15:00 IST",
    marketStatus: "Closed (Sample)",
    candles,
    levels: {
      support: Number((base - Math.abs(step) * 0.4).toFixed(2)),
      resistance: Number((last + Math.abs(step) * 0.6).toFixed(2)),
      orHigh: Number((candles[1].high).toFixed(2)),
      orLow: Number((candles[0].low).toFixed(2)),
      entry: Number((last - Math.abs(step) * 0.1).toFixed(2)),
      stop: Number((last - risk).toFixed(2)),
      target: Number((last + risk * 1.8).toFixed(2)),
    },
    plans: {
      intraday: {
        status: "Waiting",
        verdictLabel: "SAMPLE — Closed-candle confirmation required",
        entryZone: `₹${(last - Math.abs(step) * 0.15).toFixed(2)} – ₹${last.toFixed(2)}`,
        stopLoss: `₹${(last - risk).toFixed(2)} (structure / OR midpoint)`,
        targets: [`₹${(last + risk).toFixed(2)} (1R)`, `₹${(last + risk * 1.8).toFixed(2)} (1.8R)`],
        exitRule: "Forced square-off exit by 15:15 IST (no overnight hold).",
        rewardRisk: "1 : 1.8",
        evidenceStrength: "Moderate",
        invalidation: "5-minute candle close below opening-range midpoint or stale data flag.",
        probabilities: {
          targetFirstPct: 38.4,
          stopFirstPct: 33.1,
          neitherPct: 28.5,
          sampleSize: 60,
          seed: 19,
          calibrationNote: "SIMULATED SAMPLE placeholder — real walk-forward calibration wired in Phase 8.",
        },
        scenarios: [
          { name: "Bullish", range: `₹${(last + risk).toFixed(2)} to ₹${(last + risk * 2).toFixed(2)}`, note: "Sustained relative volume above opening range high." },
          { name: "Sideways", range: `₹${(last - risk * 0.5).toFixed(2)} to ₹${(last + risk * 0.6).toFixed(2)}`, note: "Range-bound chop into 15:15 IST exit." },
          { name: "Bearish", range: `₹${(last - risk * 1.5).toFixed(2)} to ₹${(last - risk * 0.6).toFixed(2)}`, note: "Failed breakout returning inside opening range." },
        ],
        reasonsFor: [
          "Price holds above sample 20-period moving average.",
          "Synthetic opening-range breakout confirmed on closed candle.",
        ],
        reasonsAgainst: [
          "Sample data only — not live NSE market feed.",
          "Historical cost-adjusted edge not yet computed (Phase 5).",
        ],
      },
      short_term: {
        status: "No trade",
        verdictLabel: "SAMPLE — Insufficient evidence (awaiting Phase 6 backtest)",
        entryZone: `Pullback near ₹${(base + step * 0.6).toFixed(2)}`,
        stopLoss: `₹${(base - Math.abs(step) * 0.5).toFixed(2)}`,
        targets: [`₹${(last + risk * 2.5).toFixed(2)}`],
        exitRule: "Time exit after 15 trading days or trailing close below 20-day MA.",
        rewardRisk: "1 : 2.1",
        evidenceStrength: "Insufficient evidence",
        invalidation: "Daily close below swing support or upcoming results announcement inside window.",
        probabilities: {
          targetFirstPct: 31.0,
          stopFirstPct: 32.0,
          neitherPct: 37.0,
          sampleSize: 45,
          seed: 19,
          calibrationNote: "SIMULATED SAMPLE placeholder — swing walk-forward engine arrives in Phase 6 & 8.",
        },
        scenarios: [
          { name: "Bullish", range: "+4% to +9% (sample)", note: "Sector strength continues with clean breakout." },
          { name: "Sideways", range: "-2% to +3% (sample)", note: "Consolidation ahead of quarterly results." },
          { name: "Bearish", range: "-7% to -3% (sample)", note: "Broad market pullback breaks swing low." },
        ],
        reasonsFor: ["Higher-high synthetic structure across sample window."],
        reasonsAgainst: ["No real out-of-sample swing backtest loaded yet."],
      },
      long_term: {
        status: "Waiting",
        verdictLabel: "SAMPLE — Verify against official filings (Phase 7)",
        entryZone: `Accumulation review near ₹${base.toFixed(2)} (sample)`,
        stopLoss: "No tight intraday stop — thesis-break review only.",
        targets: ["Scenario return ranges only (no precise price target)."],
        exitRule: "Review quarterly on thesis-break conditions or valuation extremes.",
        rewardRisk: "N/A (range-based)",
        evidenceStrength: "Weak",
        invalidation: "Sustained margin/return deterioration or governance/pledging red flag.",
        probabilities: {
          targetFirstPct: 0,
          stopFirstPct: 0,
          neitherPct: 100,
          sampleSize: 0,
          seed: 19,
          calibrationNote: "Long-term horizon reports return/risk ranges and thesis checks, never precise prices.",
        },
        scenarios: [
          { name: "Bullish", range: "Steady compounding (sample)", note: "Earnings growth matches or beats historical median." },
          { name: "Sideways", range: "Valuation compression (sample)", note: "Business grows while multiple normalizes." },
          { name: "Bearish", range: "Drawdown scenario (sample)", note: "Macro slowdown pressures margins or asset quality." },
        ],
        reasonsFor: ["Dedicated ≥5-year financial template ready for Phase 7."],
        reasonsAgainst: ["Sample values only — official NSE/BSE filings not connected yet."],
      },
    },
    studies: [
      { agent: "Data quality", direction: "neutral", summary: "Sample fixture loaded; marked SAMPLE (not live NSE data).", value: "SAMPLE" },
      { agent: "Market context", direction: "neutral", summary: "Nifty / sector / India VIX context connects in Phase 4.", value: "Pending" },
      { agent: "Trend", direction: step >= 0 ? "bullish" : "bearish", summary: "Higher closes across the synthetic sample sequence.", value: step >= 0 ? "Uptrend (Sample)" : "Downtrend (Sample)" },
      { agent: "Momentum", direction: "bullish", summary: "Placeholder RSI/MACD study card (real math in Phase 4).", value: "Sample" },
      { agent: "Volume", direction: "neutral", summary: "Relative volume & VWAP calculation arrives in Phase 4.", value: "Sample" },
      { agent: "Volatility", direction: "neutral", summary: "ATR & band width computed from real candles in Phase 4.", value: "Sample" },
      { agent: "Levels", direction: "bullish", summary: "Sample support/resistance & opening-range boundaries drawn on chart.", value: `₹${candles[1].high.toFixed(2)}` },
      { agent: "Pattern", direction: "neutral", summary: "Numeric candle/chart pattern rules implemented in Phase 4.", value: "None flagged" },
    ],
    fundamentals: bankMetrics
      ? [
          { label: "Net Interest Income (NII)", value: "Sample — Phase 7", note: "Bank-specific metric (no gross margin used)." },
          { label: "Net Interest Margin (NIM)", value: "Sample — Phase 7", note: "Will be verified against official filings." },
          { label: "GNPA / NNPA", value: "Sample — Phase 7", note: "Asset quality tracked quarterly." },
          { label: "CASA Ratio", value: "Sample — Phase 7", note: "Deposit franchise metric." },
          { label: "P/B vs History", value: "Sample — Phase 7", note: "Primary valuation ratio for banks." },
        ]
      : [
          { label: "Revenue Growth (5Y)", value: "Sample — Phase 7", note: "Computed from ≥5 years of filed statements." },
          { label: "Operating Margin", value: "Sample — Phase 7", note: "Compared against history and sector peers." },
          { label: "Debt / Equity", value: "Sample — Phase 7", note: "Balance sheet leverage check." },
          { label: "Free Cash Flow", value: "Sample — Phase 7", note: "Cash conversion verification." },
          { label: "P/E & EV/EBITDA", value: "Sample — Phase 7", note: "Historical and peer valuation bands." },
        ],
    news: [
      { timeIst: "08:45 IST", title: "Sample corporate announcement placeholder — treated as untrusted text.", source: "SAMPLE FEED", tag: "template" },
      { timeIst: "09:05 IST", title: "Real NSE/BSE filings and results-date checks connect in Phase 3 & 9.", source: "SYSTEM", tag: "info" },
    ],
    costPreview: [
      { label: "Brokerage", value: "From config (verify official rate)" },
      { label: "STT", value: "From config (verify official rate)" },
      { label: "Exchange & SEBI charges", value: "From config (verify official rate)" },
      { label: "GST & Stamp duty", value: "From config (verify official rate)" },
      { label: "Slippage", value: "Configurable bps per side (Phase 5)" },
    ],
  };
}

export const SAMPLE_STOCKS: SampleStock[] = [
  makeStock("RELIANCE", "Reliance Industries Limited", "Energy", 1280, 9.5, 0.84),
  makeStock("TCS", "Tata Consultancy Services Limited", "IT", 4050, 14.0, 0.62),
  makeStock("HDFCBANK", "HDFC Bank Limited", "Financial Services", 1720, 6.2, 0.51, true),
  makeStock("INFY", "Infosys Limited", "IT", 1890, -5.5, -0.42),
  makeStock("ICICIBANK", "ICICI Bank Limited", "Financial Services", 1295, 5.8, 0.73, true),
];

export const AGENT_PIPELINE_STEPS = [
  { name: "Data quality", method: "Code", status: "done" as const, note: "SAMPLE label verified" },
  { name: "Market context", method: "Code", status: "done" as const, note: "Placeholder ready (Phase 4)" },
  { name: "Trend / Momentum / Volume", method: "Code", status: "done" as const, note: "Sample cards loaded" },
  { name: "Levels & Pattern", method: "Code", status: "done" as const, note: "Overlays computed" },
  { name: "Prediction & Simulation", method: "Stats/ML", status: "done" as const, note: "SIMULATED seed 19" },
  { name: "Plan & Risk gate", method: "Code", status: "done" as const, note: "Waiting / No trade rules" },
  { name: "Report writer & Fact check", method: "Fallback", status: "done" as const, note: "Zero-cost deterministic mode" },
];

export function findSampleStock(symbol: string): SampleStock | undefined {
  return SAMPLE_STOCKS.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
}
