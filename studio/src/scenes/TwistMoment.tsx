import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const TwistMoment: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (beat.twistSilence) {
    // Dark chalkboard hushed suspense mode
    return (
      <div
        style={{
          position: "absolute",
          top: 360,
          left: 0,
          right: 0,
          bottom: 520,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        {/* 3 pulsing chalk dots */}
        <div style={{ display: "flex", gap: 44 }}>
          {[0, 1, 2].map((i) => {
            const op = 0.32 + 0.68 * Math.max(0, Math.sin(frame * 0.22 - i * 0.9));
            return (
              <div
                key={i}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: "#A9AEB8",
                  opacity: op,
                }}
              />
            );
          })}
        </div>

        <BullHost
          mood="thinking"
          pose="think_chin"
          prop="none"
          outfit={outfit}
          lookAt="audience"
          mouthOpen={0}
          chalkMode
          scale={1.32}
        />
      </div>
    );
  }

  // Twist Bloom Reveal!
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  const rayOpacity = interpolate(frame, [0, 12, 32], [0.95, 0.55, 0.25], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 390,
        left: 0,
        right: 0,
        bottom: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Headline strip note */}
      <div style={{ width: 950, transform: `scale(${0.92 + 0.08 * pop})`, opacity: pop }}>
        <PaperNote
          topRuleColor={PALETTE.mustard}
          pinStyle="tape"
          rotateDeg={-0.7}
          style={{
            padding: "24px 36px",
            textAlign: "center",
            fontFamily: FONT_FAMILY,
          }}
        >
          <div style={{ fontSize: beat.headline.length > 34 ? 42 : 48, fontWeight: 800, color: PALETTE.ink }}>
            {beat.headline}
          </div>
        </PaperNote>
      </div>

      {/* Sunburst + BullHost with Lightbulb */}
      <div style={{ position: "relative", marginTop: 64, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <svg
          width="760"
          height="520"
          viewBox="-380 -260 760 520"
          style={{ position: "absolute", pointerEvents: "none", opacity: rayOpacity }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * 140}
                y1={Math.sin(ang) * 140}
                x2={Math.cos(ang) * 340}
                y2={Math.sin(ang) * 340}
                stroke="#F2C864"
                strokeWidth="7"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div style={{ transform: `scale(${0.86 + 0.14 * pop})` }}>
          <BullHost
            mood={beat.mood}
            pose={beat.pose}
            prop={beat.prop || "lightbulb"}
            outfit={outfit}
            lookAt="audience"
            mouthOpen={mouthOpen}
            scale={1.34}
          />
        </div>
      </div>
    </div>
  );
};
