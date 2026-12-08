import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { ArchivalPortrait, PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const TimelineJourney: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, theme, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const milestones: Array<{
    year: string;
    title: string;
    desc: string;
    active?: boolean;
    portrait?: string;
    portraitPos?: string;
  }> = beat.sceneProps?.milestones || [];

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
      <SectionHeadline headline={beat.headline} accentColor={th.accent} />

      <div
        style={{
          position: "relative",
          marginTop: 46,
          width: 900,
          paddingLeft: 56,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Vertical coral rail */}
        <div
          style={{
            position: "absolute",
            left: 20,
            top: 24,
            bottom: 24,
            width: 5,
            backgroundColor: PALETTE.coral,
            borderRadius: 4,
          }}
        />

        {milestones.map((m, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 7),
            fps,
            config: { damping: 16, stiffness: 170 },
          });
          return (
            <div key={idx} style={{ position: "relative", opacity: s, transform: `translateX(${(1 - s) * 24}px)` }}>
              {/* Rail dot */}
              <div
                style={{
                  position: "absolute",
                  left: -46,
                  top: 32,
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: m.active ? PALETTE.coral : PALETTE.card,
                  border: `3px solid ${PALETTE.ink}`,
                }}
              />
              <PaperNote
                kraft={!m.active}
                topRuleColor={m.active ? PALETTE.coral : undefined}
                pinStyle="none"
                rotateDeg={idx % 2 === 0 ? -0.5 : 0.5}
                style={{
                  padding: "18px 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 18,
                  fontFamily: FONT_FAMILY,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 19, fontWeight: 800, color: PALETTE.coral }}>{m.year}</div>
                  <div style={{ fontSize: 25, fontWeight: 800, color: PALETTE.ink, marginTop: 2 }}>{m.title}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4, lineHeight: 1.3 }}>
                    {m.desc}
                  </div>
                </div>
                {m.portrait && (
                  <ArchivalPortrait
                    src={m.portrait}
                    objectPosition={m.portraitPos || "center 20%"}
                    width={118}
                    height={136}
                    rotateDeg={2}
                    pin="tape"
                  />
                )}
              </PaperNote>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 18 }}>
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={beat.lookAt}
          mouthOpen={mouthOpen}
          scale={0.96}
        />
      </div>
    </div>
  );
};
