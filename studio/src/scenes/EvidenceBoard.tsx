import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { ArchivalPortrait, PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const EvidenceBoard: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const yarnProg = interpolate(frame, [10, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scanX = Math.sin(frame * 0.06) * 42;
  const scanY = Math.cos(frame * 0.045) * 18;

  const photo1: string | undefined = props.photo || props.portrait;
  const caption1: string | undefined = props.photoCaption || props.portraitCaption;
  const photo2: string | undefined = props.photo2;
  const caption2: string | undefined = props.photo2Caption;
  const clues: Array<{ title: string; detail?: string }> = Array.isArray(props.clues) ? props.clues.slice(0, 3) : [];
  const hasTwo = Boolean(photo1 && photo2);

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
      <SectionHeadline headline={beat.headline} accentColor={PALETTE.coral} />

      <div
        style={{
          marginTop: 46,
          width: 970,
          transform: `translateY(${(1 - enter) * 24}px)`,
          opacity: enter,
        }}
      >
        <PaperNote
          kraft
          pinStyle="tape"
          rotateDeg={-0.5}
          style={{
            padding: "28px 28px 30px 28px",
            position: "relative",
            overflow: "hidden",
            fontFamily: FONT_FAMILY,
          }}
        >
          {/* Detective board header strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 18,
              paddingBottom: 12,
              borderBottom: "2px dashed rgba(30,29,27,0.22)",
            }}
          >
            <span
              style={{
                backgroundColor: PALETTE.ink,
                color: "#FFF",
                fontSize: 17,
                fontWeight: 800,
                padding: "5px 14px",
                borderRadius: 4,
                letterSpacing: "0.06em",
              }}
            >
              {props.boardTag || "HỒ SƠ TƯ LIỆU THỰC NGHIỆM"}
            </span>
            {props.yearBadge && (
              <span
                style={{
                  backgroundColor: PALETTE.coral,
                  color: "#FFF",
                  fontSize: 18,
                  fontWeight: 800,
                  padding: "4px 14px",
                  borderRadius: 4,
                }}
              >
                {props.yearBadge}
              </span>
            )}
          </div>

          {/* Photo Row + Animated Red Detective Yarn */}
          <div
            style={{
              position: "relative",
              display: "flex",
              justifyContent: hasTwo ? "space-around" : "center",
              alignItems: "center",
              gap: 24,
              padding: "6px 8px 18px 8px",
            }}
          >
            {/* Animated red yarn connecting photos / pins */}
            <svg
              width="910"
              height="360"
              viewBox="0 0 910 360"
              style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}
            >
              <path
                d={hasTwo ? "M 235 28 Q 455 160 675 34" : "M 90 190 Q 260 60 455 34 Q 650 60 820 190"}
                fill="none"
                stroke={PALETTE.coral}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="900"
                strokeDashoffset={900 * (1 - yarnProg)}
              />
              {/* Scanning magnifying glass ring */}
              <g transform={`translate(${455 + scanX}, ${175 + scanY})`} opacity={0.85 * enter}>
                <circle cx="0" cy="0" r="46" fill="rgba(255,253,245,0.22)" stroke={PALETTE.ink} strokeWidth="5" />
                <circle cx="0" cy="0" r="38" fill="none" stroke={PALETTE.mustard} strokeWidth="2.5" strokeDasharray="6 6" />
                <line x1="34" y1="34" x2="62" y2="62" stroke={PALETTE.ink} strokeWidth="9" strokeLinecap="round" />
              </g>
            </svg>

            {photo1 && (
              <ArchivalPortrait
                src={photo1}
                caption={caption1}
                width={hasTwo ? 365 : 520}
                height={hasTwo ? 280 : 320}
                rotateDeg={-2.2}
                pin="pin"
              />
            )}
            {photo2 && (
              <ArchivalPortrait
                src={photo2}
                caption={caption2}
                width={365}
                height={280}
                rotateDeg={2.0}
                pin="pin"
              />
            )}
          </div>

          {/* Pinned Yellow Sticky Clue Notes */}
          {clues.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 16,
                marginTop: 8,
                justifyContent: "space-between",
              }}
            >
              {clues.map((c, idx) => {
                const sp = spring({
                  frame: Math.max(0, frame - 14 - idx * 9),
                  fps,
                  config: { damping: 15, stiffness: 180 },
                });
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      backgroundColor: idx % 2 === 0 ? "#FFF5C2" : "#FCFBF7",
                      border: `2.5px solid ${PALETTE.ink}`,
                      borderRadius: 6,
                      padding: "16px 18px",
                      boxShadow: "4px 4px 0px rgba(30,29,27,0.16)",
                      transform: `rotate(${idx % 2 === 0 ? -1.1 : 1.0}deg) translateY(${(1 - sp) * 20}px)`,
                      opacity: sp,
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: PALETTE.coral, letterSpacing: "0.04em" }}>
                      MANH MỐI #{idx + 1}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: PALETTE.ink, marginTop: 4, lineHeight: 1.24 }}>
                      {c.title}
                    </div>
                    {c.detail && (
                      <div style={{ fontSize: 17, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 6, lineHeight: 1.3 }}>
                        {c.detail}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {props.source && (
            <div style={{ marginTop: 16, fontSize: 17, fontWeight: 700, color: PALETTE.inkSoft, textAlign: "center" }}>
              {props.source}
            </div>
          )}
        </PaperNote>
      </div>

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
    </div>
  );
};
