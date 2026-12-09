import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

const BADGE_BG: Record<string, string> = {
  gold: "#E8A625",
  coral: "#D6493A",
  red: "#D6493A",
  teal: "#2C7A7B",
  muted: "#6E6A63",
  mint: "#2E7D4F",
  sage: "#2E7D4F",
};

export const ConceptDiagram: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};
  const isPositive = props.variant === "positive";
  const nodes: Array<{ label: string; sub: string; tone?: string }> = props.nodes || [];
  const headColor = isPositive ? PALETTE.sage : PALETTE.coral;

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
      <SectionHeadline headline={beat.headline} accentColor={headColor} textColor={headColor} />

      <div
        style={{
          marginTop: 58,
          width: 810,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {nodes.map((node, idx) => {
          const itemSpring = spring({
            frame: Math.max(0, frame - idx * 8),
            fps,
            config: { damping: 16, stiffness: 170 },
          });
          const badgeBg = BADGE_BG[node.tone || (isPositive ? "mint" : "coral")] || PALETTE.coral;
          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  width: "100%",
                  transform: `translateY(${(1 - itemSpring) * 20}px)`,
                  opacity: itemSpring,
                }}
              >
                <PaperNote
                  pinStyle="none"
                  rotateDeg={idx % 2 === 0 ? -0.7 : 0.7}
                  style={{
                    padding: "20px 28px",
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      backgroundColor: badgeBg,
                      border: `2.4px solid ${PALETTE.ink}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONT_FAMILY,
                      fontSize: 22,
                      fontWeight: 800,
                      color: "#FFF",
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div style={{ fontFamily: FONT_FAMILY }}>
                    <div style={{ fontSize: 26, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.25 }}>
                      {node.label}
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4, lineHeight: 1.3 }}>
                      {node.sub}
                    </div>
                  </div>
                </PaperNote>
              </div>
              {idx < nodes.length - 1 && (
                <div style={{ fontSize: 32, fontWeight: 800, color: PALETTE.ink, lineHeight: 0.9 }}>↓</div>
              )}
            </React.Fragment>
          );
        })}

        {isPositive && (
          <svg width="240" height="44" viewBox="0 0 240 44" style={{ marginTop: 10 }}>
            <circle cx="52" cy="22" r="14" fill="none" stroke={PALETTE.coral} strokeWidth="4" />
            <path d="M 46 14 C 54 8 64 16 58 26 C 52 32 42 26 46 18" fill="none" stroke={PALETTE.coral} strokeWidth="3.2" />
            <path d="M 88 22 L 150 22 M 140 13 L 152 22 L 140 31" fill="none" stroke={PALETTE.ink} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="188" cy="22" r="14" fill={PALETTE.teal} stroke={PALETTE.ink} strokeWidth="3.5" />
            <circle cx="188" cy="22" r="5" fill="#FCFBF7" />
          </svg>
        )}
      </div>

      <div style={{ marginTop: isPositive ? 8 : 26 }}>
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={beat.lookAt}
          mouthOpen={mouthOpen}
          scale={1.06}
        />
      </div>
    </div>
  );
};
