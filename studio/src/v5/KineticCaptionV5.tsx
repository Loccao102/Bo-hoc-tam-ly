import React from "react";
import { useCurrentFrame } from "remotion";
import { V5_FONTS } from "./fontsV5";

export interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface KineticCaptionV5Props {
  text?: string;
  wordTimings?: WordTiming[];
  highlightWords?: string[];
  durationFrames: number;
  accentColor: string;
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  compact?: boolean;
}

/**
 * Broadcast Word-Level Karaoke Kinetic Caption component for v6.
 * Uses exact Sherpa-ONNX / ASR wordTimings when provided, and smoothly falls back
 * to proportional word-by-word pacing + keyword emphasis pills.
 */
export const KineticCaptionV5: React.FC<KineticCaptionV5Props> = ({
  text,
  wordTimings,
  highlightWords = [],
  durationFrames,
  accentColor,
  bgColor = "rgba(15, 16, 20, 0.94)",
  borderColor = "rgba(255, 255, 255, 0.22)",
  textColor = "#F8FAFC",
  compact = true,
}) => {
  const frame = useCurrentFrame();
  if (!text || !text.trim()) return null;

  const words = text.trim().split(/\s+/);
  const chunkSize = compact ? 8 : 13;
  const chunks: Array<{ words: string[]; offset: number }> = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push({ words: words.slice(i, i + chunkSize), offset: i });
  }

  // Determine currently spoken global word index
  let activeGlobalIdx = 0;
  if (Array.isArray(wordTimings) && wordTimings.length > 0) {
    const hit = wordTimings.findIndex((wt) => frame >= wt.startFrame && frame <= wt.endFrame);
    activeGlobalIdx = hit >= 0 ? hit : Math.min(words.length - 1, Math.floor((frame / Math.max(1, durationFrames)) * words.length));
  } else {
    const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, durationFrames)));
    activeGlobalIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
  }

  const activeChunkIdx = Math.min(chunks.length - 1, Math.floor(activeGlobalIdx / chunkSize));
  const chunk = chunks[activeChunkIdx];
  const hlSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <div
      style={{
        backgroundColor: bgColor,
        border: `1.5px solid ${borderColor}`,
        borderTop: `3px solid ${accentColor}`,
        borderRadius: 14,
        padding: compact ? "16px 20px" : "14px 20px",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: compact ? "center" : "flex-start",
        gap: "6px 8px",
        lineHeight: 1.32,
        fontFamily: V5_FONTS.sans,
      }}
    >
      {chunk.words.map((word, idx) => {
        const globalIdx = chunk.offset + idx;
        const clean = word.replace(/[.,!?;:()""']/g, "").toLowerCase();
        const isCurrent = globalIdx === activeGlobalIdx;
        const isSpoken = globalIdx < activeGlobalIdx;
        const isKeyword = hlSet.has(clean) || /^\d+[\d.,%]*$/.test(clean);

        return (
          <span
            key={`${globalIdx}-${word}`}
            style={{
              fontSize: compact ? 26 : 21,
              fontWeight: isCurrent || isKeyword ? 900 : 700,
              color: isCurrent ? "#FFFFFF" : isKeyword ? "#FDE68A" : textColor,
              backgroundColor: isCurrent ? accentColor : isKeyword ? `${accentColor}30` : "transparent",
              padding: isCurrent || isKeyword ? "2px 8px" : "2px 1px",
              borderRadius: 7,
              opacity: isSpoken || isCurrent || isKeyword ? 1 : 0.72,
              transform: isCurrent ? "scale(1.06)" : "scale(1)",
              transition: "transform 80ms linear",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
