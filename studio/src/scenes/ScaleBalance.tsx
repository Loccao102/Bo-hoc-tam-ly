import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const ScaleBalance: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};
  const mode = String(props.mode || "seesaw"); // "seesaw" | "gauge"
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });

  // Seesaw physics angle
  const heavySide = props.heavySide === "left" ? "left" : "right";
  const targetTilt = heavySide === "left" ? -12 : 12;
  const tiltSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 9, stiffness: 110 },
  });
  const sway = Math.sin(frame * 0.08) * 1.4;
  const beamDeg = targetTilt * tiltSpring + sway;

  // Gauge needle sweep
  const needlePct = Math.max(5, Math.min(98, Number(props.needlePct ?? props.gaugePct ?? 88)));
  const sweep = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 11, stiffness: 120 },
  });
  const jitter = needlePct >= 75 ? Math.sin(frame * 0.7) * 1.8 : 0;
  const needleDeg = -90 + (needlePct / 100) * 180 * sweep + jitter;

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
          marginTop: 52,
          width: 960,
          transform: `translateY(${(1 - enter) * 24}px)`,
          opacity: enter,
        }}
      >
        <PaperNote
          topRuleColor={PALETTE.teal}
          pinStyle="tape"
          rotateDeg={0.5}
          style={{
            padding: "26px 32px 28px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: FONT_FAMILY,
          }}
        >
          {mode === "gauge" ? (
            <>
              <svg width="860" height="390" viewBox="0 0 860 390" style={{ overflow: "visible" }}>
                {/* Colored Gauge Arcs (Teal -> Mustard -> Coral Red) */}
                <path d="M 150 310 A 280 280 0 0 1 320 55" fill="none" stroke={PALETTE.teal} strokeWidth="38" strokeLinecap="round" />
                <path d="M 332 50 A 280 280 0 0 1 528 50" fill="none" stroke={PALETTE.mustard} strokeWidth="38" />
                <path d="M 540 55 A 280 280 0 0 1 710 310" fill="none" stroke={PALETTE.coral} strokeWidth="38" strokeLinecap="round" />
                {/* Hand-drawn outer rim */}
                <path d="M 130 312 A 300 300 0 0 1 730 312" fill="none" stroke={PALETTE.ink} strokeWidth="3.5" strokeDasharray="16 8" />
                {/* Tick marks */}
                {[-90, -60, -30, 0, 30, 60, 90].map((deg, idx) => {
                  const rad = ((deg - 90) * Math.PI) / 180;
                  return (
                    <line
                      key={idx}
                      x1={430 + Math.cos(rad) * 238}
                      y1={310 + Math.sin(rad) * 238}
                      x2={430 + Math.cos(rad) * 260}
                      y2={310 + Math.sin(rad) * 260}
                      stroke={PALETTE.ink}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Low / High labels */}
                <text x="165" y="362" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontWeight="800" fontSize="19">
                  {props.lowLabel || props.leftLabel || "THẤP"}
                </text>
                <text x="695" y="362" textAnchor="middle" fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontWeight="800" fontSize="19">
                  {props.highLabel || props.rightLabel || "BÁO ĐỘNG ĐỎ"}
                </text>

                {/* Animated Needle */}
                <g transform={`translate(430, 310) rotate(${needleDeg})`}>
                  <polygon points="-10,12 10,12 3,-228 -3,-228" fill={PALETTE.ink} />
                  <circle cx="0" cy="-212" r="9" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.5" />
                </g>
                <circle cx="430" cy="310" r="26" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="4" />
                <circle cx="430" cy="310" r="10" fill={PALETTE.ink} />
              </svg>

              <div
                style={{
                  backgroundColor: PALETTE.coral,
                  color: "#FFF",
                  fontSize: 28,
                  fontWeight: 800,
                  padding: "10px 28px",
                  borderRadius: 8,
                  border: `3px solid ${PALETTE.ink}`,
                  marginTop: 6,
                }}
              >
                {props.dialLabel || props.gaugeLabel || "CẢNH BÁO TÂM LÝ"}
              </div>
              {props.callout && (
                <div style={{ fontSize: 23, fontWeight: 700, color: PALETTE.inkSoft, textAlign: "center", marginTop: 14, lineHeight: 1.35, maxWidth: 800 }}>
                  {props.callout}
                </div>
              )}
            </>
          ) : (
            <>
              <svg width="860" height="430" viewBox="0 0 860 430" style={{ overflow: "visible" }}>
                {/* Fulcrum triangle */}
                <polygon points="430,248 378,365 482,365" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="4" strokeLinejoin="round" />
                <rect x="330" y="365" width="200" height="22" rx="6" fill={PALETTE.ink} />

                {/* Tilting Balance Beam + Pans */}
                <g transform={`translate(430, 248) rotate(${beamDeg})`}>
                  <rect x="-335" y="-12" width="670" height="24" rx="10" fill={PALETTE.ink} />
                  <circle cx="0" cy="0" r="16" fill="#FCFBF7" stroke={PALETTE.ink} strokeWidth="4" />

                  {/* Left Pan & Weight Box */}
                  <g transform={`translate(-250, -14) rotate(${-beamDeg * 0.35})`}>
                    <rect
                      x="-152"
                      y={heavySide === "left" ? -166 : -144}
                      width="304"
                      height={heavySide === "left" ? 154 : 132}
                      rx="10"
                      fill={heavySide === "left" ? "#FFF0EE" : "#EEF6F5"}
                      stroke={PALETTE.ink}
                      strokeWidth="3.8"
                    />
                    <rect
                      x="-138"
                      y={heavySide === "left" ? -154 : -132}
                      width="276"
                      height="32"
                      rx="5"
                      fill={heavySide === "left" ? PALETTE.coral : PALETTE.teal}
                    />
                    <text
                      x="0"
                      y={heavySide === "left" ? -132 : -110}
                      textAnchor="middle"
                      fill="#FFF"
                      fontFamily={FONT_FAMILY}
                      fontWeight="800"
                      fontSize="16"
                    >
                      {props.leftWeight || "BÊN TRÁI"}
                    </text>
                    <text
                      x="0"
                      y={heavySide === "left" ? -86 : -68}
                      textAnchor="middle"
                      fill={PALETTE.ink}
                      fontFamily={FONT_FAMILY}
                      fontWeight="800"
                      fontSize="23"
                    >
                      {props.leftLabel || "Thực tế"}
                    </text>
                    {props.leftSub && (
                      <foreignObject x="-140" y={heavySide === "left" ? -70 : -56} width="280" height="54">
                        <div style={{ fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: 700, color: PALETTE.inkSoft, textAlign: "center", lineHeight: 1.24 }}>
                          {props.leftSub}
                        </div>
                      </foreignObject>
                    )}
                  </g>

                  {/* Right Pan & Weight Box */}
                  <g transform={`translate(250, -14) rotate(${-beamDeg * 0.35})`}>
                    <rect
                      x="-152"
                      y={heavySide === "right" ? -166 : -144}
                      width="304"
                      height={heavySide === "right" ? 154 : 132}
                      rx="10"
                      fill={heavySide === "right" ? "#FFF0EE" : "#EEF6F5"}
                      stroke={PALETTE.ink}
                      strokeWidth="3.8"
                    />
                    <rect
                      x="-138"
                      y={heavySide === "right" ? -154 : -132}
                      width="276"
                      height="32"
                      rx="5"
                      fill={heavySide === "right" ? PALETTE.coral : PALETTE.teal}
                    />
                    <text
                      x="0"
                      y={heavySide === "right" ? -132 : -110}
                      textAnchor="middle"
                      fill="#FFF"
                      fontFamily={FONT_FAMILY}
                      fontWeight="800"
                      fontSize="16"
                    >
                      {props.rightWeight || "BÊN PHẢI"}
                    </text>
                    <text
                      x="0"
                      y={heavySide === "right" ? -86 : -68}
                      textAnchor="middle"
                      fill={PALETTE.ink}
                      fontFamily={FONT_FAMILY}
                      fontWeight="800"
                      fontSize="23"
                    >
                      {props.rightLabel || "Ảo giác não bộ"}
                    </text>
                    {props.rightSub && (
                      <foreignObject x="-140" y={heavySide === "right" ? -70 : -56} width="280" height="54">
                        <div style={{ fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: 700, color: PALETTE.inkSoft, textAlign: "center", lineHeight: 1.24 }}>
                          {props.rightSub}
                        </div>
                      </foreignObject>
                    )}
                  </g>
                </g>
              </svg>

              {props.callout && (
                <div
                  style={{
                    backgroundColor: "#FFF5C2",
                    border: `2.5px solid ${PALETTE.ink}`,
                    borderRadius: 8,
                    padding: "12px 24px",
                    fontSize: 22,
                    fontWeight: 800,
                    color: PALETTE.ink,
                    textAlign: "center",
                    marginTop: 6,
                  }}
                >
                  {props.callout}
                </div>
              )}
            </>
          )}
        </PaperNote>
      </div>

      <div style={{ marginTop: 18 }}>
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={beat.lookAt}
          mouthOpen={mouthOpen}
          scale={1.04}
        />
      </div>
    </div>
  );
};
