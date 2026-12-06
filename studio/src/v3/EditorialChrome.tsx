import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { FONT_FAMILY, PALETTE, STAMP_COLORS, THEMES } from "../theme";
import {
  BullMood,
  BullPose,
  BullProp,
  CaptionChunk,
  LookAt,
  OutfitId,
  StampTone,
  ThemeId,
} from "../types";

export const V3_COLORS = {
  paper: "#F4EEE1",
  paperCard: "#FCFBF7",
  kraft: "#EADFCB",
  ink: "#1B1A18",
  inkMuted: "#5B574E",
  red: "#C93B2F",
  teal: "#246B6D",
  gold: "#E8AE2A",
  highlight: "#F7D969",
  darkBg: "#16181D",
  darkCard: "#20232B",
  darkText: "#F5F2EA",
};

export const PaperCanvasV3: React.FC<{
  theme: ThemeId;
  dark?: boolean;
  isPortrait?: boolean;
}> = ({ theme, dark = false, isPortrait = false }) => {
  const th = THEMES[theme] || THEMES["mind-lab"];
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.018) * 6;

  if (dark) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: V3_COLORS.darkBg,
          backgroundImage:
            "radial-gradient(circle at 50% 42%, rgba(244, 206, 90, 0.07) 0%, rgba(10,12,16,0.45) 75%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: isPortrait ? 20 : 28,
            border: "2px solid rgba(255,255,255,0.12)",
            borderRadius: 16,
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: V3_COLORS.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.5px, transparent 1.5px)`,
        backgroundSize: isPortrait ? "34px 34px" : "40px 40px",
        overflow: "hidden",
      }}
    >
      {/* Warm paper editorial corner blocks */}
      <div
        style={{
          position: "absolute",
          top: -90,
          left: -70,
          width: isPortrait ? 380 : 520,
          height: isPortrait ? 340 : 380,
          borderRadius: "42%",
          background: th.blobTopLeft,
          opacity: 0.72,
          transform: `translateY(${drift * 0.4}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -110,
          right: -90,
          width: isPortrait ? 440 : 560,
          height: isPortrait ? 420 : 440,
          borderRadius: "48%",
          background: th.blobBottomRight,
          opacity: 0.75,
          transform: `translateY(${-drift * 0.5}px)`,
        }}
      />
      {/* Subtle outer frame */}
      <div
        style={{
          position: "absolute",
          inset: isPortrait ? 18 : 26,
          border: "2px solid rgba(27,26,24,0.14)",
          borderRadius: 14,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

export const CaptionsV3: React.FC<{
  chunks: CaptionChunk[];
  timeSec: number;
  dark?: boolean;
  isPortrait?: boolean;
}> = ({ chunks, timeSec, dark = false, isPortrait = false }) => {
  const active = chunks?.find(
    (c) => timeSec >= c.start - 0.04 && timeSec <= c.end + 0.06
  );
  if (!active || !active.words?.length) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: isPortrait ? "8px 10px" : "6px 8px",
        maxWidth: isPortrait ? 960 : 1480,
        padding: isPortrait ? "14px 24px" : "10px 26px",
        borderRadius: 16,
        background: dark ? "rgba(22,24,29,0.88)" : "rgba(252,251,247,0.95)",
        border: dark
          ? "2px solid rgba(255,255,255,0.18)"
          : `2.5px solid ${V3_COLORS.ink}`,
        boxShadow: dark
          ? "0 12px 32px rgba(0,0,0,0.45)"
          : "5px 7px 0 rgba(27,26,24,0.14)",
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = timeSec >= w.start - 0.02 && timeSec <= w.end + 0.04;
        const isSpoken = timeSec > w.end + 0.04;
        return (
          <span
            key={`${w.word}-${idx}`}
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: isPortrait ? 44 : 33,
              fontWeight: 800,
              lineHeight: 1.18,
              padding: isCurrent ? "2px 10px" : "2px 3px",
              borderRadius: 8,
              backgroundColor: isCurrent
                ? dark
                  ? V3_COLORS.red
                  : V3_COLORS.highlight
                : "transparent",
              color: dark
                ? isCurrent
                  ? "#FFFFFF"
                  : isSpoken
                  ? "#D8D4C9"
                  : "#F5F2EA"
                : isCurrent
                ? V3_COLORS.ink
                : isSpoken
                ? "#4E4B43"
                : V3_COLORS.ink,
              transform: isCurrent ? "scale(1.05)" : "scale(1)",
              transition: "transform 80ms ease-out",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

export const StampV3: React.FC<{
  label: string;
  tone?: StampTone;
  delayFrames: number;
  isPortrait?: boolean;
}> = ({ label, tone = "red", delayFrames, isPortrait = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delayFrames) return null;
  const local = frame - delayFrames;
  const slam = spring({
    frame: local,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });
  const col = STAMP_COLORS[tone] || STAMP_COLORS.red;
  const scale = interpolate(slam, [0, 1], [1.75, 1]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: isPortrait ? 395 : 184,
        left: isPortrait ? 48 : undefined,
        right: isPortrait ? undefined : 84,
        zIndex: 42,
        transform: `rotate(-5deg) scale(${scale})`,
        opacity: Math.min(1, slam * 1.4),
        padding: isPortrait ? "10px 22px" : "9px 22px",
        border: `4px solid ${col.border}`,
        borderRadius: 8,
        backgroundColor: col.bg,
        color: col.text,
        fontFamily: FONT_FAMILY,
        fontSize: isPortrait ? 24 : 22,
        fontWeight: 900,
        letterSpacing: 1.8,
        boxShadow: "4px 6px 0 rgba(27,26,24,0.16)",
      }}
    >
      {label}
    </div>
  );
};

export const BullPipBadgeV3: React.FC<{
  mood: BullMood;
  pose: BullPose;
  prop: BullProp;
  outfit: OutfitId;
  lookAt?: LookAt;
  mouthOpen: number;
  register?: string;
  size?: number;
}> = ({
  mood,
  pose,
  prop,
  outfit,
  lookAt = "right",
  mouthOpen,
  register = "casual",
  size = 196,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.08) * 3;
  const isRes = register === "research";
  const ring = isRes ? V3_COLORS.teal : V3_COLORS.red;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: "50%",
        background: isRes ? "#E4F0EE" : "#FAF3E4",
        border: `4px solid ${V3_COLORS.ink}`,
        boxShadow: `6px 8px 0 rgba(27,26,24,0.18), inset 0 0 0 5px ${ring}33`,
        overflow: "hidden",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <div style={{ transform: `translateY(${18 + bob}px)` }}>
        <BullHost
          mood={mood}
          pose={pose}
          prop={prop}
          outfit={outfit}
          lookAt={lookAt}
          mouthOpen={mouthOpen}
          scale={size / 235}
        />
      </div>
      {/* Masking tape piece on top */}
      <div
        style={{
          position: "absolute",
          top: -6,
          left: "50%",
          width: 66,
          height: 20,
          transform: "translateX(-50%) rotate(-4deg)",
          background: PALETTE.tape,
          border: "1px solid rgba(27,26,24,0.18)",
        }}
      />
    </div>
  );
};
