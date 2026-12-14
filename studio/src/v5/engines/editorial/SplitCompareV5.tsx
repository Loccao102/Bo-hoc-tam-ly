import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";
import { EditorialPreset } from "./NewspaperZoomV5";

export interface SplitCompareSide {
  title: string;
  badge?: string;
  value?: string;
  bullets?: string[];
  isWinner?: boolean;
}

export interface SplitCompareV5Props {
  stylePreset?: EditorialPreset;
  title?: string;
  subtitle?: string;
  left?: SplitCompareSide;
  right?: SplitCompareSide;
  leftTitle?: string;
  leftBadge?: string;
  leftValue?: string;
  leftPoints?: string[];
  rightTitle?: string;
  rightBadge?: string;
  rightValue?: string;
  rightPoints?: string[];
  keypoints?: string[];
  statCallout?: string;
  compact?: boolean;
}

const SPLIT_PALETTES: Record<
  EditorialPreset,
  {
    topBg: string;
    topInk: string;
    topMuted: string;
    topAccent: string;
    botBg: string;
    botInk: string;
    botMuted: string;
    botAccent: string;
    serifFont: string;
  }
> = {
  parchment: {
    topBg: "#1A1613",
    topInk: "#F5EFE4",
    topMuted: "#CFC4B0",
    topAccent: "#E59824",
    botBg: "#EFE6D4",
    botInk: "#1B1714",
    botMuted: "#4B433B",
    botAccent: "#B91C1C",
    serifFont: V5_FONTS.serifEditorial,
  },
  ocean_vn: {
    topBg: "#0A1B2A",
    topInk: "#F8FAFC",
    topMuted: "#CBD5E1",
    topAccent: "#38BDF8",
    botBg: "#EEF3F7",
    botInk: "#0F172A",
    botMuted: "#334155",
    botAccent: "#DC2626",
    serifFont: V5_FONTS.serifHistory,
  },
  lacquer_history: {
    topBg: "#18110C",
    topInk: "#FAF0DC",
    topMuted: "#D8C5A3",
    topAccent: "#F59E0B",
    botBg: "#EDE0C6",
    botInk: "#1E160F",
    botMuted: "#4E3F31",
    botAccent: "#991B1B",
    serifFont: V5_FONTS.serifHistory,
  },
  dark_intel: {
    topBg: "#0F1218",
    topInk: "#F5F0E6",
    topMuted: "#CBD5E1",
    topAccent: "#D4AF37",
    botBg: "#EDE6D6",
    botInk: "#171513",
    botMuted: "#4A453F",
    botAccent: "#B91C1C",
    serifFont: V5_FONTS.serifEditorial,
  },
};

/**
 * Full-Bleed Editorial Split Canvas (Vox / Johnny Harris style).
 * Zero nested rounded cards: the entire screen splits boldly into contrasting dark charcoal
 * vs warm archival paper with a physical red-ink divider and oversized serif typography.
 */
export const SplitCompareV5: React.FC<SplitCompareV5Props> = ({
  stylePreset = "parchment",
  left,
  right,
  leftTitle,
  leftBadge,
  leftValue,
  leftPoints,
  rightTitle,
  rightBadge,
  rightValue,
  rightPoints,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = SPLIT_PALETTES[stylePreset];

  const sideA: SplitCompareSide = left || {
    title: leftTitle || "OPTION A",
    badge: leftBadge,
    value: leftValue,
    bullets: leftPoints || [],
  };
  const sideB: SplitCompareSide = right || {
    title: rightTitle || "OPTION B",
    badge: rightBadge,
    value: rightValue,
    bullets: rightPoints || [],
  };

  const enterA = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 20, stiffness: 80 } });
  const enterB = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 20, stiffness: 80 } });
  const vsPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 135 } });

  const renderHalf = (
    side: SplitCompareSide,
    isTop: boolean,
    enter: number
  ) => {
    const bg = isTop ? p.topBg : p.botBg;
    const ink = isTop ? p.topInk : p.botInk;
    const muted = isTop ? p.topMuted : p.botMuted;
    const accent = isTop ? p.topAccent : p.botAccent;

    return (
      <div
        style={{
          flex: 1,
          backgroundColor: bg,
          color: ink,
          padding: compact
            ? isTop
              ? "270px 64px 72px 64px"
              : "76px 64px 260px 64px"
            : "150px 76px 140px 76px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: compact ? 22 : 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle Paper Grain */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: isTop
              ? "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.04) 0%, transparent 60%)"
              : "repeating-linear-gradient(0deg, rgba(28,25,23,0.025) 0px, rgba(28,25,23,0.025) 1px, transparent 1px, transparent 22px)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
          }}
        >
          {/* Editorial Dateline / Badge (No SaaS Pill!) */}
          <div
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 18 : 16,
              fontWeight: 900,
              letterSpacing: 2.4,
              color: accent,
              textTransform: "uppercase",
              borderBottom: `2px solid ${accent}`,
              display: "inline-block",
              paddingBottom: 4,
            }}
          >
            {side.badge || (isTop ? "SIDE A" : "SIDE B")}
          </div>

          {/* Big Editorial Headline */}
          <div
            style={{
              marginTop: 14,
              fontFamily: p.serifFont,
              fontSize: compact ? 54 : 46,
              fontWeight: 900,
              lineHeight: 1.06,
              color: ink,
              letterSpacing: -0.6,
            }}
          >
            {side.title}
          </div>

          {side.value && (
            <div
              style={{
                marginTop: 10,
                fontFamily: p.serifFont,
                fontSize: compact ? 32 : 28,
                fontStyle: "italic",
                fontWeight: 800,
                color: accent,
              }}
            >
              → {side.value}
            </div>
          )}

          {/* Clean Typographic Bullet List (Zero Rounded Cards!) */}
          <div style={{ marginTop: compact ? 24 : 20, display: "flex", flexDirection: "column", gap: compact ? 14 : 12 }}>
            {(side.bullets || []).slice(0, 4).map((b, i) => {
              const bOp = interpolate(frame, [14 + (isTop ? 0 : 10) + i * 5, 22 + (isTop ? 0 : 10) + i * 5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 14,
                    fontSize: compact ? 27 : 22,
                    fontWeight: 700,
                    lineHeight: 1.32,
                    color: muted,
                    opacity: bOp,
                  }}
                >
                  <span style={{ color: accent, fontWeight: 900, flexShrink: 0 }}>—</span>
                  <span>{b}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: compact ? "column" : "row",
        position: "relative",
        overflow: "hidden",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {renderHalf(sideA, true, enterA)}

      {/* Bold Editorial Ink Seam + VS Stamp */}
      <div
        style={{
          position: "absolute",
          ...(compact
            ? { left: 0, right: 0, top: "50%", height: 5, transform: "translateY(-50%)" }
            : { top: 0, bottom: 0, left: "50%", width: 5, transform: "translateX(-50%)" }),
          backgroundColor: p.botAccent,
          zIndex: 8,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) scale(${vsPop}) rotate(-6deg)`,
          width: 78,
          height: 78,
          borderRadius: "50%",
          backgroundColor: p.botAccent,
          color: "#FAF6EE",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: p.serifFont,
          fontSize: 28,
          fontWeight: 900,
          fontStyle: "italic",
          boxShadow: "0 12px 34px rgba(0,0,0,0.48)",
          zIndex: 10,
        }}
      >
        vs
      </div>

      {renderHalf(sideB, false, enterB)}
    </div>
  );
};
