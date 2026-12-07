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
    // Dark chalkboard hushed suspense mode with rising spotlight, tension bar & chalk headline
    const chalkPop = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
    const prog = Math.max(0, Math.min(1, frame / Math.max(1, beat.durationFrames - 1)));
    const buildScale = 0.96 + 0.06 * prog;
    const glowAlpha = 0.05 + 0.16 * Math.pow(prog, 1.8);
    const sparkFlash = interpolate(frame, [beat.durationFrames - 6, beat.durationFrames - 1], [0, 0.28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 64,
          right: 64,
          bottom: 400,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          transform: `scale(${buildScale})`,
        }}
      >
        {/* Rising warm golden spotlight halo syncing with the emotional audio swell */}
        <div
          style={{
            position: "absolute",
            width: 820,
            height: 820,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(242,200,100,${glowAlpha + sparkFlash}) 0%, rgba(242,200,100,0) 68%)`,
            pointerEvents: "none",
          }}
        />

        {beat.kicker && (
          <div
            style={{
              border: "2.6px dashed rgba(242,200,100,0.85)",
              borderRadius: 999,
              padding: "8px 26px",
              fontFamily: FONT_FAMILY,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: "#F2C864",
              opacity: chalkPop,
              transform: `translateY(${(1 - chalkPop) * -12}px)`,
              zIndex: 2,
            }}
          >
            {beat.kicker}
          </div>
        )}

        {beat.headline && (
          <div
            style={{
              maxWidth: 920,
              textAlign: "center",
              fontFamily: FONT_FAMILY,
              fontSize: beat.headline.length > 36 ? 46 : 54,
              fontWeight: 800,
              lineHeight: 1.2,
              color: "#F6F8FC",
              textShadow: `0 4px 24px rgba(242,200,100,${0.18 + 0.35 * prog})`,
              opacity: chalkPop,
              transform: `scale(${0.94 + 0.06 * chalkPop})`,
              zIndex: 2,
            }}
          >
            {beat.headline}
          </div>
        )}

        {/* Rising tension bar + 3 pulsing chalk dots building into the reveal chime */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, zIndex: 2 }}>
          <div style={{ width: 280, height: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
            <div style={{ width: `${Math.round(prog * 100)}%`, height: "100%", backgroundColor: "#F2C864", borderRadius: 999 }} />
          </div>
          <div style={{ display: "flex", gap: 44 }}>
            {[0, 1, 2].map((i) => {
              const op = 0.32 + 0.68 * Math.max(0, Math.sin(frame * 0.24 - i * 0.9));
              return (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: "#F2C864",
                    opacity: op,
                    transform: `scale(${1 + 0.25 * prog})`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div style={{ zIndex: 2 }}>
          <BullHost
            mood="thinking"
            pose="think_chin"
            prop="none"
            outfit={outfit}
            lookAt="audience"
            mouthOpen={0}
            chalkMode
            scale={1.24}
          />
        </div>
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
