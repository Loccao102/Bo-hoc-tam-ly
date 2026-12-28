import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { UnifiedBoOutroCard } from "./UnifiedBoOutroCard";

export interface LikeSubscribeCtaV6Props {
  channelName: string;
  lang?: "vi" | "en";
  surface?: "dark" | "light";
  compact?: boolean;
  /** How many frames before the end of the video to show the CTA (default 135 = 4.5s at 30fps) */
  durationFrames?: number;
}

/**
 * Universal Animated End-of-Video CTA (delegates to UnifiedBoOutroCard compactOverlay mode).
 * Keeps 100% backward-compatible props across all channels while docking cleanly above
 * characters, center artwork, subtitles, and bottom-right mascots.
 */
export const LikeSubscribeCtaV6: React.FC<LikeSubscribeCtaV6Props> = ({
  channelName,
  lang = "vi",
  surface = "dark",
  compact = false,
  durationFrames: ctaDur = 135,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const startF = Math.max(0, durationInFrames - ctaDur);
  const localF = frame - startF;
  if (localF < 0) return null;

  const isLong = compact ? false : width > height;
  const exitOpacity = interpolate(localF, [ctaDur - 12, ctaDur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity: exitOpacity, pointerEvents: "none" }}>
      <UnifiedBoOutroCard
        channelName={channelName}
        lang={lang}
        variant={surface === "dark" ? "candle" : "zine"}
        isLong={isLong}
        compactOverlay={true}
        localStartFrame={startF}
      />
    </div>
  );
};
