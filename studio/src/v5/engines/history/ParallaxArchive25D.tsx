import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { GeoMapV5 } from "../geo/GeoMapV5";
import { V5_FONTS } from "../../fontsV5";

export interface ParallaxArchive25DProps {
  src?: string;
  cutoutSrc?: string;
  headline: string;
  caption?: string;
  credit?: string;
  stylePreset?: "parchment" | "lacquer_history" | "dark_intel";
  /** Optional fallback geo coordinates if image asset is missing — prevents empty brown box */
  fallbackCenter?: [number, number];
  fallbackIsoCodes?: string[];
  compact?: boolean;
}

const resolveAsset = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

/**
 * 2.5D Parallax Archival Frame.
 * Supports background archival photo + optional rembg foreground cutout moving at 1.28x parallax speed.
 * Automatically falls back to GeoMapV5 when src is empty so no blank dark rectangle ever renders.
 */
export const ParallaxArchive25D: React.FC<ParallaxArchive25DProps> = ({
  src,
  cutoutSrc,
  headline,
  caption,
  credit,
  stylePreset = "parchment",
  fallbackCenter,
  fallbackIsoCodes,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const bgUrl = resolveAsset(src);
  const fgUrl = resolveAsset(cutoutSrc);

  if (!bgUrl) {
    return (
      <GeoMapV5
        stylePreset={stylePreset}
        regionTitle={headline}
        subtitle={credit || "CARTOGRAPHIC FALLBACK"}
        center={fallbackCenter || [105.85, 21.02]}
        highlightIsoCodes={fallbackIsoCodes || []}
        compact={compact}
      />
    );
  }

  const bgScale = interpolate(frame, [0, 150], [1.02, 1.11], { extrapolateRight: "clamp" });
  const bgPanX = interpolate(frame, [0, 150], [-14, 14], { extrapolateRight: "clamp" });
  const fgScale = interpolate(frame, [0, 150], [1.0, 1.16], { extrapolateRight: "clamp" });
  const fgPanX = interpolate(frame, [0, 150], [18, -18], { extrapolateRight: "clamp" });

  const isParchment = stylePreset === "parchment";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: isParchment ? "#E8E1D5" : "#1C1713",
        padding: compact ? 14 : 18,
        borderRadius: 12,
        border: `2px solid ${isParchment ? "#C5B9A0" : "rgba(217, 119, 6, 0.42)"}`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.58)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Masking tape corners for parchment dossier */}
      {isParchment && (
        <>
          <div style={{ position: "absolute", top: -10, left: 28, width: 70, height: 20, backgroundColor: "rgba(214, 192, 146, 0.85)", transform: "rotate(-5deg)", zIndex: 8 }} />
          <div style={{ position: "absolute", top: -10, right: 28, width: 70, height: 20, backgroundColor: "rgba(214, 192, 146, 0.85)", transform: "rotate(4deg)", zIndex: 8 }} />
        </>
      )}

      {/* 2.5D Layered Viewport */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: 8, backgroundColor: "#151210" }}>
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale}) translateX(${bgPanX}px)`,
            filter: fgUrl
              ? "sepia(0.28) brightness(0.72) contrast(1.08) blur(1.5px)"
              : "sepia(0.25) saturate(0.9) contrast(1.08)",
          }}
        />
        {fgUrl && (
          <Img
            src={fgUrl}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transform: `scale(${fgScale}) translateX(${fgPanX}px)`,
              filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.75))",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 45%, transparent 52%, rgba(0,0,0,0.52) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Caption & Attribution */}
      <div style={{ paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 15.5, fontWeight: 700, color: isParchment ? "#1C1917" : "#FEF3C7" }}>
          {caption || headline}
        </span>
        <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 0.8, color: isParchment ? "#DC2626" : "#F59E0B", flexShrink: 0 }}>
          {credit || "ARCHIVAL RECORD"}
        </span>
      </div>
    </div>
  );
};
