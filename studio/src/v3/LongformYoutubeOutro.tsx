import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles, ScribbleDefs } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { ActiveEpisodeBundle } from "../types";
import { cleanViewerTitle } from "../v5/UnifiedBoOutroCard";

/**
 * 10-second (300 frames @ 30fps) YouTube End Screen Outro for 16:9 Long-form videos.
 * Full-bleed 1920x1080 warm Paper Zine frame with two exact 16:9 YouTube End Screen
 * video/playlist slots + circular Subscribe ring + smiling 1C v4.5 Professor Bull.
 */
export const LongformYoutubeOutro: React.FC<{ bundle: ActiveEpisodeBundle }> = ({ bundle }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const th = THEMES[bundle.theme] || THEMES["mind-lab"];
  const isEn = bundle.lang === "en" || bundle.channel === "mindbull";
  const brand = bundle.meta.brand || (isEn ? "MindBull" : "Bò Học Tâm Lý");
  const hudTitle = cleanViewerTitle(bundle.meta.hudTitle);

  const topIn = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const leftIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 135 } });
  const rightIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 135 } });
  const bullIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 130 } });
  const subPulse = 1 + Math.sin(frame * 0.16) * 0.03;

  const fadeOut = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderEndCardFrame = (title: string, badge: string, rotateDeg: number, progress: number, accent: string) => (
    <div
      style={{
        width: 610,
        transform: `translateY(${(1 - progress) * 28}px) scale(${0.95 + 0.05 * progress}) rotate(${rotateDeg}deg)`,
        opacity: progress,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          marginBottom: 14,
          padding: "7px 22px",
          borderRadius: 999,
          backgroundColor: accent,
          border: `3px solid ${PALETTE.ink}`,
          boxShadow: "3px 4px 0 rgba(35,33,31,0.16)",
          fontFamily: FONT_FAMILY,
          fontSize: 19,
          fontWeight: 800,
          color: accent === PALETTE.mustard ? PALETTE.ink : "#FFFFFF",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {badge}
      </div>

      <div
        style={{
          position: "relative",
          width: 590,
          height: 332,
          borderRadius: 16,
          backgroundColor: "rgba(252, 250, 245, 0.9)",
          border: `4.5px solid ${PALETTE.ink}`,
          boxShadow: "9px 12px 0 rgba(35,33,31,0.16)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -15,
            left: "50%",
            width: 118,
            height: 28,
            transform: "translateX(-50%) rotate(-2deg)",
            backgroundColor: PALETTE.tape,
          }}
        />
        <div
          style={{
            width: 544,
            height: 288,
            borderRadius: 12,
            border: `3px dashed ${PALETTE.inkSoft}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            padding: 20,
          }}
        >
          <div
            style={{
              width: 74,
              height: 52,
              borderRadius: 14,
              backgroundColor: PALETTE.sketchRed,
              border: `3.5px solid ${PALETTE.ink}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24">
              <polygon points="7,4 20,12 7,20" fill="#FFFFFF" />
            </svg>
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 25,
              fontWeight: 800,
              color: PALETTE.ink,
              textAlign: "center",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper, opacity: fadeOut, overflow: "hidden" }}>
      <FontStyles />
      <ScribbleDefs />

      {/* Full-bleed 1920x1080 Paper Zine dotted grid + soft corner watercolor washes + outer ink frame */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="outro-dot-grid" width="38" height="38" patternUnits="userSpaceOnUse">
            <circle cx="19" cy="19" r="1.8" fill="#D5CCB9" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill={PALETTE.paper} />
        <rect width="1920" height="1080" fill="url(#outro-dot-grid)" opacity={0.75} />
        <polygon points="0,0 440,0 0,320" fill="#DFECE8" opacity={0.62} />
        <polygon points="1920,1080 1440,1080 1920,700" fill="#F2DFB4" opacity={0.58} />
        <circle cx="1770" cy="165" r="88" fill="#F3D8D0" opacity={0.58} />
        <rect x="20" y="20" width="1880" height="1040" fill="none" stroke={PALETTE.ink} strokeWidth="3.2" />
      </svg>

      {/* Clean 16:9 Top HUD (sits cleanly above headline with ZERO overlap!) */}
      <div
        style={{
          position: "absolute",
          top: 38,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: hudTitle ? "space-between" : "flex-end",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        {hudTitle && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 22px",
              borderRadius: 12,
              backgroundColor: "#FFFDF9",
              border: `3px solid ${PALETTE.ink}`,
              boxShadow: "4px 4px 0 rgba(35,33,31,0.14)",
              fontFamily: FONT_FAMILY,
              fontSize: 22,
              fontWeight: 800,
              color: PALETTE.ink,
            }}
          >
            <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: th.accent || PALETTE.coral }} />
            <span>{hudTitle}</span>
          </div>
        )}
        <div
          style={{
            padding: "9px 24px",
            borderRadius: 12,
            backgroundColor: "#FFFDF9",
            border: `3px solid ${PALETTE.ink}`,
            boxShadow: "4px 4px 0 rgba(35,33,31,0.14)",
            fontFamily: FONT_FAMILY,
            fontSize: 22,
            fontWeight: 800,
            color: PALETTE.ink,
          }}
        >
          {brand}
        </div>
      </div>

      {/* Centered Headline with generous breathing room below Top HUD */}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 120,
          right: 120,
          textAlign: "center",
          transform: `translateY(${(1 - topIn) * 20}px)`,
          opacity: topIn,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 40,
            fontWeight: 800,
            color: PALETTE.ink,
            letterSpacing: "0.01em",
          }}
        >
          {isEn ? "THANK YOU FOR WATCHING · KEEP EXPLORING" : "CẢM ƠN BẠN ĐÃ LẮNG NGHE · XEM TIẾP TẬP KHÁC"}
        </div>
      </div>

      {/* Two YouTube End Screen 16:9 Video/Playlist Slots */}
      <div
        style={{
          position: "absolute",
          top: 196,
          left: 110,
          right: 110,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        {renderEndCardFrame(
          isEn ? "Watch Next Documentary" : "Tập tiếp theo dành cho bạn",
          isEn ? "NEXT EPISODE" : "XEM TIẾP NGAY",
          -0.8,
          leftIn,
          PALETTE.mustard
        )}
        {renderEndCardFrame(
          isEn ? "Full Psychology Playlist" : "Trọn bộ Series Tâm Lý Học",
          isEn ? "SERIES PLAYLIST" : "DANH SÁCH PHÁT",
          0.8,
          rightIn,
          PALETTE.teal
        )}
      </div>

      {/* Bottom Center: Professor Bull + Circular YouTube Subscribe Drop-Zone */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 78,
          transform: `translateY(${(1 - bullIn) * 28}px)`,
          opacity: bullIn,
        }}
      >
        <div style={{ position: "relative" }}>
          <svg
            width="320"
            height="320"
            viewBox="-160 -160 320 320"
            style={{ position: "absolute", left: -45, top: -24, zIndex: 1, pointerEvents: "none" }}
          >
            <circle cx="0" cy="0" r="136" fill="#F5E1D6" stroke="#C2B8A9" strokeWidth="3.5" strokeDasharray="10 9" />
          </svg>
          <div style={{ position: "relative", zIndex: 2 }}>
            <BullHost
              mood="excited"
              pose="present"
              prop="coffee"
              outfit={bundle.outfit}
              lookAt="right"
              mouthOpen={0.28 + Math.sin(frame * 0.2) * 0.12}
              scale={1.06}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: "50%",
              backgroundColor: "#FFFDF9",
              border: `4.5px solid ${PALETTE.ink}`,
              boxShadow: "7px 9px 0 rgba(35,33,31,0.16)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${subPulse})`,
            }}
          >
            <div
              style={{
                width: 178,
                height: 178,
                borderRadius: "50%",
                border: `3px dashed ${PALETTE.sketchRed}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: 14,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 22,
                  fontWeight: 800,
                  color: PALETTE.sketchRed,
                  textTransform: "uppercase",
                }}
              >
                {isEn ? "SUBSCRIBE" : "ĐĂNG KÝ"}
              </div>
              <div
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 20,
                  fontWeight: 800,
                  color: PALETTE.ink,
                  marginTop: 4,
                }}
              >
                {brand}
              </div>
            </div>
          </div>
          <div
            style={{
              padding: "8px 22px",
              borderRadius: 999,
              backgroundColor: "#FAF3E4",
              border: `3px solid ${PALETTE.ink}`,
              fontFamily: FONT_FAMILY,
              fontSize: 20,
              fontWeight: 800,
              color: PALETTE.inkSoft,
            }}
          >
            {isEn ? "Comment your thoughts below ↓" : "Bình luận suy nghĩ của bạn bên dưới nhé ↓"}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
