import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { ArchivalPortrait, PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const QuoteCard: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, theme, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const isCutaway = beat.shot === "cutaway";
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const hlReveal = interpolate(frame, [14, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const props = beat.sceneProps || {};
  const quote: string = props.quote || "";
  const highlight: string = props.highlight || "";

  const renderHighlightedQuote = () => {
    if (!highlight || !quote.includes(highlight)) return quote;
    const idx = quote.indexOf(highlight);
    const before = quote.slice(0, idx);
    const after = quote.slice(idx + highlight.length);
    return (
      <>
        {before}
        <span
          style={{
            background: `linear-gradient(180deg, transparent 42%, rgba(244, 182, 58, ${0.42 * hlReveal}) 42%)`,
            borderBottom: `4px solid rgba(212, 82, 67, ${0.85 * hlReveal})`,
            padding: "0 4px",
          }}
        >
          {highlight}
        </span>
        {after}
      </>
    );
  };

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
      <SectionHeadline headline={beat.headline} accentColor={th.secondary} />

      <div
        style={{
          marginTop: isCutaway ? 94 : 46,
          width: 960,
          transform: `translateY(${(1 - enter) * 24}px)`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={th.secondary}
          pinStyle="pin"
          pinColor={th.secondary}
          rotateDeg={-0.65}
          style={{
            padding: "36px 46px 36px 46px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {(props.portrait || props.photo) && (
            <ArchivalPortrait
              src={props.portrait || props.photo}
              caption={props.portraitCaption || props.photoCaption}
              objectPosition={props.portraitPos || "center 18%"}
              width={290}
              height={356}
              rotateDeg={-1.8}
              pin="tape"
            />
          )}

          <div
            style={{
              width: "100%",
              marginTop: 24,
              fontFamily: FONT_FAMILY,
              textAlign: "left",
            }}
          >
            <div style={{ fontSize: 54, fontWeight: 800, color: PALETTE.coral, lineHeight: 0.65, marginBottom: 14 }}>
              “
            </div>
            <div
              style={{
                fontSize: 33,
                fontWeight: 800,
                color: PALETTE.ink,
                lineHeight: 1.38,
              }}
            >
              {renderHighlightedQuote()}
            </div>

            <div
              style={{
                marginTop: 22,
                paddingTop: 16,
                borderTop: "1.8px dashed #C7BEAD",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: th.secondary }}>
                {props.author}
              </div>
              <div style={{ fontSize: 19, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 4 }}>
                {props.journal}
              </div>
            </div>
          </div>
        </PaperNote>
      </div>

      {isCutaway ? (
        <div style={{ position: "absolute", right: 54, bottom: -18, zIndex: 32 }}>
          <BullHost
            mood={beat.mood}
            pose={beat.pose}
            prop="none"
            outfit={outfit}
            lookAt={beat.lookAt}
            mouthOpen={mouthOpen}
            pip
          />
        </div>
      ) : (
        <div style={{ marginTop: 14 }}>
          <BullHost
            mood={beat.mood}
            pose={beat.pose}
            prop={beat.prop}
            outfit={outfit}
            lookAt={beat.lookAt}
            mouthOpen={mouthOpen}
            scale={0.95}
          />
        </div>
      )}
    </div>
  );
};
