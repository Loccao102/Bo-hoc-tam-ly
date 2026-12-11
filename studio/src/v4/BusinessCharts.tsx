import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { ChannelTheme } from "./channelThemes";

export interface LineChartPoint {
  label: string;
  value: number;
  callout?: string;
  isDanger?: boolean;
}

export interface LineChartProps {
  theme: ChannelTheme;
  title?: string;
  subtitle?: string;
  unit?: string;
  points?: LineChartPoint[];
  trendNegative?: boolean;
  compact?: boolean;
}

const DEFAULT_LINE_POINTS: LineChartPoint[] = [
  { label: "2019", value: 42 },
  { label: "2020", value: 68 },
  { label: "2021", value: 118, callout: "PEAK $118B" },
  { label: "2022", value: 84 },
  { label: "2023", value: 49 },
  { label: "2024", value: 21, callout: "-82% COLLAPSE", isDanger: true },
];

export const LineChart: React.FC<LineChartProps> = ({
  theme,
  title = "MARKET CAP TRAJECTORY",
  subtitle = "QUARTERLY FINANCIAL FILING",
  unit = "$B",
  points = DEFAULT_LINE_POINTS,
  trendNegative,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const data = points.length >= 2 ? points : DEFAULT_LINE_POINTS;
  const maxVal = Math.max(...data.map((d) => d.value), 1) * 1.18;
  const minVal = Math.min(0, ...data.map((d) => d.value));
  const span = Math.max(1, maxVal - minVal);

  const isNeg =
    trendNegative !== undefined
      ? trendNegative
      : data[data.length - 1].value < data[0].value;
  const strokeColor = isNeg ? theme.danger : theme.accent;

  const drawProgress = interpolate(frame, [4, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const vbW = 860;
  const vbH = compact ? 520 : 480;
  const padL = 78;
  const padR = 44;
  const padT = 56;
  const padB = 64;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;

  const coords = data.map((pt, i) => {
    const x = padL + (i / (data.length - 1)) * plotW;
    const y = padT + plotH - ((pt.value - minVal) / span) * plotH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const approxPathLen = coords.reduce((acc, c, i) => {
    if (i === 0) return 0;
    const prev = coords[i - 1];
    return acc + Math.hypot(c.x - prev.x, c.y - prev.y);
  }, 0);

  const gradId = `line-area-${theme.id}`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "22px 20px" : "28px 32px",
        backgroundColor: theme.bg,
        backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
        backgroundSize: "36px 36px",
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: theme.accent, textTransform: "uppercase" }}>
            {subtitle}
          </div>
          <div style={{ fontSize: compact ? 25 : 30, fontWeight: 800, color: theme.text, marginTop: 4 }}>
            {title}
          </div>
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: isNeg ? "rgba(239,68,68,0.16)" : "rgba(245,158,11,0.16)",
            border: `1px solid ${strokeColor}`,
            color: strokeColor,
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          {isNeg ? "▼ DOWNTREND" : "▲ GROWTH"}
        </div>
      </div>

      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity={0.34} />
            <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y ticks */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          const val = Math.round(minVal + span * t);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={vbW - padR}
                y2={y}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="5 5"
              />
              <text x={padL - 14} y={y + 5} textAnchor="end" fill={theme.textMuted} fontSize={14} fontWeight={600}>
                {val}
                {unit}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaPath} fill={`url(#${gradId})`} opacity={drawProgress} />

        {/* Animated draw-on line */}
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={approxPathLen}
          strokeDashoffset={approxPathLen * (1 - drawProgress)}
        />

        {/* Data nodes & callouts */}
        {coords.map((c, idx) => {
          const threshold = idx / Math.max(1, coords.length - 1);
          const nodeSpring = spring({
            frame: Math.max(0, frame - Math.round(threshold * 40) - 4),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          const dotColor = c.isDanger ? theme.danger : strokeColor;

          return (
            <g key={`${c.label}-${idx}`}>
              <text
                x={c.x}
                y={vbH - 22}
                textAnchor="middle"
                fill={theme.textMuted}
                fontSize={15}
                fontWeight={700}
              >
                {c.label}
              </text>
              <circle
                cx={c.x}
                cy={c.y}
                r={7 * nodeSpring}
                fill={theme.bg}
                stroke={dotColor}
                strokeWidth={3.5}
              />
              {c.callout && (
                <g opacity={nodeSpring} transform={`translate(${Math.min(vbW - 180, Math.max(padL, c.x - 74))}, ${Math.max(8, c.y - 54)})`}>
                  <rect
                    x={0}
                    y={0}
                    width={156}
                    height={34}
                    rx={8}
                    fill={c.isDanger ? theme.danger : theme.accent}
                  />
                  <text
                    x={78}
                    y={22}
                    textAnchor="middle"
                    fill="#0D1117"
                    fontSize={13}
                    fontWeight={800}
                  >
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

export interface BarChartItem {
  label: string;
  value: number;
  displayValue?: string;
  highlight?: boolean;
  isDanger?: boolean;
}

export interface BarChartProps {
  theme: ChannelTheme;
  title?: string;
  subtitle?: string;
  unit?: string;
  bars?: BarChartItem[];
  compact?: boolean;
}

const DEFAULT_BARS: BarChartItem[] = [
  { label: "Apple", value: 94, displayValue: "$94B" },
  { label: "Nvidia", value: 128, displayValue: "$128B", highlight: true },
  { label: "Intel", value: 29, displayValue: "$29B", isDanger: true },
  { label: "AMD", value: 48, displayValue: "$48B" },
];

export const BarChart: React.FC<BarChartProps> = ({
  theme,
  title = "REVENUE COMPARISON",
  subtitle = "COMPETITIVE BENCHMARK",
  unit = "",
  bars = DEFAULT_BARS,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = bars.length > 0 ? bars.slice(0, 6) : DEFAULT_BARS;
  const maxVal = Math.max(...items.map((b) => b.value), 1) * 1.15;

  const vbW = 860;
  const vbH = compact ? 520 : 470;
  const padL = 54;
  const padR = 54;
  const padT = 56;
  const padB = 72;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const slotW = plotW / items.length;
  const barW = Math.min(110, slotW * 0.56);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "22px 20px" : "28px 32px",
        backgroundColor: theme.bg,
        backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
        backgroundSize: "36px 36px",
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        fontFamily: FONT_FAMILY,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: theme.accent, textTransform: "uppercase" }}>
          {subtitle}
        </div>
        <div style={{ fontSize: compact ? 25 : 30, fontWeight: 800, color: theme.text, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: "100%", height: "100%", overflow: "visible" }}>
        {/* Baseline */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={vbW - padR}
          y2={padT + plotH}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={2}
        />

        {items.map((item, idx) => {
          const grow = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 15, stiffness: 90 },
          });
          const fullH = (item.value / maxVal) * plotH;
          const h = Math.max(6, fullH * grow);
          const cx = padL + slotW * idx + slotW / 2;
          const x = cx - barW / 2;
          const y = padT + plotH - h;

          const fill = item.isDanger
            ? theme.danger
            : item.highlight
            ? theme.accent
            : "rgba(255,255,255,0.26)";

          return (
            <g key={`${item.label}-${idx}`}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={12}
                fill={fill}
                stroke={item.highlight || item.isDanger ? fill : "rgba(255,255,255,0.38)"}
                strokeWidth={2}
              />
              {/* Value label */}
              <text
                x={cx}
                y={y - 14}
                textAnchor="middle"
                fill={item.isDanger ? theme.danger : item.highlight ? theme.accent : theme.text}
                fontSize={20}
                fontWeight={800}
                opacity={grow}
              >
                {item.displayValue || `${Math.round(item.value * grow)}${unit}`}
              </text>
              {/* X label */}
              <text
                x={cx}
                y={padT + plotH + 34}
                textAnchor="middle"
                fill={theme.text}
                fontSize={17}
                fontWeight={700}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export interface NewspaperZoomProps {
  theme: ChannelTheme;
  masthead?: string;
  date?: string;
  docType?: string;
  headline?: string;
  excerptBefore?: string;
  highlightedText?: string;
  excerptAfter?: string;
  compact?: boolean;
}

export const NewspaperZoom: React.FC<NewspaperZoomProps> = ({
  theme,
  masthead = "SEC FORM 10-K · FINANCIAL FILING",
  date = "OCTOBER 24, 2024",
  docType = "EXHIBIT 99.1",
  headline = "Material Weakness Identified in Off-Balance-Sheet Liabilities",
  excerptBefore = "During the fourth quarter audit, external counsel discovered that ",
  highlightedText = "$4.8 billion in unhedged subsidiary obligations were omitted from consolidated quarterly disclosures.",
  excerptAfter = " Management subsequently initiated an internal restatement committee.",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 80 },
  });

  const zoomScale = interpolate(frame, [0, 90], [0.96, 1.045], {
    extrapolateRight: "clamp",
  });
  const tiltDeg = interpolate(cardEnter, [0, 1], [-3.5, -1.2]);
  const highlightSweep = interpolate(frame, [14, 48], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? 20 : 34,
        backgroundColor: theme.bg,
        backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
        backgroundSize: "34px 34px",
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        overflow: "hidden",
        position: "relative",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Forensic spotlight vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.58) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Archival paper / SEC clipping card */}
      <div
        style={{
          width: "92%",
          maxWidth: 780,
          backgroundColor: "#F6F1E3",
          color: "#1C1917",
          borderRadius: 10,
          padding: compact ? "28px 26px" : "36px 40px",
          boxShadow: "0 28px 64px rgba(0, 0, 0, 0.55)",
          border: "2px solid #D6CCB8",
          transform: `scale(${zoomScale * interpolate(cardEnter, [0, 1], [0.9, 1])}) rotate(${tiltDeg}deg)`,
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Masthead */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px double #292524",
            paddingBottom: 10,
            marginBottom: 18,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, textTransform: "uppercase" }}>
            {masthead}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#57534E" }}>
            {date}
          </span>
        </div>

        {/* Stamp badge */}
        <div
          style={{
            display: "inline-block",
            padding: "4px 10px",
            border: `2px solid ${theme.danger}`,
            color: theme.danger,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.6,
            borderRadius: 4,
            marginBottom: 14,
          }}
        >
          {docType}
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: compact ? 26 : 32,
            fontWeight: 800,
            lineHeight: 1.2,
            color: "#111827",
            marginBottom: 18,
          }}
        >
          {headline}
        </div>

        {/* Excerpt with animated highlighter sweep */}
        <div
          style={{
            fontSize: compact ? 19 : 22,
            lineHeight: 1.6,
            color: "#292524",
            fontWeight: 500,
          }}
        >
          <span>{excerptBefore}</span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, ${theme.accent}99 ${highlightSweep}%, transparent ${highlightSweep}%)`,
              padding: "2px 6px",
              borderRadius: 4,
              fontWeight: 800,
              color: "#111827",
            }}
          >
            {highlightedText}
          </span>
          <span>{excerptAfter}</span>
        </div>

        {/* Redacted footer lines */}
        <div style={{ marginTop: 22, display: "flex", gap: 10, opacity: 0.35 }}>
          <div style={{ height: 10, width: "38%", backgroundColor: "#1C1917", borderRadius: 2 }} />
          <div style={{ height: 10, width: "22%", backgroundColor: "#1C1917", borderRadius: 2 }} />
          <div style={{ height: 10, width: "28%", backgroundColor: "#1C1917", borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
};
