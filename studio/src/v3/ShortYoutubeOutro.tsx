import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles, PaperBackground, PaperNote, ScribbleDefs, TopHud } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { ActiveEpisodeBundle } from "../types";
import { cleanViewerTitle } from "../v5/UnifiedBoOutroCard";

/**
 * 4-second (120 frames @ 30fps) Paper Zine YouTube CTA Outro for Long-form Derived Shorts.
 * Gives every sliced Short a crisp Opening -> Body -> Closing ("Xem tập full trên YouTube") arc.
 */
export const ShortYoutubeOutro: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const th = THEMES[bundle.theme] || THEMES["mind-lab"];
  const isEn = bundle.lang === "en" || bundle.channel === "mindbull";
  const isStandalone = bundle.format === "short";
  const brand = bundle.meta.brand || (isEn ? "MindBull" : "Bò Học Tâm Lý");
  const hudTitle = cleanViewerTitle(bundle.meta.hudTitle);
  const fullTitle = cleanViewerTitle(bundle.meta.title);
  const epLabel =
    cleanViewerTitle(bundle.meta.episodeLabel) ||
    (isEn ? (isStandalone ? "SHORT EPISODE" : "FULL EPISODE") : isStandalone ? "TẬP NGẮN" : "TẬP FULL");

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const bullIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 140 } });
  const ctaIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 13, stiffness: 165 } });
  const pulse = 1 + Math.sin(frame * 0.24) * 0.035;
  const arrowBounce = Math.sin(frame * 0.28) * 7;
  const fadeOut = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <FontStyles />
      <ScribbleDefs />
      <PaperBackground theme={bundle.theme} />
      <TopHud meta={bundle.meta} />

      {/* Centered YouTube Full-Episode CTA Card */}
      <div
        style={{
          position: "absolute",
          top: 210,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${(1 - cardIn) * 34}px) scale(${0.94 + 0.06 * cardIn})`,
          opacity: cardIn,
        }}
      >
        <PaperNote
          pinStyle="tape"
          topRuleColor={PALETTE.sketchRed}
          rotateDeg={-0.8}
          style={{ width: "100%", padding: "42px 44px 44px" }}
        >
          {/* Hand-inked YouTube Badge + Kicker */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 24 }}>
            <div
              style={{
                width: 86,
                height: 60,
                borderRadius: 16,
                backgroundColor: PALETTE.sketchRed,
                border: `4px solid ${PALETTE.ink}`,
                boxShadow: "4px 5px 0 rgba(35,33,31,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${pulse})`,
              }}
            >
              <svg width="30" height="30" viewBox="0 0 30 30">
                <polygon points="8,4 25,15 8,26" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 25,
                fontWeight: 800,
                color: PALETTE.sketchRed,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {isStandalone
                ? isEn
                  ? "DAILY PSYCHOLOGY INSIGHT"
                  : "MỖI NGÀY 1 SỰ THẬT TÂM LÝ!"
                : isEn
                  ? "THIS WAS JUST 1 CHAPTER!"
                  : "ĐÂY MỚI CHỈ LÀ 1 PHẦN NHỎ!"}
            </div>
          </div>

          {/* Main CTA Headline */}
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.15,
              textAlign: "center",
              color: PALETTE.ink,
              marginBottom: 26,
            }}
          >
            {isStandalone
              ? isEn
                ? "SUBSCRIBE & JOIN THE CONVERSATION"
                : "ĐĂNG KÝ KÊNH & BÌNH LUẬN NHÉ!"
              : isEn
                ? "WATCH THE FULL EPISODE ON YOUTUBE"
                : "XEM TẬP FULL TRÊN YOUTUBE"}
          </div>

          {/* Full Episode Title Box */}
          <div
            style={{
              backgroundColor: "#FAF3E4",
              border: `3.5px solid ${PALETTE.ink}`,
              borderRadius: 14,
              padding: "20px 26px",
              marginBottom: 28,
              boxShadow: "4px 5px 0 rgba(35,33,31,0.1)",
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "4px 14px",
                borderRadius: 6,
                backgroundColor: PALETTE.mustard,
                border: `2.5px solid ${PALETTE.ink}`,
                fontFamily: FONT_FAMILY,
                fontSize: 20,
                fontWeight: 800,
                color: PALETTE.ink,
                marginBottom: 10,
              }}
            >
              {epLabel}
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 29,
                fontWeight: 800,
                lineHeight: 1.32,
                color: PALETTE.ink,
              }}
            >
              {fullTitle}
            </div>
          </div>

          {/* Channel Search Pill */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              transform: `scale(${0.92 + 0.08 * ctaIn})`,
              opacity: ctaIn,
            }}
          >
            <div
              style={{
                padding: "16px 34px",
                borderRadius: 999,
                backgroundColor: PALETTE.teal,
                border: `4px solid ${PALETTE.ink}`,
                boxShadow: "5px 6px 0 rgba(35,33,31,0.2)",
                fontFamily: FONT_FAMILY,
                fontSize: 32,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: "0.02em",
              }}
            >
              {isStandalone
                ? isEn
                  ? `🔔  Subscribe: ${brand}`
                  : `🔔  Đăng ký kênh: ${brand}`
                : isEn
                  ? `▶  YouTube: ${brand}`
                  : `▶  YouTube: ${brand}`}
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 25,
                fontWeight: 700,
                color: PALETTE.inkSoft,
                transform: `translateY(${arrowBounce}px)`,
              }}
            >
              {isStandalone
                ? isEn
                  ? "Save & follow for the next psychology story ↓"
                  : "Lưu lại & bấm theo dõi để đón tập tâm lý tiếp theo ↓"
                : isEn
                  ? "Full documentary linked in description & pinned comment ↓"
                  : "Bấm vào kênh hoặc link ở bình luận ghim để xem trọn bộ ↓"}
            </div>
          </div>
        </PaperNote>
      </div>

      {/* Smiling Professor Bull pointing up toward the YouTube card */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${(1 - bullIn) * 40}px)`,
          opacity: bullIn,
        }}
      >
        <div style={{ position: "relative" }}>
          <svg
            width="460"
            height="460"
            viewBox="-230 -230 460 460"
            style={{ position: "absolute", left: -75, top: -35, zIndex: 1, pointerEvents: "none" }}
          >
            <circle cx="0" cy="0" r="185" fill="#F5E1D6" stroke="#C2B8A9" strokeWidth="4" strokeDasharray="12 10" />
          </svg>
          <div style={{ position: "relative", zIndex: 2 }}>
            <BullHost
              mood="excited"
              pose="point_up"
              prop="lightbulb"
              outfit={bundle.outfit}
              lookAt="up"
              mouthOpen={0.35 + Math.sin(frame * 0.25) * 0.15}
              scale={1.38}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
