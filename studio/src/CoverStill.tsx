import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BullHost } from "./components/BullHost";
import { FontStyles, ScribbleDefs } from "./components/PaperElements";
import { FONT_FAMILY, PALETTE } from "./theme";
import { ActiveEpisodeBundle, BullMood } from "./types";
import { PaperCanvasV3, V3_COLORS } from "./v3/EditorialChrome";

/**
 * High-CTR Vertical 9:16 Cover v3 (1080x1920)
 * Eliminates the 35% dead center whitespace from the old cover by making the
 * archival visual + BullHost a cohesive, high-impact magazine composition!
 */
export const CoverStill: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const m = bundle.meta;
  const photo = m.coverPhoto ? staticFile(m.coverPhoto) : null;
  const headline = (m.coverTitle || m.title || "BÒ HỌC TÂM LÝ").toUpperCase();
  const highlight = (m.coverHighlight || "").toUpperCase();

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      <PaperCanvasV3 theme={bundle.theme} isPortrait />

      {/* Top Series Pill */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            padding: "12px 30px",
            borderRadius: 999,
            background: V3_COLORS.paperCard,
            border: `3.5px solid ${V3_COLORS.ink}`,
            boxShadow: "5px 6px 0 rgba(27,26,24,0.16)",
            fontFamily: FONT_FAMILY,
            fontSize: 28,
            fontWeight: 900,
            color: V3_COLORS.ink,
            letterSpacing: 1.5,
          }}
        >
          ● {m.brand.toUpperCase()} · {m.episodeLabel || "SHORT"}
        </div>
      </div>

      {/* Main Bold Headline Card */}
      <div
        style={{
          position: "absolute",
          top: 235,
          left: 52,
          right: 52,
          padding: "36px 34px 32px",
          background: V3_COLORS.paperCard,
          border: `4.5px solid ${V3_COLORS.ink}`,
          borderRadius: 16,
          boxShadow: "12px 15px 0 rgba(27,26,24,0.16)",
          textAlign: "center",
          transform: "rotate(-0.8deg)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -16,
            left: "50%",
            width: 140,
            height: 30,
            transform: "translateX(-50%) rotate(1.5deg)",
            background: PALETTE.tape,
          }}
        />
        {highlight && (
          <div
            style={{
              display: "inline-block",
              padding: "6px 22px",
              marginBottom: 14,
              background: V3_COLORS.highlight,
              border: `3.5px solid ${V3_COLORS.ink}`,
              borderRadius: 10,
              fontFamily: FONT_FAMILY,
              fontSize: 66,
              fontWeight: 900,
              color: V3_COLORS.red,
              lineHeight: 1.05,
            }}
          >
            {highlight}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: highlight ? 66 : 74,
            fontWeight: 900,
            color: V3_COLORS.ink,
            lineHeight: 1.08,
          }}
        >
          {headline}
        </div>
        {m.subtitle && (
          <div
            style={{
              marginTop: 18,
              display: "inline-block",
              padding: "8px 22px",
              borderRadius: 8,
              background: V3_COLORS.teal,
              color: "#FFF",
              fontFamily: FONT_FAMILY,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            {m.subtitle}
          </div>
        )}
      </div>

      {/* Center-Stage Large Evidence Polaroid — clear of BullHost! */}
      {photo && (
        <div
          style={{
            position: "absolute",
            top: 710,
            right: 52,
            width: 540,
            background: "#FFF",
            padding: "16px 16px 50px",
            border: `4.5px solid ${V3_COLORS.ink}`,
            boxShadow: "12px 16px 0 rgba(27,26,24,0.18)",
            transform: "rotate(2.2deg)",
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -14,
              left: "50%",
              width: 120,
              height: 28,
              transform: "translateX(-50%) rotate(-3deg)",
              background: PALETTE.tape,
            }}
          />
          <Img
            src={photo}
            style={{
              width: "100%",
              height: 410,
              objectFit: "contain",
              background: "#F5F2EA",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 16,
              right: 16,
              textAlign: "center",
              fontFamily: FONT_FAMILY,
              fontSize: 21,
              fontWeight: 900,
              color: V3_COLORS.ink,
            }}
          >
            {m.coverPhotoCaption || m.subtitle || "THÍ NGHIỆM THẬT"}
          </div>
        </div>
      )}

      {/* Oversized BullHost Interacting with Evidence — cleanly bottom-left */}
      <div
        style={{
          position: "absolute",
          left: 24,
          bottom: 185,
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
          scale={2.0}
        />
      </div>

      {/* Rubber Stamp */}
      {m.coverStamp && (
        <div
          style={{
            position: "absolute",
            right: 56,
            bottom: 240,
            zIndex: 25,
            padding: "14px 26px",
            border: `5px solid ${V3_COLORS.red}`,
            borderRadius: 10,
            background: "rgba(252,251,247,0.96)",
            color: V3_COLORS.red,
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 2,
            transform: "rotate(-6deg)",
            boxShadow: "6px 8px 0 rgba(27,26,24,0.2)",
          }}
        >
          {m.coverStamp}
        </div>
      )}
    </AbsoluteFill>
  );
};
