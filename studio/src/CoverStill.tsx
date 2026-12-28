import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BullHost } from "./components/BullHost";
import { FontStyles, PaperBackground, PaperNote, ScribbleDefs } from "./components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "./theme";
import { ActiveEpisodeBundle, BullMood } from "./types";
import { cleanViewerTitle } from "./v5/UnifiedBoOutroCard";

/**
 * Authentic Paper Zine 9:16 Cover (1080x1920) featuring the rigged 1C Wax-Pencil Professor Bull.
 */
export const CoverStill: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const m = bundle.meta;
  const th = THEMES[bundle.theme] || THEMES["mind-lab"];
  const photo = m.coverPhoto ? staticFile(m.coverPhoto) : null;
  const headline = cleanViewerTitle(m.coverTitle || m.title || "BÒ HỌC TÂM LÝ").toUpperCase();
  const highlight = cleanViewerTitle(m.coverHighlight || "").toUpperCase();
  const epLabel = cleanViewerTitle(m.episodeLabel) || (bundle.lang === "en" ? "SHORT" : "TẬP NGẮN");

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />
      <PaperBackground theme={bundle.theme} />

      {/* Top Series Badge — exact tap08 hand-outlined zine tag */}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 28px",
            borderRadius: 12,
            backgroundColor: PALETTE.card,
            border: `3.4px solid ${PALETTE.ink}`,
            boxShadow: "5px 6px 0 rgba(35,33,31,0.16)",
            fontFamily: FONT_FAMILY,
            fontSize: 27,
            fontWeight: 800,
            color: PALETTE.ink,
            letterSpacing: "0.03em",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: PALETTE.coral,
              display: "inline-block",
            }}
          />
          {m.brand.toUpperCase()} · {epLabel}
        </div>
      </div>

      {/* Main Bold Taped Paper Note Headline */}
      <div
        style={{
          position: "absolute",
          top: 222,
          left: 52,
          right: 52,
          zIndex: 18,
        }}
      >
        <PaperNote
          topRuleColor={PALETTE.mustard}
          pinStyle="tape"
          rotateDeg={-0.9}
          style={{
            padding: "40px 38px 34px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {highlight && (
            <div
              style={{
                display: "inline-block",
                padding: "8px 26px",
                marginBottom: 16,
                backgroundColor: PALETTE.goldPop,
                border: `3.4px solid ${PALETTE.ink}`,
                borderRadius: 10,
                fontFamily: FONT_FAMILY,
                fontSize: 64,
                fontWeight: 800,
                color: PALETTE.sketchRed,
                lineHeight: 1.05,
                transform: "rotate(-1.2deg)",
              }}
            >
              {highlight}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: highlight ? 64 : 74,
              fontWeight: 800,
              color: PALETTE.ink,
              lineHeight: 1.1,
              letterSpacing: "-0.015em",
            }}
          >
            {headline}
          </div>
          <svg width="280" height="22" viewBox="0 0 280 22" style={{ marginTop: 14 }}>
            <path
              d="M 8 12 Q 74 5 142 12 T 272 10"
              fill="none"
              stroke={PALETTE.coral}
              strokeWidth="5.5"
              strokeLinecap="round"
              filter="url(#scribble-soft)"
            />
          </svg>
          {m.subtitle && (
            <div
              style={{
                marginTop: 14,
                display: "inline-block",
                padding: "8px 22px",
                borderRadius: 8,
                backgroundColor: th.secondary,
                color: "#FFF",
                fontFamily: FONT_FAMILY,
                fontSize: 25,
                fontWeight: 800,
              }}
            >
              {m.subtitle}
            </div>
          )}
        </PaperNote>
      </div>

      {/* Center Stage: Either Archival Photo + Side Bull OR Centered Giant 1C Wax-Pencil Bull with Blush Sunburst */}
      {photo ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 720,
              right: 52,
              width: 520,
              background: "#FFF",
              padding: "16px 16px 50px",
              border: `4px solid ${PALETTE.ink}`,
              boxShadow: "10px 14px 0 rgba(35,33,31,0.16)",
              transform: "rotate(2.2deg)",
              zIndex: 10,
            }}
          >
            <Img
              src={photo}
              style={{ width: "100%", height: 390, objectFit: "contain", background: "#F5F2EA" }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: 16,
                right: 16,
                textAlign: "center",
                fontFamily: FONT_FAMILY,
                fontSize: 20,
                fontWeight: 800,
                color: PALETTE.ink,
              }}
            >
              {m.coverPhotoCaption || m.subtitle || "TƯ LIỆU THẬT"}
            </div>
          </div>
          <div style={{ position: "absolute", left: 16, bottom: 205, zIndex: 20 }}>
            <BullHost
              mood={(m.coverMood || "shocked") as BullMood}
              pose="point_up"
              prop="magnifying_glass"
              outfit={bundle.outfit}
              lookAt="right"
              mouthOpen={0.42}
              scale={1.82}
            />
          </div>
        </>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 750,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 16,
          }}
        >
          {/* Warm blush editorial circle + sunburst behind giant 1C Bull */}
          <svg
            width="860"
            height="860"
            viewBox="-430 -430 860 860"
            style={{ position: "absolute", zIndex: 1, pointerEvents: "none" }}
          >
            <circle
              cx="0"
              cy="10"
              r="308"
              fill="#F5E1D6"
              stroke="#C2B8A9"
              strokeWidth="4.5"
              strokeDasharray="16 14"
            />
            <g stroke="#EBB12E" strokeWidth="7.5" strokeLinecap="round">
              {Array.from({ length: 12 }).map((_, i) => {
                const rad = ((i * 30 - 15) * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1={Math.cos(rad) * 324}
                    y1={10 + Math.sin(rad) * 324}
                    x2={Math.cos(rad) * 378}
                    y2={10 + Math.sin(rad) * 378}
                  />
                );
              })}
            </g>
          </svg>
          <div style={{ position: "relative", zIndex: 2 }}>
            <BullHost
              mood={(m.coverMood || "curious") as BullMood}
              pose="point_up"
              prop="lightbulb"
              outfit={bundle.outfit}
              lookAt="audience"
              mouthOpen={0.36}
              scale={1.98}
            />
          </div>
        </div>
      )}

      {/* Hand-inked Rubber Stamp */}
      {m.coverStamp && (
        <div
          style={{
            position: "absolute",
            right: 58,
            bottom: 196,
            zIndex: 25,
            padding: "12px 24px",
            border: `4.5px solid ${PALETTE.sketchRed}`,
            borderRadius: 10,
            backgroundColor: "rgba(252,251,247,0.96)",
            color: PALETTE.sketchRed,
            fontFamily: FONT_FAMILY,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.05em",
            transform: "rotate(-6deg)",
            boxShadow: "5px 6px 0 rgba(35,33,31,0.16)",
          }}
        >
          {m.coverStamp}
        </div>
      )}
    </AbsoluteFill>
  );
};
