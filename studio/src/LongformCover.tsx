import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BullHost } from "./components/BullHost";
import { FontStyles, ScribbleDefs } from "./components/PaperElements";
import { FONT_FAMILY, PALETTE } from "./theme";
import { ActiveEpisodeBundle, BullMood } from "./types";
import { PaperCanvasV3, V3_COLORS } from "./v3/EditorialChrome";

/**
 * High-CTR YouTube 16:9 Thumbnail v3 (1920x1080)
 * Replaces the empty beige box with Rule-of-Thirds bold typography +
 * expressive BullHost + pinned archival visual + detective red arrow!
 */
export const LongformCover: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const m = bundle.meta;
  const photo = m.coverPhoto ? staticFile(m.coverPhoto) : null;
  const headline = (m.coverTitle || m.title || "BÒ HỌC TÂM LÝ").toUpperCase();
  const highlight = (m.coverHighlight || "").toUpperCase();

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      <PaperCanvasV3 theme={bundle.theme} isPortrait={false} />

      {/* Left 56%: High-Contrast Hook Typography */}
      <div
        style={{
          position: "absolute",
          left: 78,
          top: 76,
          bottom: 76,
          width: 1020,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        {/* Brand & Series Badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 10,
              background: V3_COLORS.red,
              color: "#FFF",
              fontFamily: FONT_FAMILY,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 2,
              border: `3.5px solid ${V3_COLORS.ink}`,
              boxShadow: "5px 6px 0 rgba(27,26,24,0.2)",
            }}
          >
            {m.episodeLabel || "BHTL"} · {m.brand.toUpperCase()}
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 24,
              fontWeight: 800,
              color: V3_COLORS.teal,
              letterSpacing: 1.8,
            }}
          >
            {m.coverKicker || m.series}
          </div>
        </div>

        {/* Giant 2-3 Line Clickable Hook */}
        <div>
          {highlight && (
            <div
              style={{
                display: "inline-block",
                padding: "8px 24px",
                marginBottom: 18,
                background: V3_COLORS.highlight,
                border: `4px solid ${V3_COLORS.ink}`,
                borderRadius: 12,
                boxShadow: "7px 8px 0 rgba(27,26,24,0.18)",
                fontFamily: FONT_FAMILY,
                fontSize: 82,
                fontWeight: 900,
                color: V3_COLORS.red,
                lineHeight: 1.02,
                transform: "rotate(-1.2deg)",
              }}
            >
              {highlight}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: highlight ? 86 : 104,
              fontWeight: 900,
              color: V3_COLORS.ink,
              lineHeight: 1.05,
              letterSpacing: -1,
            }}
          >
            {headline}
          </div>
        </div>

        {/* Bottom Credibility Strip */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 24px",
            borderRadius: 12,
            background: V3_COLORS.paperCard,
            border: `3.5px solid ${V3_COLORS.ink}`,
            boxShadow: "6px 8px 0 rgba(27,26,24,0.14)",
            width: "fit-content",
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 20, background: V3_COLORS.teal }} />
          <span
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 26,
              fontWeight: 800,
              color: V3_COLORS.ink,
            }}
          >
            {m.coverSub || m.subtitle || "Tâm lý học thực nghiệm & ảnh tư liệu gốc"}
          </span>
        </div>
      </div>

      {/* Right 44%: Archival Visual Card + Oversized Expressive BullHost (ZERO overlap!) */}
      <div
        style={{
          position: "absolute",
          right: 54,
          top: 56,
          bottom: 54,
          width: 820,
        }}
      >
        {/* Pinned Evidence Polaroid — fully visible top-right */}
        {photo && (
          <div
            style={{
              position: "absolute",
              right: 8,
              top: 14,
              width: 440,
              background: "#FFF",
              padding: "16px 16px 48px",
              border: `4.5px solid ${V3_COLORS.ink}`,
              boxShadow: "12px 16px 0 rgba(27,26,24,0.18)",
              transform: "rotate(2.6deg)",
              zIndex: 10,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -15,
                left: "50%",
                width: 118,
                height: 30,
                transform: "translateX(-50%) rotate(-3deg)",
                background: PALETTE.tape,
              }}
            />
            <Img
              src={photo}
              style={{
                width: "100%",
                height: 340,
                objectFit: "contain",
                background: "#F5F2EA",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: 14,
                right: 14,
                textAlign: "center",
                fontFamily: FONT_FAMILY,
                fontSize: 20,
                fontWeight: 900,
                color: V3_COLORS.ink,
              }}
            >
              {m.coverPhotoCaption || "THÍ NGHIỆM THẬT"}
            </div>
          </div>
        )}

        {/* Red Hand-Drawn Arrow pointing cleanly from Bull to Polaroid */}
        <svg
          width="170"
          height="120"
          viewBox="0 0 170 120"
          style={{ position: "absolute", left: 215, top: 185, zIndex: 15 }}
        >
          <path
            d="M 12 96 Q 70 28 148 34"
            fill="none"
            stroke={V3_COLORS.red}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 124 14 L 154 35 L 125 58"
            fill="none"
            stroke={V3_COLORS.red}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Expressive Oversized BullHost — cleanly positioned bottom-left of right pane */}
        <div
          style={{
            position: "absolute",
            left: -10,
            bottom: 12,
            zIndex: 20,
          }}
        >
          <BullHost
            mood={(m.coverMood || "shocked") as BullMood}
            pose="point_up"
            prop="magnifying_glass"
            outfit={bundle.outfit}
            lookAt="right"
            mouthOpen={0.45}
            scale={2.15}
          />
        </div>

        {/* Rubber Stamp — bottom-right below Polaroid */}
        {m.coverStamp && (
          <div
            style={{
              position: "absolute",
              right: 22,
              bottom: 68,
              zIndex: 25,
              padding: "12px 24px",
              border: `5px solid ${V3_COLORS.red}`,
              borderRadius: 10,
              background: "rgba(252,251,247,0.96)",
              color: V3_COLORS.red,
              fontFamily: FONT_FAMILY,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 2,
              transform: "rotate(-6deg)",
              boxShadow: "6px 8px 0 rgba(27,26,24,0.2)",
            }}
          >
            {m.coverStamp}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
