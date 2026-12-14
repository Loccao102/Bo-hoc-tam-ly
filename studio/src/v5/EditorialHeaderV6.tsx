import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "./fontsV5";

export interface EditorialHeaderV6Props {
  brand: string;
  kicker?: string;
  headline: string;
  accentColor?: string;
  lightSurface?: boolean;
  variant?: "editorial" | "imperial";
  isLong: boolean;
}

const MINOR_WORDS = new Set([
  "of", "the", "and", "in", "on", "to", "a", "an", "for", "with", "at", "by",
  "của", "và", "ở", "tại", "vào", "ngay", "là", "cho", "từ", "với", "trong",
]);

function toMixedEditorial(raw: string): string {
  const t = (raw || "").trim();
  if (!t) return "";
  const isAllUpper = t === t.toUpperCase() && t !== t.toLowerCase();
  if (!isAllUpper) return t;
  return t
    .toLowerCase()
    .split(/\s+/)
    .map((w, idx) => {
      if (idx > 0 && MINOR_WORDS.has(w)) return w;
      if (/^km²$/i.test(w)) return "km²";
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function splitEditorialEmphasis(raw: string): { lead: string; accent: string } {
  const nice = toMixedEditorial(raw);
  const words = nice.split(/\s+/);
  if (words.length <= 3) return { lead: "", accent: nice };
  const splitAt = Math.max(1, words.length - (words.length >= 6 ? 3 : 2));
  return {
    lead: words.slice(0, splitAt).join(" "),
    accent: words.slice(splitAt).join(" "),
  };
}

/**
 * Option A — NYT Magazine / A24 Cinema Centered Editorial Header (Bộ 2 Newsreader + IBM Plex Mono).
 * Replaces shouting ALL-CAPS headers and AI HUD bars with refined Mixed-Case Serif + True Italic Gold emphasis.
 */
export const EditorialHeaderV6: React.FC<EditorialHeaderV6Props> = ({
  brand,
  kicker,
  headline,
  accentColor = "#F3C35A",
  lightSurface = false,
  variant = "editorial",
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isImperial = variant === "imperial";
  const enter = spring({
    frame,
    fps,
    config: isImperial ? { damping: 30, stiffness: 52 } : { damping: 22, stiffness: 80 },
  });
  const { lead, accent } = splitEditorialEmphasis(headline);
  const kickerShort = (kicker || "").split("·")[0].trim();

  const ink = lightSurface ? "#1A1714" : "#FAF6EE";
  const muted = lightSurface
    ? "rgba(26, 23, 20, 0.72)"
    : isImperial
    ? "rgba(229, 206, 158, 0.82)"
    : "rgba(250, 246, 238, 0.78)";
  const accentCol = lightSurface ? "#B45309" : isImperial ? "#D8A642" : accentColor;

  return (
    <div
      style={{
        position: "absolute",
        top: isLong ? 42 : isImperial ? 82 : 76,
        left: isLong ? 120 : 56,
        right: isLong ? 120 : 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        zIndex: 18,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [isImperial ? 8 : 12, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      {/* Centered Hairline Editorial / Imperial Chronicle Dateline */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: isImperial ? 12 : 14,
          fontFamily: V5_FONTS.mono,
          fontSize: isLong ? 13 : 13.5,
          fontWeight: 600,
          letterSpacing: isImperial ? 3.8 : 3.2,
          color: muted,
          textTransform: "uppercase",
          textShadow: lightSurface ? "none" : "0 2px 12px rgba(0,0,0,0.92)",
        }}
      >
        {isImperial && <span style={{ color: accentCol, fontSize: 10 }}>◆</span>}
        <span>{brand}</span>
        {kickerShort && (
          <>
            <span
              style={{
                width: isImperial ? 18 : 22,
                height: 1,
                backgroundColor: accentCol,
                display: "inline-block",
                opacity: 0.85,
              }}
            />
            <span style={{ color: accentCol }}>{kickerShort}</span>
          </>
        )}
        {isImperial && <span style={{ color: accentCol, fontSize: 10 }}>◆</span>}
      </div>

      {/* Mixed-Case Newsreader Serif + True Italic Emphasis */}
      <div
        style={{
          marginTop: isLong ? 14 : 20,
          fontFamily: V5_FONTS.serifEditorial,
          fontSize: isLong ? 50 : isImperial ? 55 : 54,
          fontWeight: isImperial ? 700 : 600,
          lineHeight: 1.12,
          color: ink,
          letterSpacing: isImperial ? -0.3 : -0.5,
          textShadow: lightSurface ? "none" : isImperial ? "0 8px 36px rgba(0,0,0,0.98)" : "0 6px 32px rgba(0,0,0,0.95)",
          maxWidth: isLong ? 1280 : 940,
        }}
      >
        {lead && <span>{lead} </span>}
        <span style={{ fontStyle: "italic", fontWeight: 700, color: accentCol }}>{accent}</span>
      </div>

      {/* Delicate Centered Accent Hairline (Imperial uses engraved rule + diamond) */}
      {isImperial ? (
        <div style={{ marginTop: isLong ? 16 : 20, display: "flex", alignItems: "center", gap: 12, opacity: 0.9 }}>
          <div style={{ width: 58, height: 1.5, background: `linear-gradient(90deg, transparent, ${accentCol})` }} />
          <div style={{ width: 6, height: 6, backgroundColor: accentCol, transform: "rotate(45deg)" }} />
          <div style={{ width: 58, height: 1.5, background: `linear-gradient(90deg, ${accentCol}, transparent)` }} />
        </div>
      ) : (
        <div style={{ marginTop: isLong ? 14 : 18, width: 52, height: 2, backgroundColor: accentCol, opacity: 0.85 }} />
      )}
    </div>
  );
};
