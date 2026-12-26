import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "./fontsV5";

export interface LikeSubscribeCtaV6Props {
  channelName: string;
  lang?: "vi" | "en";
  surface?: "dark" | "light";
  compact?: boolean;
  /** How many frames before the end of the video to show the CTA (default 135 = 4.5s at 30fps) */
  durationFrames?: number;
}

/**
 * Universal Animated "Hãy Like & Subscribe" End-of-Video CTA Pill (v6).
 * Auto-triggers during the final 4.5 seconds of EVERY channel (9:16 & 16:9),
 * sits cleanly above subtitles & mascot safe zones, and adapts to light/dark channel themes.
 */
export const LikeSubscribeCtaV6: React.FC<LikeSubscribeCtaV6Props> = ({
  channelName,
  lang = "vi",
  surface = "dark",
  compact = false,
  durationFrames: ctaDur = 135,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const startF = Math.max(0, durationInFrames - ctaDur);
  const localF = frame - startF;
  if (localF < 0) return null;

  const enter = spring({ frame: localF, fps, config: { damping: 16, stiffness: 130 } });
  const exitOpacity = interpolate(localF, [ctaDur - 12, ctaDur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Staggered interactive click animations: Like @ +26f, Subscribe @ +56f
  const liked = localF >= 26;
  const subbed = localF >= 56;
  const likeBounce = liked
    ? spring({ frame: localF - 26, fps, config: { damping: 10, stiffness: 240 } })
    : 0;
  const subBounce = subbed
    ? spring({ frame: localF - 56, fps, config: { damping: 10, stiffness: 240 } })
    : 0;
  const bellSwing = subbed
    ? Math.sin((localF - 56) * 0.55) * Math.exp(-(localF - 56) * 0.06) * 18
    : 0;

  const isLight = surface === "light";
  const bg = isLight ? "rgba(255, 255, 255, 0.96)" : "rgba(12, 18, 28, 0.92)";
  const border = isLight ? "1.5px solid rgba(15, 23, 42, 0.12)" : "1.5px solid rgba(255, 255, 255, 0.16)";
  const shadow = isLight
    ? "0 18px 40px -10px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(15, 23, 42, 0.08)"
    : "0 20px 44px rgba(0, 0, 0, 0.55)";
  const titleColor = isLight ? "#0F172A" : "#F8FAFC";
  const subColor = isLight ? "#64748B" : "#94A3B8";

  const headline = lang === "en" ? "LIKE & SUBSCRIBE" : "HÃY LIKE & SUBSCRIBE";
  const likeText = lang === "en" ? (liked ? "LIKED" : "LIKE") : liked ? "ĐÃ LIKE" : "LIKE";
  const subText =
    lang === "en"
      ? subbed
        ? "SUBSCRIBED"
        : "SUBSCRIBE"
      : subbed
      ? "ĐÃ ĐĂNG KÝ"
      : "SUBSCRIBE";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: compact ? 372 : 242,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 45,
        opacity: enter * exitOpacity,
        transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
        fontFamily: V5_FONTS.sans,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: compact ? "column" : "row",
          alignItems: "center",
          gap: compact ? 14 : 22,
          padding: compact ? "16px 26px" : "14px 26px",
          borderRadius: 999,
          backgroundColor: bg,
          border,
          boxShadow: shadow,
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Channel Prompt */}
        <div style={{ textAlign: compact ? "center" : "left", paddingLeft: compact ? 0 : 6 }}>
          <div
            style={{
              fontSize: compact ? 15 : 14,
              fontWeight: 900,
              letterSpacing: 1.4,
              color: "#E11D48",
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: compact ? 20 : 18,
              fontWeight: 800,
              color: titleColor,
              lineHeight: 1.15,
              marginTop: 2,
            }}
          >
            {channelName}
          </div>
        </div>

        {/* Interactive Buttons Row */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Like Button */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: compact ? "10px 20px" : "10px 18px",
              borderRadius: 999,
              backgroundColor: liked
                ? "#0284C7"
                : isLight
                ? "#F1F5F9"
                : "rgba(255, 255, 255, 0.10)",
              color: liked ? "#FFFFFF" : titleColor,
              fontSize: compact ? 18 : 16,
              fontWeight: 900,
              letterSpacing: 0.4,
              transform: `scale(${1 + Math.sin(likeBounce * Math.PI) * 0.12})`,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3m7-2V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"
                fill={liked ? "#FFFFFF" : "none"}
                stroke={liked ? "#FFFFFF" : "currentColor"}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{likeText}</span>
          </div>

          {/* Subscribe + Ringing Bell Button */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: compact ? "10px 22px" : "10px 20px",
              borderRadius: 999,
              backgroundColor: subbed
                ? isLight
                  ? "#0F172A"
                  : "#1E293B"
                : "#E11D48",
              border: subbed ? `1.5px solid ${subColor}` : "1.5px solid transparent",
              color: "#FFFFFF",
              fontSize: compact ? 18 : 16,
              fontWeight: 900,
              letterSpacing: 0.5,
              transform: `scale(${1 + Math.sin(subBounce * Math.PI) * 0.12})`,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              style={{ transform: `rotate(${bellSwing}deg)`, transformOrigin: "12px 4px" }}
            >
              <path
                d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"
                fill={subbed ? "#FBBF24" : "none"}
                stroke={subbed ? "#FBBF24" : "#FFFFFF"}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{subText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
