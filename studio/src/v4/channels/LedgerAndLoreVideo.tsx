import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Series,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FontStyles } from "../../components/PaperElements";
import { V5_FONTS } from "../../v5/fontsV5";
import { KineticCaptionV5 } from "../../v5/KineticCaptionV5";
import { ParallaxArchive25D } from "../../v5/engines/history/ParallaxArchive25D";
import { ShowrunnerBeat, ShowrunnerBundle } from "../channelThemes";

const FONT_FAMILY = V5_FONTS.sans;

export type LedgerAndLoreVideoProps = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG_OBSIDIAN = "#080C12";
const SURFACE_DARK = "#0F1520";
const SURFACE_ELEVATED = "#151D2B";
const GOLD = "#F59E0B";
const GOLD_BRIGHT = "#FCD34D";
const CRIMSON = "#EF4444";
const EMERALD = "#10B981";
const TEXT_MAIN = "#F8FAFC";
const TEXT_MUTED = "#94A3B8";
const HAIRLINE_GOLD = "rgba(245, 158, 11, 0.28)";
const HAIRLINE_SUBTLE = "rgba(148, 163, 184, 0.14)";

const TICKER_ITEMS = [
  "SEC FORM 10-K",
  "GROSS MARGIN AUDIT",
  "USD · UNIT ECONOMICS",
  "LEDGER & LORE FORENSICS",
  "OPERATING INCOME",
  "LOSS-LEADER ANALYSIS",
  "BALANCE SHEET INTEL",
];

/* -------------------------------------------------------------------------- */
/* Animated Bloomberg-Style Top Financial Ticker Tape                         */
/* -------------------------------------------------------------------------- */

const FinancialTickerTape: React.FC<{ episodeId: string }> = ({ episodeId }) => {
  const frame = useCurrentFrame();
  const scrollX = -(frame * 2.4) % 1400;
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 44,
        backgroundColor: "#05080D",
        borderBottom: `1px solid ${HAIRLINE_GOLD}`,
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        zIndex: 40,
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          padding: "0 18px",
          height: "100%",
          backgroundColor: GOLD,
          color: BG_OBSIDIAN,
          display: "flex",
          alignItems: "center",
          fontSize: 13,
          fontWeight: 900,
          letterSpacing: 1.8,
          flexShrink: 0,
          zIndex: 2,
        }}
      >
        {episodeId} · LIVE
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 32,
          whiteSpace: "nowrap",
          transform: `translateX(${scrollX}px)`,
          paddingLeft: 24,
        }}
      >
        {repeated.map((item, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 700, letterSpacing: 1.4 }}>
            <span style={{ color: idx % 3 === 0 ? CRIMSON : GOLD }}>{idx % 3 === 0 ? "▼" : "▲"}</span>
            <span style={{ color: TEXT_MUTED }}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bespoke Bloomberg x Vox Visual Modules                                     */
/* -------------------------------------------------------------------------- */

const NoirLineChart: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const points: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }> =
    Array.isArray(vp.points) && vp.points.length >= 2
      ? vp.points
      : [
          { label: "1985", value: 150, callout: "$1.50" },
          { label: "2005", value: 272 },
          { label: "2024", value: 455, callout: "$4.55 CPI", isDanger: true },
        ];

  const isNeg = vp.trendNegative !== undefined ? Boolean(vp.trendNegative) : false;
  const lineCol = isNeg ? CRIMSON : GOLD;
  const maxV = Math.max(...points.map((p) => p.value), 1) * 1.18;
  const minV = Math.min(0, ...points.map((p) => p.value));
  const span = Math.max(1, maxV - minV);

  const draw = interpolate(frame, [4, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vbW = 860;
  const vbH = compact ? 520 : 480;
  const padL = 74;
  const padR = 44;
  const padT = 62;
  const padB = 64;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;

  const coords = points.map((p, i) => ({
    ...p,
    x: padL + (i / (points.length - 1)) * plotW,
    y: padT + plotH - ((p.value - minV) / span) * plotH,
  }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
  const pathLen = coords.reduce((acc, c, i) => (i === 0 ? 0 : acc + Math.hypot(c.x - coords[i - 1].x, c.y - coords[i - 1].y)), 0);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: SURFACE_DARK,
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderTop: `3px solid ${lineCol}`,
        borderRadius: 12,
        padding: compact ? "22px 20px" : "26px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: GOLD, textTransform: "uppercase" }}>
            {vp.subtitle || "MARKET TELEMETRY"}
          </div>
          <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: TEXT_MAIN, marginTop: 4 }}>
            {vp.title || "HISTORICAL TRAJECTORY"}
          </div>
        </div>
        <div
          style={{
            padding: "5px 12px",
            border: `1px solid ${lineCol}`,
            color: lineCol,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.4,
            backgroundColor: isNeg ? "rgba(239,68,68,0.12)" : "rgba(245,158,11,0.12)",
          }}
        >
          {isNeg ? "▼ ALERT CURVE" : "▲ GROWTH CURVE"}
        </div>
      </div>

      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id="noir-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineCol} stopOpacity={0.38} />
            <stop offset="100%" stopColor={lineCol} stopOpacity={0.0} />
          </linearGradient>
          <filter id="noir-glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          const v = Math.round(minV + span * t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={vbW - padR} y2={y} stroke={HAIRLINE_SUBTLE} strokeDasharray="4 6" />
              <text x={padL - 14} y={y + 5} textAnchor="end" fill={TEXT_MUTED} fontSize={13} fontWeight={700}>
                {v}
                {vp.unit || ""}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#noir-area-grad)" opacity={draw} />
        <path
          d={linePath}
          fill="none"
          stroke={lineCol}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - draw)}
          filter="url(#noir-glow)"
        />

        {coords.map((c, idx) => {
          const pop = spring({ frame: Math.max(0, frame - idx * 6 - 4), fps, config: { damping: 14, stiffness: 120 } });
          const dotCol = c.isDanger ? CRIMSON : GOLD;
          return (
            <g key={`${c.label}-${idx}`}>
              <text x={c.x} y={vbH - 22} textAnchor="middle" fill={TEXT_MUTED} fontSize={14} fontWeight={700}>
                {c.label}
              </text>
              <circle cx={c.x} cy={c.y} r={6.5 * pop} fill={BG_OBSIDIAN} stroke={dotCol} strokeWidth={3.5} />
              {c.callout && (
                <g opacity={pop} transform={`translate(${Math.min(vbW - 170, Math.max(padL, c.x - 75))}, ${Math.max(8, c.y - 54)})`}>
                  <rect x={0} y={0} width={150} height={32} rx={4} fill={c.isDanger ? CRIMSON : GOLD} />
                  <text x={75} y={21} textAnchor="middle" fill={BG_OBSIDIAN} fontSize={13} fontWeight={900}>
                    {c.callout}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const NoirBarChart: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bars: Array<{ label: string; value: number; displayValue?: string; highlight?: boolean; isDanger?: boolean }> =
    Array.isArray(vp.bars) && vp.bars.length > 0
      ? vp.bars
      : [
          { label: "Benchmark", value: 20, displayValue: "20M" },
          { label: "Target", value: 200, displayValue: "200M+", highlight: true },
        ];
  const maxV = Math.max(...bars.map((b) => b.value), 1) * 1.15;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: SURFACE_DARK,
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderTop: `3px solid ${GOLD}`,
        borderRadius: 12,
        padding: compact ? "22px 20px" : "28px 32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: GOLD, textTransform: "uppercase" }}>
          {vp.subtitle || "FINANCIAL COMPARISON"}
        </div>
        <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: TEXT_MAIN, marginTop: 4 }}>
          {vp.title || "BENCHMARK SCALE"}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "space-around", gap: 28, paddingTop: 32, paddingBottom: 14 }}>
        {bars.slice(0, 5).map((b, idx) => {
          const grow = spring({ frame: Math.max(0, frame - idx * 7), fps, config: { damping: 15, stiffness: 88 } });
          const pct = Math.max(8, (b.value / maxV) * 100 * grow);
          const col = b.isDanger ? CRIMSON : b.highlight ? GOLD : "#475569";
          return (
            <div key={idx} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
              <div style={{ fontSize: compact ? 28 : 34, fontWeight: 900, color: b.highlight ? GOLD_BRIGHT : b.isDanger ? CRIMSON : TEXT_MAIN, marginBottom: 10, opacity: grow, fontVariantNumeric: "tabular-nums" }}>
                {b.displayValue || `${Math.round(b.value * grow)}${vp.unit || ""}`}
              </div>
              <div
                style={{
                  width: "72%",
                  maxWidth: 160,
                  height: `${pct}%`,
                  background: `linear-gradient(180deg, ${col} 0%, ${col}44 100%)`,
                  borderTop: `4px solid ${b.highlight ? GOLD_BRIGHT : col}`,
                  borderRadius: "6px 6px 0 0",
                  boxShadow: b.highlight ? `0 0 28px ${GOLD}40` : undefined,
                }}
              />
              <div style={{ width: "100%", borderTop: `1px solid ${HAIRLINE_SUBTLE}`, paddingTop: 12, textAlign: "center", fontSize: 17, fontWeight: 800, color: TEXT_MAIN }}>
                {b.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NoirNewspaperZoom: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 82 } });
  const zoom = interpolate(frame, [0, 100], [0.97, 1.05], { extrapolateRight: "clamp" });
  const sweep = interpolate(frame, [12, 46], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#06090F",
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? 20 : 32,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${HAIRLINE_SUBTLE} 1px, transparent 1px), linear-gradient(90deg, ${HAIRLINE_SUBTLE} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div
        style={{
          width: "94%",
          backgroundColor: "#F5F0E1",
          color: "#111827",
          padding: compact ? "26px 24px" : "34px 38px",
          borderRadius: 6,
          boxShadow: "0 30px 70px rgba(0,0,0,0.72)",
          border: "1px solid #D4C8AE",
          transform: `scale(${zoom * interpolate(enter, [0, 1], [0.92, 1])}) rotate(-1deg)`,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "3px double #1F2937", paddingBottom: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>
            {vp.masthead || "SEC FORM 10-K · CORPORATE FILING"}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#4B5563" }}>{vp.date || "FY2024"}</span>
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "4px 10px",
            border: `2px solid ${CRIMSON}`,
            color: CRIMSON,
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 1.8,
            marginBottom: 12,
          }}
        >
          {vp.docType || "EXHIBIT 99.1"}
        </div>
        <div style={{ fontSize: compact ? 25 : 30, fontWeight: 900, lineHeight: 1.18, marginBottom: 16 }}>
          {vp.headline || "Corporate Financial Filing Disclosure"}
        </div>
        <div style={{ fontSize: compact ? 19 : 21, lineHeight: 1.62, color: "#1F2937", fontWeight: 500 }}>
          <span>{vp.excerptBefore || ""}</span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(245, 158, 11, 0.62) ${sweep}%, transparent ${sweep}%)`,
              padding: "2px 6px",
              fontWeight: 800,
              color: "#090D16",
            }}
          >
            {vp.highlightedText || ""}
          </span>
          <span>{vp.excerptAfter || ""}</span>
        </div>
      </div>
    </div>
  );
};

const NoirCostLedger: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anim = spring({ frame, fps, config: { damping: 16, stiffness: 75 } });
  const slices: Array<{ label: string; amount: number; color?: string; isMarkup?: boolean }> =
    Array.isArray(vp.slices) && vp.slices.length > 0
      ? vp.slices
      : [
          { label: "Merchandise COGS", amount: 139, color: GOLD },
          { label: "Overhead", amount: 11, color: "#38BDF8" },
          { label: "Net Operating Profit", amount: 6, color: EMERALD, isMarkup: true },
        ];
  const total = Number(vp.retailPrice) || slices.reduce((a, b) => a + b.amount, 0) || 1;
  const currency = vp.currency === "VND" ? "₫" : "$";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: SURFACE_DARK,
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderTop: `3px solid ${GOLD}`,
        borderRadius: 12,
        padding: compact ? "22px 20px" : "28px 32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: GOLD, textTransform: "uppercase" }}>
            {vp.subtitle || "UNIT ECONOMICS LEDGER"}
          </div>
          <div style={{ fontSize: compact ? 24 : 28, fontWeight: 800, color: TEXT_MAIN, marginTop: 4 }}>
            {vp.title || "COST BREAKDOWN"}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: TEXT_MUTED, letterSpacing: 1.4 }}>TOTAL TICKET</div>
          <div style={{ fontSize: 30, fontWeight: 900, color: GOLD_BRIGHT, fontVariantNumeric: "tabular-nums" }}>
            {currency}
            {Math.round(total * anim).toLocaleString("en-US")}
          </div>
        </div>
      </div>

      {/* Stacked proportion ribbon */}
      <div style={{ height: 22, width: "100%", backgroundColor: "#1E293B", borderRadius: 4, overflow: "hidden", display: "flex", margin: "18px 0" }}>
        {slices.map((s, idx) => (
          <div
            key={idx}
            style={{
              width: `${(s.amount / total) * 100 * anim}%`,
              backgroundColor: s.color || (idx === 0 ? GOLD : EMERALD),
              height: "100%",
            }}
          />
        ))}
      </div>

      {/* Ledger line items */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
        {slices.map((s, idx) => {
          const rowIn = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 16, stiffness: 95 } });
          const pct = Math.round((s.amount / total) * 100);
          const col = s.color || GOLD;
          return (
            <div
              key={idx}
              style={{
                padding: "14px 16px",
                backgroundColor: SURFACE_ELEVATED,
                borderLeft: `4px solid ${col}`,
                borderRadius: 6,
                opacity: rowIn,
                transform: `translateX(${interpolate(rowIn, [0, 1], [24, 0])}px)`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: TEXT_MAIN }}>{s.label}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, marginTop: 2 }}>{pct}% OF TOTAL</div>
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: col, fontVariantNumeric: "tabular-nums" }}>
                {currency}
                {Math.round(s.amount * rowIn).toLocaleString("en-US")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NoirSplitCompare: React.FC<{ vp: Record<string, any>; compact: boolean }> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = vp.left || { title: "BENCHMARK", badge: "MARKET", value: "$4.55", bullets: [] };
  const right = vp.right || { title: "TARGET", badge: "LOCKED", value: "$1.50", bullets: [], isWinner: true };
  const lAnim = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const rAnim = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 90 } });

  const renderCol = (side: any, anim: number, isWin: boolean) => (
    <div
      style={{
        flex: 1,
        backgroundColor: SURFACE_ELEVATED,
        border: `1.5px solid ${isWin ? GOLD : HAIRLINE_SUBTLE}`,
        borderTop: `5px solid ${isWin ? GOLD : CRIMSON}`,
        borderRadius: 12,
        padding: compact ? "24px 24px" : "26px 24px",
        opacity: anim,
        transform: `translateY(${interpolate(anim, [0, 1], [24, 0])}px)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: compact ? 16 : 14,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ fontSize: compact ? 13 : 11, fontWeight: 900, letterSpacing: 1.8, color: isWin ? GOLD : CRIMSON }}>
            {side.badge || "AUDIT"}
          </div>
          <div style={{ fontSize: compact ? 28 : 24, fontWeight: 900, color: TEXT_MAIN, marginTop: 4 }}>
            {side.title}
          </div>
        </div>
        {side.value && (
          <div
            style={{
              fontSize: compact ? 54 : 52,
              fontWeight: 900,
              color: isWin ? GOLD_BRIGHT : CRIMSON,
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            {side.value}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: compact ? 10 : 10 }}>
        {(side.bullets || []).map((b: string, i: number) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: compact ? "10px 14px" : "6px 10px",
              borderRadius: 8,
              backgroundColor: "rgba(255,255,255,0.04)",
              fontSize: compact ? 20 : 15,
              fontWeight: 700,
              color: TEXT_MAIN,
              lineHeight: 1.32,
            }}
          >
            <span style={{ color: isWin ? GOLD : CRIMSON, fontWeight: 900 }}>▸</span>
            <span>{b}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: SURFACE_DARK,
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderRadius: 12,
        padding: compact ? "22px 20px" : "26px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div style={{ fontSize: compact ? 15 : 13, fontWeight: 900, letterSpacing: 2.2, color: GOLD }}>
        {vp.title || "HEAD-TO-HEAD AUDIT"}
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: compact ? "column" : "row",
          gap: 16,
          position: "relative",
        }}
      >
        {renderCol(left, lAnim, Boolean(left.isWinner))}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: GOLD,
            color: BG_OBSIDIAN,
            border: `4px solid ${SURFACE_DARK}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17,
            fontWeight: 900,
            zIndex: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
          }}
        >
          VS
        </div>
        {renderCol(right, rAnim, Boolean(right.isWinner))}
      </div>
    </div>
  );
};

const NoirDossierFrame: React.FC<{ beat: ShowrunnerBeat; compact: boolean }> = ({ beat, compact }) => {
  const frame = useCurrentFrame();
  const vp = (beat.visualProps || {}) as Record<string, any>;
  const scale = interpolate(frame, [0, 120], [1.0, 1.09], { extrapolateRight: "clamp" });
  const rawSrc: string = beat.asset_path || (typeof vp.src === "string" ? vp.src : "");
  const src = rawSrc ? (rawSrc.startsWith("http") ? rawSrc : staticFile(rawSrc.replace(/^\/+/, ""))) : null;
  const panX = interpolate(frame, [0, 150], [-14, 14], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: SURFACE_DARK,
        border: `1px solid ${HAIRLINE_GOLD}`,
        borderRadius: 12,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 36,
      }}
    >
      {src ? (
        <>
          <Img
            src={src}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${scale}) translateX(${panX}px)`,
              filter: "saturate(0.75) contrast(1.1) sepia(0.18) brightness(0.9)",
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,12,18,0.15) 30%, rgba(8,12,18,0.88) 100%)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(245,158,11,0.18) 0%, transparent 50%)" }} />
        </>
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 42%, rgba(245,158,11,0.16) 0%, #080C12 72%)",
            transform: `scale(${scale})`,
          }}
        />
      )}
      <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 720 }}>
        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.8, color: GOLD, marginBottom: 14 }}>
          {vp.credit || "CORPORATE FORENSICS DOSSIER"}
        </div>
        <div style={{ fontSize: compact ? 34 : 42, fontWeight: 900, color: TEXT_MAIN, lineHeight: 1.18 }}>
          {beat.statCallout || beat.headline}
        </div>
        {vp.caption && (
          <div style={{ fontSize: 20, fontWeight: 500, color: src ? TEXT_MAIN : TEXT_MUTED, marginTop: 18, lineHeight: 1.45 }}>
            {vp.caption}
          </div>
        )}
      </div>
      {beat.source_credit && (
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            zIndex: 5,
            padding: "6px 12px",
            backgroundColor: "rgba(5,8,13,0.88)",
            border: `1px solid ${GOLD}`,
            color: GOLD_BRIGHT,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 0.4,
            borderRadius: 4,
            maxWidth: "88%",
          }}
        >
          {beat.source_credit}
        </div>
      )}
    </div>
  );
};

const renderNoirVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "LineChart":
      return <NoirLineChart vp={vp} compact={compact} />;
    case "BarChart":
      return <NoirBarChart vp={vp} compact={compact} />;
    case "NewspaperZoom":
      return <NoirNewspaperZoom vp={vp} compact={compact} />;
    case "CostBreakdown":
      return <NoirCostLedger vp={vp} compact={compact} />;
    case "SplitCompare":
      return <NoirSplitCompare vp={vp} compact={compact} />;
    case "ParallaxArchive25D":
    case "KenBurnsPhoto":
      if (beat.asset_path || beat.cutout_path || typeof vp.src === "string") {
        return (
          <div style={{ width: "100%", height: "100%", border: `1px solid ${HAIRLINE_GOLD}`, overflow: "hidden" }}>
            <ParallaxArchive25D
              src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
              cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
              depthText={vp.depthText}
              annotations={vp.annotations}
              headline={beat.headline}
              caption={vp.caption}
              credit={beat.source_credit || vp.credit}
              stylePreset="dark_intel"
              compact={compact}
            />
          </div>
        );
      }
      return <NoirDossierFrame beat={beat} compact={compact} />;
    default:
      return <NoirDossierFrame beat={beat} compact={compact} />;
  }
};

/* -------------------------------------------------------------------------- */
/* Lower-Third Kinetic Captions (Word-by-Word Gold Highlight)                 */
/* -------------------------------------------------------------------------- */

const NoirKineticCaptions: React.FC<{ beat: ShowrunnerBeat; compact: boolean }> = ({
  beat,
  compact,
}) => {
  return (
    <KineticCaptionV5
      text={beat.narration || beat.headline}
      wordTimings={beat.wordTimings}
      highlightWords={(beat as any).highlight_words || []}
      durationFrames={beat.durationFrames}
      accentColor={GOLD_BRIGHT}
      textColor={TEXT_MAIN}
      compact={compact}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Main Composition: LedgerAndLoreVideo                                       */
/* -------------------------------------------------------------------------- */

export const LedgerAndLoreVideo: React.FC<LedgerAndLoreVideoProps> = ({
  bundle,
  mode,
  noMusic = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const secs = Math.floor(frame / Math.max(1, fps));
  const timecode = `00:${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_OBSIDIAN,
        color: TEXT_MAIN,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      <FontStyles />

      {/* Bloomberg terminal subtle grid + amber vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(245,158,11,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.045) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 28%, rgba(245,158,11,0.08) 0%, transparent 55%, rgba(0,0,0,0.65) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Financial Ticker Tape */}
      <FinancialTickerTape episodeId={bundle.episodeId} />

      {/* Broadcast Masthead */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: isLong ? 52 : 44,
          right: isLong ? 52 : 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${HAIRLINE_SUBTLE}`,
          paddingBottom: 12,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 10, height: 10, backgroundColor: GOLD, display: "inline-block" }} />
          <span style={{ fontSize: 17, fontWeight: 900, letterSpacing: 2.6, color: TEXT_MAIN }}>
            LEDGER & LORE
          </span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 800, color: GOLD, fontVariantNumeric: "tabular-nums", letterSpacing: 1.5 }}>
          {timecode} · FORENSIC AUDIT
        </div>
      </div>

      {/* Zero-Overlap Hard Cuts (No Fade Double-Exposure!) */}
      <Series>
        {bundle.beats.map((beat, idx) => (
          <Series.Sequence key={beat.id} durationInFrames={beat.durationFrames}>
            <AbsoluteFill
              style={{
                backgroundColor: BG_OBSIDIAN,
                padding: isLong ? "128px 52px 48px 52px" : "116px 32px 172px 32px",
                display: "flex",
                flexDirection: isLong ? "row" : "column",
                gap: isLong ? 34 : 18,
              }}
            >
                {isLong ? (
                  <>
                    <div style={{ flex: "0 0 56%", height: "100%" }}>{renderNoirVisual(beat, false)}</div>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
                      <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.2, color: GOLD }}>
                        {beat.kicker || `EXHIBIT 0${idx + 1}`}
                      </div>
                      <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.12, color: TEXT_MAIN }}>
                        {beat.headline}
                      </div>
                      {beat.statCallout && (
                        <div style={{ fontSize: 28, fontWeight: 900, color: GOLD_BRIGHT, borderLeft: `4px solid ${CRIMSON}`, paddingLeft: 16 }}>
                          {beat.statCallout}
                        </div>
                      )}
                      <div style={{ marginTop: "auto" }}>
                        <NoirKineticCaptions beat={beat} compact={false} />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ fontSize: 21, fontWeight: 900, letterSpacing: 1.6, color: GOLD, textTransform: "uppercase" }}>
                          {(beat.kicker || `EXHIBIT 0${idx + 1}`).split("·")[0].trim()}
                        </span>
                        <span style={{ fontSize: 19, fontWeight: 800, color: TEXT_MUTED }}>
                          0{idx + 1}/{String(bundle.beats.length).padStart(2, "0")}
                        </span>
                      </div>
                      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.08, color: TEXT_MAIN, letterSpacing: -0.5 }}>
                        {beat.headline}
                      </div>
                      {beat.statCallout && (
                        <div
                          style={{
                            marginTop: 12,
                            display: "inline-block",
                            padding: "8px 18px",
                            backgroundColor: "rgba(245, 158, 11, 0.16)",
                            borderLeft: `5px solid ${GOLD}`,
                            fontSize: 26,
                            fontWeight: 900,
                            color: GOLD_BRIGHT,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {beat.statCallout}
                        </div>
                      )}
                    </div>

                    <div style={{ flex: 1, minHeight: 740 }}>{renderNoirVisual(beat, true)}</div>

                    <NoirKineticCaptions beat={beat} compact={true} />
                  </>
                )}
              </AbsoluteFill>
          </Series.Sequence>
        ))}
      </Series>

      {/* Bottom thin gold progress hairline */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(255,255,255,0.08)", zIndex: 50 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: GOLD }} />
      </div>

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
