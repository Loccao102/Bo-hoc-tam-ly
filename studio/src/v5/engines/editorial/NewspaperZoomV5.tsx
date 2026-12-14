import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";

export type EditorialPreset = "parchment" | "dark_intel" | "lacquer_history" | "ocean_vn";

export interface NewspaperZoomV5Props {
  stylePreset?: EditorialPreset;
  masthead?: string;
  date?: string;
  docType?: string;
  headline?: string;
  excerptBefore?: string;
  highlightedText?: string;
  excerptAfter?: string;
  keypoints?: string[];
  statCallout?: string;
  compact?: boolean;
  cardEmbedded?: boolean;
}

const DESK_STYLES: Record<
  EditorialPreset,
  {
    deskBg: string;
    lampGlow: string;
    paperBg: string;
    ink: string;
    mutedInk: string;
    accent: string;
    highlighter: string;
    serifFont: string;
  }
> = {
  parchment: {
    deskBg: "#1A1512",
    lampGlow: "rgba(255, 224, 168, 0.16)",
    paperBg: "#F3EBD8",
    ink: "#1A1714",
    mutedInk: "#5C5347",
    accent: "#B91C1C",
    highlighter: "rgba(245, 190, 48, 0.56)",
    serifFont: V5_FONTS.serifEditorial,
  },
  ocean_vn: {
    deskBg: "#0D1722",
    lampGlow: "rgba(186, 230, 253, 0.14)",
    paperBg: "#F2F4F7",
    ink: "#0F172A",
    mutedInk: "#475569",
    accent: "#0369A1",
    highlighter: "rgba(56, 189, 248, 0.42)",
    serifFont: V5_FONTS.serifHistory,
  },
  lacquer_history: {
    deskBg: "#16100B",
    lampGlow: "rgba(245, 185, 86, 0.18)",
    paperBg: "#EFE3C6",
    ink: "#1E160F",
    mutedInk: "#5E4D3B",
    accent: "#991B1B",
    highlighter: "rgba(234, 168, 44, 0.52)",
    serifFont: V5_FONTS.serifHistory,
  },
  dark_intel: {
    deskBg: "#101216",
    lampGlow: "rgba(212, 175, 55, 0.14)",
    paperBg: "#EEE7D6",
    ink: "#171513",
    mutedInk: "#57524B",
    accent: "#991B1B",
    highlighter: "rgba(224, 184, 64, 0.52)",
    serifFont: V5_FONTS.serifEditorial,
  },
};

/**
 * Full-Bleed Tactile Archival Desk & Physical Paper Clipping (Johnny Harris / Vox style).
 * Zero SaaS boxes or rounded UI frames: a real physical aged paper clipping taped onto
 * an overhead-lit wooden/slate documentary table, with camera push-in and highlighter marker sweep.
 */
export const NewspaperZoomV5: React.FC<NewspaperZoomV5Props> = ({
  stylePreset = "parchment",
  masthead = "ARCHIVAL TREATY RECORD",
  date = "HISTORICAL ARCHIVE",
  docType = "PRIMARY SOURCE",
  headline = "Official Diplomatic Record",
  excerptBefore = "",
  highlightedText = "",
  excerptAfter = "",
  keypoints = [],
  compact = false,
  cardEmbedded = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = DESK_STYLES[stylePreset];

  const dropIn = spring({ frame, fps, config: { damping: 20, stiffness: 70 } });
  const camScale = interpolate(frame, [0, 160], [1.0, 1.075], { extrapolateRight: "clamp" });
  const camY = interpolate(frame, [0, 160], [16, -24], { extrapolateRight: "clamp" });
  const tiltDeg = interpolate(dropIn, [0, 1], [-3.2, -1.25]);
  const hlSweep = interpolate(frame, [16, 58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: s.deskBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: cardEmbedded ? (compact ? "22px 24px" : "20px 36px") : compact ? "260px 44px 250px 44px" : "120px 180px 140px 180px",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Warm Overhead Archival Desk Lamp Spotlight + Subtle Surface Texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 48% 42%, ${s.lampGlow} 0%, transparent 62%), radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.72) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Secondary Under-Layer Archival Folder Sheet for Real Table Depth */}
      <div
        style={{
          position: "absolute",
          width: compact ? "88%" : "68%",
          height: compact ? "58%" : "72%",
          backgroundColor: "#D6C8AE",
          opacity: 0.24,
          transform: "rotate(2.8deg) translate(22px, 28px)",
          boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
          pointerEvents: "none",
        }}
      />

      {/* Primary Physical Paper Broadsheet / Treaty Clipping */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: compact ? 980 : 1240,
          backgroundColor: s.paperBg,
          color: s.ink,
          padding: compact ? "52px 48px 56px 48px" : "44px 58px 48px 58px",
          transform: `translateY(${camY}px) scale(${camScale}) rotate(${tiltDeg}deg)`,
          opacity: dropIn,
          boxShadow: "0 36px 90px rgba(0, 0, 0, 0.72), 0 8px 22px rgba(0,0,0,0.4), inset 0 0 80px rgba(110, 82, 42, 0.18)",
          // Subtle torn-paper jagged bottom edge (physical print feel, zero rounded SaaS corners!)
          clipPath:
            "polygon(0% 0%, 100% 0%, 100% 97.5%, 96% 99%, 91% 97.8%, 85% 99.4%, 79% 98%, 73% 99.2%, 67% 97.9%, 61% 99.5%, 54% 98%, 48% 99.2%, 41% 97.8%, 35% 99.3%, 29% 98%, 23% 99.4%, 17% 98.1%, 11% 99.2%, 5% 97.8%, 0% 99%)",
        }}
      >
        {/* Translucent Masking Tape Holding Paper to Desk */}
        <div
          style={{
            position: "absolute",
            top: -14,
            left: 64,
            width: 118,
            height: 30,
            backgroundColor: "rgba(222, 206, 172, 0.78)",
            transform: "rotate(-6deg)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -12,
            right: 68,
            width: 112,
            height: 28,
            backgroundColor: "rgba(222, 206, 172, 0.74)",
            transform: "rotate(5deg)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          }}
        />

        {/* Subtle Printed Paper Fiber Lines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(28,25,23,0.025) 0px, rgba(28,25,23,0.025) 1px, transparent 1px, transparent 22px)",
            pointerEvents: "none",
          }}
        />

        {/* Classic Broadsheet Masthead */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              borderTop: `3px solid ${s.ink}`,
              borderBottom: `1px solid ${s.ink}`,
              padding: "9px 0",
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 15 : 13.5,
              fontWeight: 700,
              letterSpacing: 1.6,
              color: s.mutedInk,
            }}
          >
            <span>{date}</span>
            <span style={{ color: s.accent, fontWeight: 900 }}>{docType}</span>
          </div>

          <div
            style={{
              textAlign: "center",
              fontFamily: s.serifFont,
              fontSize: compact ? 28 : 26,
              fontWeight: 900,
              letterSpacing: 2.6,
              padding: "16px 0 14px 0",
              borderBottom: `4px double ${s.ink}`,
              textTransform: "uppercase",
            }}
          >
            {masthead}
          </div>
        </div>

        {/* Broadsheet Article Headline */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: compact ? 32 : 24,
            fontFamily: s.serifFont,
            fontSize: compact ? 48 : 40,
            fontWeight: 900,
            lineHeight: 1.14,
            color: s.ink,
            letterSpacing: -0.5,
          }}
        >
          {headline}
        </div>

        {/* Primary Excerpt with Organic Yellow Highlighter Pen Sweep */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: compact ? 28 : 22,
            fontFamily: s.serifFont,
            fontSize: compact ? 34 : 27,
            lineHeight: 1.56,
            color: "#26221E",
          }}
        >
          {excerptBefore && <span>{excerptBefore}</span>}
          {highlightedText && (
            <span
              style={{
                fontWeight: 900,
                color: s.ink,
                padding: "2px 6px",
                backgroundImage: `linear-gradient(90deg, ${s.highlighter} 0%, ${s.highlighter} 100%)`,
                backgroundRepeat: "no-repeat",
                backgroundSize: `${Math.round(hlSweep * 100)}% 88%`,
                backgroundPosition: "0 72%",
                boxDecorationBreak: "clone",
                WebkitBoxDecorationBreak: "clone",
              }}
            >
              {highlightedText}
            </span>
          )}
          {excerptAfter && <span>{excerptAfter}</span>}
        </div>

        {/* Hand-Penned Margin Notes (Zero Rounded Boxes!) */}
        {keypoints.length > 0 && (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              marginTop: compact ? 34 : 24,
              paddingTop: 18,
              borderTop: `1.5px solid rgba(28,25,23,0.28)`,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {keypoints.slice(0, 2).map((kp, i) => (
              <div
                key={i}
                style={{
                  fontFamily: V5_FONTS.sans,
                  fontSize: compact ? 22 : 18,
                  fontWeight: 700,
                  color: s.mutedInk,
                  display: "flex",
                  gap: 12,
                  lineHeight: 1.35,
                }}
              >
                <span style={{ color: s.accent, fontWeight: 900 }}>—</span>
                <span>{kp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
