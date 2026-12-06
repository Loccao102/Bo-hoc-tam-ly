import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const SplitCompare: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const slashProg = interpolate(frame, [14, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const props = beat.sceneProps || {};

  return (
    <div
      style={{
        position: "absolute",
        top: 188,
        left: 0,
        right: 0,
        bottom: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <SectionHeadline headline={beat.headline} accentColor={PALETTE.mustard} />

      <div
        style={{
          marginTop: 112,
          width: 980,
          display: "flex",
          justifyContent: "space-between",
          gap: 24,
          transform: `translateY(${(1 - enter) * 24}px)`,
          opacity: enter,
        }}
      >
        {/* Left Card (Misconception / Bad) */}
        <div style={{ flex: 1, position: "relative" }}>
          <PaperNote
            kraft
            pinStyle="tape"
            rotateDeg={-1.1}
            style={{
              minHeight: 224,
              padding: "36px 26px 28px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: FONT_FAMILY,
            }}
          >
            <div style={{ fontSize: 31, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>
              {props.leftTitle}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: PALETTE.inkSoft, marginTop: 12, lineHeight: 1.35 }}>
              {props.leftSub}
            </div>

            {props.leftBad && (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 420 200"
                style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
              >
                <line
                  x1="60"
                  y1="62"
                  x2={60 + 300 * slashProg}
                  y2={62 + 76 * slashProg}
                  stroke={PALETTE.coral}
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity={0.85}
                />
                <line
                  x1="360"
                  y1="62"
                  x2={360 - 300 * Math.max(0, (slashProg - 0.35) / 0.65)}
                  y2={62 + 76 * Math.max(0, (slashProg - 0.35) / 0.65)}
                  stroke={PALETTE.coral}
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity={slashProg > 0.35 ? 0.85 : 0}
                />
              </svg>
            )}
          </PaperNote>
        </div>

        {/* Right Card (Truth / Better) */}
        <div style={{ flex: 1 }}>
          <PaperNote
            topRuleColor={PALETTE.sage}
            pinStyle="pin"
            pinColor={PALETTE.sage}
            rotateDeg={1.0}
            style={{
              minHeight: 224,
              padding: "24px 26px 28px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: FONT_FAMILY,
            }}
          >
            {props.rightBadge && (
              <div
                style={{
                  backgroundColor: PALETTE.sage,
                  color: "#FFF",
                  fontSize: 17,
                  fontWeight: 800,
                  padding: "5px 16px",
                  borderRadius: 6,
                  marginBottom: 14,
                  letterSpacing: "0.02em",
                }}
              >
                ✓ {props.rightBadge}
              </div>
            )}
            <div style={{ fontSize: 31, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2 }}>
              {props.rightTitle}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: PALETTE.teal, marginTop: 10, lineHeight: 1.35 }}>
              {props.rightSub}
            </div>
          </PaperNote>
        </div>
      </div>

      <div style={{ marginTop: 56 }}>
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={beat.lookAt}
          mouthOpen={mouthOpen}
          scale={1.15}
        />
      </div>
    </div>
  );
};
