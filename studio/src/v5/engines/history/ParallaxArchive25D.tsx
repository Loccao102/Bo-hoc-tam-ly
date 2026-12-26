import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GeoMapV5 } from "../geo/GeoMapV5";
import { V5_FONTS } from "../../fontsV5";

export interface MarkerAnnotation {
  type: "circle" | "underline" | "arrow";
  x: number; // % 0..100
  y: number; // % 0..100
  r?: number; // px radius or width
  toX?: number;
  toY?: number;
  label?: string;
  color?: string;
}

export interface ParallaxArchive25DProps {
  src?: string;
  cutoutSrc?: string;
  depthText?: string;
  annotations?: MarkerAnnotation[];
  headline: string;
  caption?: string;
  credit?: string;
  stylePreset?: "parchment" | "lacquer_history" | "dark_intel" | "ocean_vn" | "lab_light" | "noir_biz";
  fallbackCenter?: [number, number];
  fallbackIsoCodes?: string[];
  portraitFrame?: boolean;
  compact?: boolean;
}

const resolveAsset = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

/**
 * 100% Full-Bleed Cinema Archival & 2.5D Magazine Depth Scene (v7).
 * Layers: [1] Full-bleed background photo (Ken Burns pan/zoom) ->
 *         [2] Giant Editorial Depth Display Typography passing BEHIND foreground cutout ->
 *         [3] Crisp transparent PNG subject cutout (`cutoutSrc`) with stronger 2.5D parallax ->
 *         [4] Hand-drawn SVG marker annotations + subtle 35mm organic film grain.
 */
export const ParallaxArchive25D: React.FC<ParallaxArchive25DProps> = ({
  src,
  cutoutSrc,
  depthText,
  annotations = [],
  headline,
  caption,
  credit,
  stylePreset = "parchment",
  fallbackCenter,
  fallbackIsoCodes,
  portraitFrame = false,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bgUrl = resolveAsset(src);
  const fgUrl = resolveAsset(cutoutSrc);

  if (!bgUrl && !fgUrl) {
    const defaultCenter: [number, number] =
      stylePreset === "lacquer_history" || stylePreset === "ocean_vn"
        ? [106.7, 20.9]
        : stylePreset === "dark_intel"
        ? [15.0, 38.0]
        : [33.7, 21.8];
    const safePreset =
      stylePreset === "lab_light" || stylePreset === "noir_biz" ? "dark_intel" : stylePreset;
    return (
      <GeoMapV5
        stylePreset={safePreset}
        regionTitle={headline}
        subtitle={credit || ""}
        center={fallbackCenter || defaultCenter}
        highlightIsoCodes={fallbackIsoCodes || []}
        compact={compact}
      />
    );
  }

  const bgScale = interpolate(frame, [0, 220], [1.02, 1.12], { extrapolateRight: "clamp" });
  const bgPanX = interpolate(frame, [0, 220], [-14, 14], { extrapolateRight: "clamp" });
  const fgScale = interpolate(frame, [0, 220], [1.0, 1.14], { extrapolateRight: "clamp" });
  const fgPanX = interpolate(frame, [0, 220], [18, -18], { extrapolateRight: "clamp" });
  const textRise = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 20, stiffness: 68 } });
  const drawMarker = interpolate(frame, [10, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const isLightLab = stylePreset === "lab_light";
  const isHistory = stylePreset === "lacquer_history" || stylePreset === "dark_intel";
  const primaryPhoto = bgUrl || fgUrl!;
  const useMuseumPortrait = portraitFrame && !compact && !fgUrl;
  const portraitScale = interpolate(frame, [0, 260], [1.0, 1.045], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: isLightLab ? "#EDF2F7" : "#0F0D0B",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Layer 1: Full-Bleed Real Photo / Archival Painting (or Dark Museum Bleed for Portrait Relics) */}
      <Img
        src={primaryPhoto}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: useMuseumPortrait ? "scale(1.18)" : `scale(${bgScale}) translateX(${bgPanX}px)`,
          filter: useMuseumPortrait
            ? "sepia(0.24) brightness(0.22) saturate(0.65) blur(26px)"
            : fgUrl
            ? isLightLab
              ? "brightness(0.68) contrast(1.06) blur(3.5px)"
              : isHistory
              ? "sepia(0.22) brightness(0.40) contrast(1.1) saturate(0.6) blur(3.2px)"
              : "brightness(0.36) contrast(1.1) saturate(0.55) blur(3.5px)"
            : isHistory
            ? "sepia(0.14) saturate(0.95) contrast(1.08) brightness(0.92)"
            : "contrast(1.06) saturate(1.02) brightness(0.94)",
        }}
      />

      {/* Museum Gallery Framed Portrait Relic (ZERO head-chopping or horizontal stretch for vertical archival photos!) */}
      {useMuseumPortrait && (
        <div
          style={{
            position: "absolute",
            top: 218,
            bottom: 224,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              height: "100%",
              padding: 10,
              borderRadius: 10,
              backgroundColor: "rgba(20, 14, 10, 0.92)",
              border: "2px solid rgba(212, 168, 83, 0.62)",
              boxShadow: "0 28px 70px rgba(0, 0, 0, 0.82), 0 0 0 1px rgba(255, 240, 200, 0.14) inset",
              overflow: "hidden",
              transform: `scale(${portraitScale})`,
            }}
          >
            <Img
              src={primaryPhoto}
              style={{
                height: "100%",
                width: "auto",
                display: "block",
                objectFit: "contain",
                borderRadius: 4,
                filter: isHistory ? "contrast(1.06) saturate(0.98)" : "contrast(1.04)",
              }}
            />
          </div>
        </div>
      )}

      {/* Soft Studio Rim Backlight Behind Subject Cutout */}
      {fgUrl && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: isLightLab
              ? "radial-gradient(circle at 50% 55%, rgba(255,255,255,0.45) 0%, transparent 62%)"
              : "radial-gradient(circle at 50% 56%, rgba(250,235,190,0.16) 0%, rgba(10,12,16,0.45) 68%)",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      )}

      {/* Layer 2: Giant 2.5D Magazine Typography Behind Subject Cutout */}
      {depthText && (compact || Boolean(fgUrl)) && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: compact ? "15.5%" : "11%",
            textAlign: "center",
            padding: "0 24px",
            zIndex: 2,
            opacity: textRise * 0.96,
            transform: `translateY(${interpolate(textRise, [0, 1], [28, 0])}px)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: V5_FONTS.serifEditorial,
              fontSize: compact ? (depthText.length > 10 ? 94 : 134) : 128,
              fontWeight: 800,
              fontStyle: "italic",
              lineHeight: 0.92,
              letterSpacing: -3,
              color: isLightLab ? "rgba(255, 255, 255, 0.95)" : "rgba(253, 224, 71, 0.96)",
              textShadow: isLightLab
                ? "0 8px 30px rgba(15,23,42,0.88), 0 2px 6px rgba(15,23,42,0.8)"
                : "0 10px 36px rgba(0,0,0,0.96), 0 2px 8px rgba(0,0,0,0.9)",
              textTransform: "uppercase",
            }}
          >
            {depthText}
          </div>
        </div>
      )}

      {/* Layer 3: Crisp Foreground Subject Cutout (passes IN FRONT of Layer 2 typography!) */}
      {fgUrl && (
        <Img
          src={fgUrl}
          style={{
            position: "absolute",
            left: "50%",
            bottom: compact ? 135 : 54,
            width: compact ? "92%" : "72%",
            height: compact ? "68%" : "82%",
            objectFit: "contain",
            transform: `translateX(calc(-50% + ${fgPanX}px)) scale(${fgScale})`,
            filter:
              "contrast(1.06) brightness(1.06) drop-shadow(0 0 3px rgba(255,255,255,0.44)) drop-shadow(0 28px 48px rgba(0,0,0,0.9))",
            zIndex: 4,
          }}
        />
      )}

      {/* Subtle Cinema Top & Bottom Scrim */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLightLab
            ? "linear-gradient(180deg, rgba(244,247,250,0.85) 0%, rgba(244,247,250,0.08) 26%, rgba(15,23,42,0.18) 65%, rgba(15,23,42,0.88) 100%)"
            : "linear-gradient(180deg, rgba(10,8,6,0.82) 0%, rgba(10,8,6,0.12) 28%, rgba(10,8,6,0.08) 64%, rgba(10,8,6,0.92) 100%)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Random floating circles are permanently disabled; only allow explicit directional arrows */}
      {annotations.some((a) => a.type === "arrow" && a.toX !== undefined && a.toY !== undefined) && (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 7, pointerEvents: "none" }}
        >
          {annotations
            .filter((ann) => ann.type === "arrow" && ann.toX !== undefined && ann.toY !== undefined)
            .map((ann, idx) => {
              const cx = ann.x * 10;
              const cy = ann.y * 10;
              const tx = (ann.toX as number) * 10;
              const ty = (ann.toY as number) * 10;
              const col = ann.color || "#F59E0B";
              const path = `M ${cx} ${cy} Q ${(cx + tx) / 2} ${Math.min(cy, ty) - 45} ${tx} ${ty}`;
              return (
                <path
                  key={idx}
                  d={path}
                  fill="none"
                  stroke={col}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeDasharray={700}
                  strokeDashoffset={700 * (1 - drawMarker)}
                />
              );
            })}
        </svg>
      )}

      {/* Subtle 35mm Organic Film Grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.045,
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.6) 0, transparent 2px), repeating-radial-gradient(circle at 80% 70%, rgba(0,0,0,0.6) 0, transparent 2px)",
          backgroundSize: "14px 14px",
          pointerEvents: "none",
          zIndex: 6,
        }}
      />

      {/* Clean Documentary Note (16:9 Long-form only — 9:16 Shorts stay uncluttered & mobile-readable!) */}
      {!compact && (caption || credit) && (
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 220,
            bottom: 140,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            borderLeft: `4px solid ${stylePreset === "ocean_vn" ? "#38BDF8" : "#E5B852"}`,
            paddingLeft: 16,
            zIndex: 9,
          }}
        >
          {caption && (
            <div
              style={{
                fontSize: 24,
                fontFamily: V5_FONTS.serifEditorial,
                fontWeight: 700,
                color: "#FAF6EE",
                lineHeight: 1.3,
                textShadow: "0 2px 14px rgba(0,0,0,0.96)",
              }}
            >
              {caption}
            </div>
          )}
          {credit && (
            <div
              style={{
                fontFamily: V5_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                color: "rgba(250, 246, 238, 0.84)",
                letterSpacing: 0.5,
                textShadow: "0 1px 8px rgba(0,0,0,0.95)",
              }}
            >
              {credit}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
