import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { ArchivalPortrait, PaperNote } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const HostStage: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
  isFirstBeat?: boolean;
}> = ({ beat, theme, outfit, mouthOpen, isFirstBeat = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const isCloseup = beat.shot === "closeup";
  // Zero-fade scroll-stop Hook on Beat 0!
  const enter = isFirstBeat
    ? 1
    : spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const props = beat.sceneProps || {};
  const photo: string | undefined = props.photo || props.portrait;
  const photoCaption: string | undefined = props.photoCaption || props.portraitCaption;
  const swing = Math.sin(frame * 0.08) * 1.4;

  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 0,
        right: 0,
        bottom: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: isCloseup ? 48 : 42,
      }}
    >
      {/* Big Headline Paper Note */}
      <div
        style={{
          width: 970,
          transform: `translateY(${(1 - enter) * -28}px) scale(${0.95 + 0.05 * enter})`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={PALETTE.mustard}
          pinStyle="tape"
          rotateDeg={-0.9}
          style={{
            padding: "36px 46px 34px 46px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {beat.kicker && (
            <div
              style={{
                border: `2px solid ${th.secondary}`,
                borderRadius: 4,
                padding: "5px 16px",
                marginBottom: 16,
                fontFamily: FONT_FAMILY,
                fontSize: 22,
                fontWeight: 800,
                color: th.secondary,
                letterSpacing: "0.03em",
              }}
            >
              {beat.kicker}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: beat.headline.length > 34 ? 50 : 56,
              fontWeight: 800,
              color: PALETTE.ink,
              lineHeight: 1.15,
              letterSpacing: "-0.015em",
            }}
          >
            {beat.headline}
          </div>
          {/* Hand-drawn coral brush underline */}
          <svg width="260" height="22" viewBox="0 0 260 22" style={{ marginTop: 14 }}>
            <path
              d="M 8 12 Q 70 6 135 12 T 252 10"
              fill="none"
              stroke={PALETTE.coral}
              strokeWidth="5"
              strokeLinecap="round"
              filter="url(#scribble-soft)"
            />
          </svg>
        </PaperNote>
      </div>

      {/* BullHost (+ optional swinging Archival Polaroid beside MC!) */}
      <div
        style={{
          marginTop: isCloseup ? 10 : 18,
          width: 960,
          display: "flex",
          alignItems: "center",
          justifyContent: photo ? "space-evenly" : "center",
          gap: 24,
          transform: `scale(${0.92 + 0.08 * enter})`,
          opacity: enter,
        }}
      >
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={photo ? "right" : beat.lookAt}
          mouthOpen={mouthOpen}
          closeup={isCloseup && !photo}
          scale={photo ? 0.96 : isCloseup ? 1.1 : 1.15}
        />
        {photo && (
          <div style={{ transform: `rotate(${2.4 + swing}deg)` }}>
            <ArchivalPortrait
              src={photo}
              caption={photoCaption}
              width={360}
              height={320}
              rotateDeg={0}
              pin="tape"
            />
          </div>
        )}
      </div>
    </div>
  );
};
