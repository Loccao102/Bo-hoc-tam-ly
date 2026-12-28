import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BullHost } from "./components/BullHost";
import { FontStyles, PaperNote, ScribbleDefs } from "./components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "./theme";
import { ActiveEpisodeBundle, BullMood } from "./types";
import { cleanViewerTitle } from "./v5/UnifiedBoOutroCard";

/**
 * Authentic Paper Zine 16:9 YouTube Thumbnail (1920x1080) with razor-sharp 1C v4.5 Professor Bull
 * + pinned authentic archival Polaroid + bold high-CTR typography!
 */
export const LongformCover: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const m = bundle.meta;
  const th = THEMES[bundle.theme] || THEMES["mind-lab"];
  const photo = m.coverPhoto ? staticFile(m.coverPhoto) : null;
  const headline = cleanViewerTitle(m.coverTitle || m.title || "BÒ HỌC TÂM LÝ").toUpperCase();
  const highlight = cleanViewerTitle(m.coverHighlight || "").toUpperCase();
  const cleanKicker = cleanViewerTitle(m.coverKicker || "");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: "38px 38px",
        overflow: "hidden",
      }}
    >
      <FontStyles />
      <ScribbleDefs />

      {/* Organic Paper Zine corner sweeps & crisp ink frame */}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d="M 0 0 L 460 0 Q 280 210 0 340 Z" fill={th.blobTopLeft} opacity={0.88} />
        <circle cx="1760" cy="180" r="110" fill={th.blobTopRight} opacity={0.9} />
        <path d="M 1920 680 Q 1630 855 1400 1080 L 1920 1080 Z" fill={th.blobBottomRight} opacity={0.88} />
        <path
          d="M 22 22 Q 960 18 1898 22 Q 1901 540 1898 1058 Q 960 1062 22 1058 Q 19 540 22 22 Z"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="3.2"
        />
      </svg>

      {/* Left 55%: Bold Taped Paper Note Headline Stack */}
      <div
        style={{
          position: "absolute",
          left: 68,
          top: 66,
          bottom: 66,
          width: 1020,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 12,
        }}
      >
        {/* Top Brand & Kicker Strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px",
              borderRadius: 12,
              backgroundColor: PALETTE.card,
              border: `3.4px solid ${PALETTE.ink}`,
              boxShadow: "5px 6px 0 rgba(35,33,31,0.16)",
              fontFamily: FONT_FAMILY,
              fontSize: 26,
              fontWeight: 800,
              color: PALETTE.ink,
            }}
          >
            <span style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: PALETTE.coral, display: "inline-block" }} />
            {m.brand.toUpperCase()}
          </div>
          {cleanKicker && (
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 24, fontWeight: 800, color: th.secondary, letterSpacing: "0.03em" }}>
              {cleanKicker}
            </div>
          )}
        </div>

        {/* Center Hero Paper Note */}
        <PaperNote topRuleColor={PALETTE.mustard} pinStyle="tape" rotateDeg={-0.8} style={{ padding: "40px 44px 36px" }}>
          {highlight && (
            <div
              style={{
                display: "inline-block",
                padding: "8px 26px",
                marginBottom: 18,
                backgroundColor: PALETTE.goldPop,
                border: `3.6px solid ${PALETTE.ink}`,
                borderRadius: 10,
                boxShadow: "6px 7px 0 rgba(35,33,31,0.16)",
                fontFamily: FONT_FAMILY,
                fontSize: 74,
                fontWeight: 800,
                color: PALETTE.sketchRed,
                lineHeight: 1.04,
                transform: "rotate(-1.2deg)",
              }}
            >
              {highlight}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: highlight ? 74 : 88,
              fontWeight: 800,
              color: PALETTE.ink,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            {headline}
          </div>
          <svg width="320" height="24" viewBox="0 0 320 24" style={{ marginTop: 18 }}>
            <path d="M 8 13 Q 88 5 168 13 T 312 11" fill="none" stroke={PALETTE.coral} strokeWidth="6" strokeLinecap="round" />
          </svg>
        </PaperNote>

        {/* Bottom Credibility Strip */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 26px",
            borderRadius: 12,
            backgroundColor: PALETTE.card,
            border: `3.2px solid ${PALETTE.ink}`,
            boxShadow: "5px 6px 0 rgba(35,33,31,0.14)",
            width: "fit-content",
            fontFamily: FONT_FAMILY,
            fontSize: 25,
            fontWeight: 800,
            color: PALETTE.ink,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: th.secondary, display: "inline-block" }} />
          {m.coverSub || m.subtitle}
        </div>
      </div>

      {/* Right 45%: Pinned Archival Evidence Polaroid + Giant Razor-Sharp 1C v4.5 Bull */}
      <div style={{ position: "absolute", right: 52, top: 48, bottom: 48, width: 790 }}>
        {photo && (
          <div
            style={{
              position: "absolute",
              right: 8,
              top: 12,
              width: 400,
              background: "#FFFDF9",
              padding: "16px 16px 50px",
              border: `4px solid ${PALETTE.ink}`,
              boxShadow: "10px 14px 0 rgba(35,33,31,0.16)",
              transform: "rotate(2.8deg)",
              zIndex: 8,
            }}
          >
            <div style={{ position: "absolute", top: -14, left: "50%", width: 112, height: 28, transform: "translateX(-50%) rotate(-3deg)", background: PALETTE.tape }} />
            <Img src={photo} style={{ width: "100%", height: 390, objectFit: "contain", background: "#F5F2EA" }} />
            <div style={{ position: "absolute", bottom: 10, left: 14, right: 14, textAlign: "center", fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 800, color: PALETTE.ink }}>
              {m.coverPhotoCaption || (bundle.lang === "en" ? "ARCHIVAL RECORD" : "TƯ LIỆU LƯU TRỮ")}
            </div>
          </div>
        )}

        {/* Warm Blush Halo behind giant 1C v4.5 Bull */}
        <div style={{ position: "absolute", left: photo ? -18 : 110, bottom: 26, zIndex: 14 }}>
          <svg width="560" height="560" viewBox="-280 -280 560 560" style={{ position: "absolute", left: -45, top: -20, zIndex: 1, pointerEvents: "none" }}>
            <circle cx="0" cy="0" r="220" fill="#F5E1D6" stroke="#C2B8A9" strokeWidth="4" strokeDasharray="14 12" />
          </svg>
          <div style={{ position: "relative", zIndex: 2 }}>
            <BullHost
              mood={(m.coverMood || "shocked") as BullMood}
              pose="point_up"
              prop="magnifying_glass"
              outfit={bundle.outfit}
              lookAt="right"
              mouthOpen={0.42}
              scale={1.65}
            />
          </div>
        </div>

        {/* Red Rubber Stamp */}
        {m.coverStamp && (
          <div
            style={{
              position: "absolute",
              right: 28,
              bottom: 34,
              zIndex: 20,
              padding: "12px 24px",
              border: `4.5px solid ${PALETTE.sketchRed}`,
              borderRadius: 10,
              backgroundColor: "rgba(252,251,247,0.96)",
              color: PALETTE.sketchRed,
              fontFamily: FONT_FAMILY,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "0.05em",
              transform: "rotate(-6deg)",
              boxShadow: "5px 6px 0 rgba(35,33,31,0.16)",
            }}
          >
            {m.coverStamp}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
