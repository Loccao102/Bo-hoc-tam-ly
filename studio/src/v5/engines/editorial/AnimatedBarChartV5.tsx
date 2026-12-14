import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";
import { EditorialPreset } from "./NewspaperZoomV5";

export interface AnimatedBarItem {
  label: string;
  value: number;
  displayValue?: string;
  isDanger?: boolean;
  highlight?: boolean;
  note?: string;
}

export interface AnimatedBarChartV5Props {
  stylePreset?: EditorialPreset;
  title?: string;
  subtitle?: string;
  unit?: string;
  bars?: AnimatedBarItem[];
  statCallout?: string;
  keypoints?: string[];
  compact?: boolean;
  cardEmbedded?: boolean;
}

const PRINT_STYLES: Record<
  EditorialPreset,
  {
    bg: string;
    ink: string;
    muted: string;
    rule: string;
    primary: string;
    danger: string;
    track: string;
    serifFont: string;
  }
> = {
  parchment: {
    bg: "#EFE7D6",
    ink: "#1A1714",
    muted: "#5C5347",
    rule: "rgba(26, 23, 20, 0.22)",
    primary: "#C26D0E",
    danger: "#B91C1C",
    track: "rgba(26, 23, 20, 0.09)",
    serifFont: V5_FONTS.serifEditorial,
  },
  ocean_vn: {
    bg: "#0C1C2B",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    rule: "rgba(148, 163, 184, 0.24)",
    primary: "#38BDF8",
    danger: "#EF4444",
    track: "rgba(255, 255, 255, 0.08)",
    serifFont: V5_FONTS.serifHistory,
  },
  lacquer_history: {
    bg: "#19120D",
    ink: "#FAF0DC",
    muted: "#C8B696",
    rule: "rgba(245, 185, 86, 0.28)",
    primary: "#E59824",
    danger: "#DC2626",
    track: "rgba(255, 240, 210, 0.09)",
    serifFont: V5_FONTS.serifHistory,
  },
  dark_intel: {
    bg: "#111318",
    ink: "#F5F0E6",
    muted: "#A8A29E",
    rule: "rgba(212, 175, 55, 0.25)",
    primary: "#D4AF37",
    danger: "#DC2626",
    track: "rgba(255, 255, 255, 0.08)",
    serifFont: V5_FONTS.serifEditorial,
  },
};

/**
 * Full-Bleed NYT / Vox Print Infographic (Zero SaaS boxes, zero dark stat banners, zero pills!).
 * Oversized editorial typography + clean ruled ink bars directly on textured archival paper.
 */
export const AnimatedBarChartV5: React.FC<AnimatedBarChartV5Props> = ({
  stylePreset = "parchment",
  title = "STRATEGIC COMPARISON",
  subtitle = "VERIFIED DATA",
  unit = "",
  bars = [],
  keypoints = [],
  compact = false,
  cardEmbedded = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = PRINT_STYLES[stylePreset];

  const validBars = bars.length > 0 ? bars : [{ label: "A", value: 10 }, { label: "B", value: 100, highlight: true }];
  const values = validBars.map((b) => Math.max(0, Number(b.value) || 0));
  const maxV = Math.max(...values, 1);
  const minPos = Math.min(...values.filter((v) => v > 0), maxV);
  const ratio = minPos > 0 && validBars.length >= 2 ? maxV / minPos : null;
  const totalSum = values.reduce((acc, v) => acc + v, 0) || 1;

  const heroEnter = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 18, stiffness: 90 } });
  const ratioAnim = ratio !== null ? interpolate(heroEnter, [0, 1], [1, ratio]) : null;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: p.bg,
        color: p.ink,
        padding: cardEmbedded ? (compact ? "28px 30px" : "24px 36px") : compact ? "290px 64px 260px 64px" : "140px 120px 150px 120px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: cardEmbedded ? 22 : compact ? 42 : 30,
        position: "relative",
        overflow: "hidden",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Subtle Paper / Print Ruled Texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(128,110,90,0.03) 0px, rgba(128,110,90,0.03) 1px, transparent 1px, transparent 26px)",
          pointerEvents: "none",
        }}
      />

      {/* Editorial Print Header + Giant Ratio Callout (No Box!) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          borderBottom: `3px solid ${p.ink}`,
          paddingBottom: 18,
          gap: 24,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 15, fontWeight: 800, letterSpacing: 2.2, color: p.danger, textTransform: "uppercase" }}>
            {subtitle}
          </div>
          <div style={{ fontFamily: p.serifFont, fontSize: compact ? 38 : 34, fontWeight: 900, lineHeight: 1.12, marginTop: 6 }}>
            {title}
          </div>
        </div>

        {ratioAnim !== null && ratio !== null && ratio >= 1.5 && (
          <div style={{ textAlign: "right", opacity: heroEnter, flexShrink: 0 }}>
            <div
              style={{
                fontFamily: p.serifFont,
                fontSize: compact ? 108 : 88,
                fontWeight: 900,
                lineHeight: 0.88,
                color: p.primary,
                letterSpacing: -2,
              }}
            >
              {ratio >= 9.5 && ratio <= 10.5 ? `${Math.round(ratioAnim)}×` : `${ratioAnim.toFixed(1)}×`}
            </div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: p.muted, marginTop: 6 }}>
              SIZE RATIO
            </div>
          </div>
        )}
      </div>

      {/* Ruled Editorial Bars */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: compact ? 38 : 26 }}>
        {validBars.map((b, idx) => {
          const barSpring = spring({
            frame: Math.max(0, frame - 8 - idx * 8),
            fps,
            config: { damping: 18, stiffness: 65 },
          });
          const numVal = Math.max(0, Number(b.value) || 0);
          const pct = Math.max(6, (numVal / maxV) * 100) * barSpring;
          const sharePct = Math.round((numVal / totalSum) * 100);
          const barColor = b.isDanger ? p.danger : p.primary;
          const animVal = Math.round(numVal * barSpring);
          const formattedVal = barSpring > 0.92 && b.displayValue ? b.displayValue : `${animVal.toLocaleString("en-US")}${unit}`;

          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: p.serifFont, fontSize: compact ? 34 : 28, fontWeight: 900 }}>{b.label}</span>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <span style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 36 : 30, fontWeight: 900, color: barColor }}>
                    {formattedVal}
                  </span>
                  <span style={{ fontFamily: V5_FONTS.mono, fontSize: 17, fontWeight: 700, color: p.muted }}>
                    {sharePct}%
                  </span>
                </div>
              </div>

              {/* Clean Sharp Editorial Bar (No Rounded SaaS Track!) */}
              <div style={{ height: compact ? 52 : 40, backgroundColor: p.track, position: "relative" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean Print Footnotes (Zero Boxed Cards!) */}
      {keypoints.length > 0 && (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            borderTop: `1.5px solid ${p.rule}`,
            paddingTop: 22,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {keypoints.slice(0, 2).map((kp, i) => (
            <div
              key={i}
              style={{
                fontSize: compact ? 24 : 20,
                fontWeight: 700,
                color: p.muted,
                display: "flex",
                gap: 14,
                lineHeight: 1.35,
              }}
            >
              <span style={{ color: i === 0 ? p.primary : p.danger, fontWeight: 900 }}>—</span>
              <span>{kp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
