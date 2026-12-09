import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

const TONE_MAP: Record<string, string> = {
  red: PALETTE.coral,
  teal: PALETTE.teal,
  gold: PALETTE.mustard,
  sage: PALETTE.sage,
};

export const KineticStatHero: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, theme, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme] || THEMES["mind-lab"];
  const props = beat.sceneProps || {};

  const accent = TONE_MAP[String(props.tone || "red")] || PALETTE.coral;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const ringProg = interpolate(frame, [4, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const countProg = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const targetNum = Number(props.statNumber);
  const hasNum = Number.isFinite(targetNum) && props.statNumber !== undefined && props.statNumber !== null && props.statNumber !== "";
  const decimals = Number(props.decimals || 0);
  const curNum = hasNum ? targetNum * (1 - Math.pow(1 - countProg, 3)) : 0;
  const formattedNum = hasNum
    ? decimals > 0
      ? curNum.toFixed(decimals).replace(".", ",")
      : Math.round(curNum).toLocaleString("vi-VN")
    : String(props.statValue || props.heroStat || "100%");

  const displayStat = hasNum
    ? `${props.statPrefix || ""}${formattedNum}${props.statSuffix || ""}`
    : formattedNum;

  const gaugePct = Math.max(12, Math.min(100, Number(props.ringPct || 86)));
  const R = 178;
  const C = 2 * Math.PI * R;
  const dashOffset = C * (1 - (gaugePct / 100) * ringProg);
  const pulse = 1 + Math.sin(frame * 0.14) * 0.018;

  const bullets: string[] = Array.isArray(props.bullets) ? props.bullets : [];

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
      <SectionHeadline headline={beat.headline} accentColor={accent} />

      <div
        style={{
          marginTop: 58,
          width: 960,
          transform: `translateY(${(1 - enter) * 26}px) scale(${0.95 + 0.05 * enter})`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={accent}
          pinStyle="tape"
          rotateDeg={-0.6}
          style={{
            padding: "30px 42px 32px 42px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: FONT_FAMILY,
          }}
        >
          {props.badge && (
            <div
              style={{
                backgroundColor: accent,
                color: "#FFF",
                fontSize: 20,
                fontWeight: 800,
                padding: "6px 18px",
                borderRadius: 6,
                letterSpacing: "0.04em",
                marginBottom: 14,
              }}
            >
              {props.badge}
            </div>
          )}

          {/* Animated Hand-Inked Circular Counter Ring */}
          <div
            style={{
              position: "relative",
              width: 420,
              height: 410,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pulse})`,
            }}
          >
            <svg width="420" height="410" viewBox="0 0 420 410" style={{ position: "absolute", inset: 0 }}>
              {/* Radiating kinetic ink ticks */}
              {Array.from({ length: 16 }).map((_, i) => {
                const ang = (i * 22.5 * Math.PI) / 180 + frame * 0.008;
                const r1 = 192;
                const r2 = i % 2 === 0 ? 204 : 199;
                return (
                  <line
                    key={i}
                    x1={210 + Math.cos(ang) * r1}
                    y1={205 + Math.sin(ang) * r1}
                    x2={210 + Math.cos(ang) * r2}
                    y2={205 + Math.sin(ang) * r2}
                    stroke={PALETTE.ink}
                    strokeWidth={i % 2 === 0 ? 3.5 : 2}
                    strokeLinecap="round"
                    opacity={0.35 + 0.35 * ringProg}
                  />
                );
              })}
              {/* Base dashed paper ring */}
              <circle
                cx="210"
                cy="205"
                r={R}
                fill="#FFFDF7"
                stroke="#DFD6C5"
                strokeWidth="18"
                strokeDasharray="10 8"
              />
              {/* Animated sweeping accent progress arc */}
              <circle
                cx="210"
                cy="205"
                r={R}
                fill="none"
                stroke={accent}
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 210 205)"
              />
              {/* Outer fine ink border */}
              <circle
                cx="210"
                cy="205"
                r={R + 11}
                fill="none"
                stroke={PALETTE.ink}
                strokeWidth="2.6"
                strokeDasharray="18 7 6 7"
                opacity={0.75}
              />
            </svg>

            <div style={{ textAlign: "center", zIndex: 2, padding: "0 18px", maxWidth: 310 }}>
              <div
                style={{
                  fontSize: displayStat.length >= 6 ? 64 : displayStat.length >= 5 ? 76 : 98,
                  fontWeight: 800,
                  color: accent,
                  lineHeight: 1.0,
                  letterSpacing: "-0.03em",
                  textShadow: "3px 3px 0px rgba(30,29,27,0.12)",
                }}
              >
                {displayStat}
              </div>
              {props.statUnit && (
                <div
                  style={{
                    fontSize: String(props.statUnit).length > 16 ? 21 : 26,
                    fontWeight: 800,
                    color: PALETTE.ink,
                    marginTop: 8,
                    lineHeight: 1.18,
                    letterSpacing: "0.02em",
                  }}
                >
                  {props.statUnit}
                </div>
              )}
            </div>
          </div>

          {props.subLabel && (
            <div
              style={{
                fontSize: 27,
                fontWeight: 800,
                color: PALETTE.ink,
                textAlign: "center",
                lineHeight: 1.32,
                marginTop: 10,
                maxWidth: 820,
              }}
            >
              {props.subLabel}
            </div>
          )}

          {bullets.length > 0 && (
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 20,
                paddingTop: 18,
                borderTop: "2px dashed #D6CCB9",
              }}
            >
              {bullets.slice(0, 3).map((b, idx) => {
                const bs = spring({
                  frame: Math.max(0, frame - 18 - idx * 8),
                  fps,
                  config: { damping: 16, stiffness: 170 },
                });
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      opacity: bs,
                      transform: `translateX(${(1 - bs) * 20}px)`,
                      fontSize: 22,
                      fontWeight: 700,
                      color: PALETTE.inkSoft,
                    }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: accent,
                        border: `2px solid ${PALETTE.ink}`,
                        flexShrink: 0,
                      }}
                    />
                    <span>{b}</span>
                  </div>
                );
              })}
            </div>
          )}

          {props.source && (
            <div
              style={{
                marginTop: 18,
                fontSize: 18,
                fontWeight: 700,
                color: th.secondary,
                textAlign: "center",
              }}
            >
              Nguồn: {props.source}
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
