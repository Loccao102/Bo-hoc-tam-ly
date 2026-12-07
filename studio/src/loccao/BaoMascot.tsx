import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BAO_FONT, BAO_PALETTE, LocCaoFontStyles } from "./baoTheme";

export type BaoMood =
  | "confident"
  | "curious"
  | "thinking"
  | "skeptical"
  | "shocked"
  | "worried"
  | "excited"
  | "exhausted"
  | "angry";

export type BaoPose =
  | "talk"
  | "point_up"
  | "point_side"
  | "shrug"
  | "think_chin"
  | "present"
  | "hold_prop"
  | "exhausted"
  | "cheer";

export type BaoProp =
  | "none"
  | "laptop"
  | "coffee"
  | "checklist"
  | "lightbulb"
  | "stopwatch"
  | "megaphone"
  | "brain"
  | "clipboard";

export type BaoLookAt = "audience" | "up" | "down" | "left" | "right";

export interface BaoMascotProps {
  mood?: BaoMood | string;
  pose?: BaoPose | string;
  prop?: BaoProp | string;
  lookAt?: BaoLookAt | string;
  mouthOpen?: number;
  scale?: number;
  closeup?: boolean;
  pip?: boolean;
  /** Optional static frame override for model sheets / covers */
  staticFrame?: number;
}

const VALID_MOODS: Record<string, BaoMood> = {
  confident: "confident",
  neutral: "confident",
  curious: "curious",
  thinking: "thinking",
  skeptical: "skeptical",
  shocked: "shocked",
  worried: "worried",
  sad: "worried",
  excited: "excited",
  exhausted: "exhausted",
  angry: "angry",
};

const VALID_POSES: Record<string, BaoPose> = {
  talk: "talk",
  point_up: "point_up",
  point_side: "point_side",
  shrug: "shrug",
  think_chin: "think_chin",
  present: "present",
  hold_prop: "hold_prop",
  exhausted: "exhausted",
  cheer: "cheer",
};

const VALID_PROPS: Record<string, BaoProp> = {
  none: "none",
  laptop: "laptop",
  coffee: "coffee",
  checklist: "checklist",
  lightbulb: "lightbulb",
  stopwatch: "stopwatch",
  megaphone: "megaphone",
  brain: "brain",
  clipboard: "clipboard",
  mic: "megaphone",
  rocket: "lightbulb",
  magnifying_glass: "clipboard",
};

export function normalizeBaoMood(raw?: string): BaoMood {
  return VALID_MOODS[String(raw || "confident").toLowerCase()] || "confident";
}

export function normalizeBaoPose(raw?: string): BaoPose {
  return VALID_POSES[String(raw || "talk").toLowerCase()] || "talk";
}

export function normalizeBaoProp(raw?: string): BaoProp {
  return VALID_PROPS[String(raw || "none").toLowerCase()] || "none";
}

const BaoPropGraphic: React.FC<{ prop: BaoProp; frame: number; mouthOpen: number }> = ({
  prop,
  frame,
  mouthOpen,
}) => {
  if (prop === "none") return null;
  const bob = Math.sin(frame * 0.12) * 3.5;
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.18);

  switch (prop) {
    case "laptop":
      return (
        <g transform={`translate(254, ${212 + bob})`}>
          {/* Soft cyan glow halo */}
          <ellipse cx="32" cy="24" rx="42" ry="30" fill={BAO_PALETTE.cyan} opacity={0.14 * pulse} />
          {/* Screen lid */}
          <rect
            x="4"
            y="0"
            width="58"
            height="40"
            rx="6"
            fill="#141E2E"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.2"
          />
          <rect x="9" y="5" width="48" height="30" rx="3" fill="#0F293A" />
          {/* Animated code / checklist lines on screen */}
          <rect x="14" y="11" width={20 + Math.sin(frame * 0.2) * 5} height="3.5" rx="1.7" fill={BAO_PALETTE.cyan} />
          <rect x="14" y="18.5" width="32" height="3.2" rx="1.6" fill={BAO_PALETTE.amberBright} opacity="0.9" />
          <rect x="14" y="26" width={24 + Math.cos(frame * 0.18) * 6} height="3.2" rx="1.6" fill={BAO_PALETTE.emeraldBright} />
          {/* Base deck */}
          <path
            d="M -2 40 L 68 40 L 74 49 L -8 49 Z"
            fill="#CBD5E1"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="26" y="42.5" width="14" height="3" rx="1.5" fill="#64748B" />
        </g>
      );

    case "coffee": {
      const steamShift = (frame * 0.6) % 12;
      return (
        <g transform={`translate(262, ${214 + bob * 0.7})`}>
          {/* Animated rising steam */}
          <g stroke={BAO_PALETTE.cream} strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.78">
            <path d={`M 16 ${-4 - steamShift * 0.35} Q 11 ${-12 - steamShift * 0.35} 17 ${-20 - steamShift * 0.35}`} />
            <path d={`M 29 ${-7 - steamShift * 0.35} Q 34 ${-15 - steamShift * 0.35} 28 ${-23 - steamShift * 0.35}`} />
          </g>
          {/* Handle */}
          <path
            d="M 43 12 C 57 12, 57 34, 43 34"
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Mug body */}
          <rect
            x="4"
            y="4"
            width="40"
            height="42"
            rx="8"
            fill={BAO_PALETTE.amber}
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.2"
          />
          <rect x="10" y="16" width="28" height="14" rx="3" fill={BAO_PALETTE.cream} />
          <circle cx="24" cy="23" r="4.2" fill="#4A2C1D" />
          {/* Rim */}
          <ellipse cx="24" cy="6" rx="18" ry="4.5" fill="#543322" stroke={BAO_PALETTE.doughLine} strokeWidth="2.4" />
        </g>
      );
    }

    case "checklist": {
      const check2 = frame % 90 > 20 ? 1 : 0.35;
      const check3 = frame % 90 > 45 ? 1 : 0.35;
      return (
        <g transform={`translate(256, ${190 + bob}) rotate(5)`}>
          <rect
            x="0"
            y="6"
            width="58"
            height="72"
            rx="9"
            fill={BAO_PALETTE.cream}
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.2"
          />
          <rect x="16" y="0" width="26" height="12" rx="4" fill={BAO_PALETTE.hoodieTrim} stroke={BAO_PALETTE.doughLine} strokeWidth="2.6" />
          {/* 3 animated check rows */}
          {[22, 41, 60].map((cy, idx) => {
            const op = idx === 0 ? 1 : idx === 1 ? check2 : check3;
            return (
              <g key={cy} opacity={op}>
                <circle cx="14" cy={cy} r="6.5" fill={BAO_PALETTE.emerald} />
                <path
                  d={`M ${10.8} ${cy} L ${13.2} ${cy + 2.5} L ${17.5} ${cy - 2.6}`}
                  fill="none"
                  stroke="#FFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="25" y={cy - 3} width={idx === 1 ? 24 : 20} height="5.5" rx="2.7" fill={BAO_PALETTE.hoodie} />
              </g>
            );
          })}
        </g>
      );
    }

    case "lightbulb":
      return (
        <g transform={`translate(264, ${142 + bob})`}>
          {/* Pulsing aura */}
          <circle cx="24" cy="26" r={30 * pulse} fill={BAO_PALETTE.amberBright} opacity="0.22" />
          {/* Rays */}
          <g stroke={BAO_PALETTE.amberBright} strokeWidth="3.4" strokeLinecap="round" opacity={pulse}>
            <line x1="24" y1="-10" x2="24" y2="-2" />
            <line x1="-8" y1="24" x2="-1" y2="24" />
            <line x1="49" y1="24" x2="56" y2="24" />
            <line x1="2" y1="2" x2="7" y2="7" />
            <line x1="46" y1="2" x2="41" y2="7" />
          </g>
          {/* Bulb glass */}
          <path
            d="M 24 4 C 10 4, 2 14, 2 26 C 2 35, 8 41, 13 47 L 13 52 L 35 52 L 35 47 C 40 41, 46 35, 46 26 C 46 14, 38 4, 24 4 Z"
            fill={BAO_PALETTE.amberBright}
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M 18 32 Q 24 22 30 32" fill="none" stroke="#FFF9E6" strokeWidth="3" strokeLinecap="round" />
          {/* Screw base */}
          <rect x="14" y="52" width="20" height="11" rx="3" fill="#94A3B8" stroke={BAO_PALETTE.doughLine} strokeWidth="2.8" />
          <line x1="15" y1="57.5" x2="33" y2="57.5" stroke={BAO_PALETTE.doughLine} strokeWidth="2.2" />
        </g>
      );

    case "stopwatch": {
      const deg = (frame * 8) % 360;
      return (
        <g transform={`translate(258, ${188 + bob})`}>
          <rect x="21" y="0" width="14" height="8" rx="3" fill={BAO_PALETTE.amber} stroke={BAO_PALETTE.doughLine} strokeWidth="2.8" />
          <line x1="46" y1="10" x2="53" y2="5" stroke={BAO_PALETTE.doughLine} strokeWidth="4" strokeLinecap="round" />
          <circle cx="28" cy="34" r="26" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
          <circle cx="28" cy="34" r="20" fill="none" stroke={BAO_PALETTE.cyan} strokeWidth="3" strokeDasharray="88 38" />
          {/* Ticking hand */}
          <g transform={`rotate(${deg} 28 34)`}>
            <line x1="28" y1="34" x2="28" y2="17" stroke={BAO_PALETTE.coral} strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <circle cx="28" cy="34" r="4" fill={BAO_PALETTE.doughLine} />
        </g>
      );
    }

    case "megaphone": {
      const waveOpacity = 0.45 + 0.55 * Math.max(mouthOpen, Math.abs(Math.sin(frame * 0.25)));
      return (
        <g transform={`translate(252, ${192 + bob}) rotate(-10)`}>
          {/* Handle */}
          <rect x="12" y="34" width="11" height="22" rx="4" fill={BAO_PALETTE.hoodie} stroke={BAO_PALETTE.doughLine} strokeWidth="3" />
          {/* Cone */}
          <path
            d="M 6 20 L 48 4 L 48 48 L 6 34 Z"
            fill={BAO_PALETTE.amber}
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse cx="48" cy="26" rx="7" ry="22" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3" />
          {/* Soundwave arcs */}
          <g stroke={BAO_PALETTE.cyan} strokeWidth="3.2" fill="none" strokeLinecap="round" opacity={waveOpacity}>
            <path d="M 60 15 Q 69 26 60 37" />
            <path d="M 69 8 Q 81 26 69 44" />
          </g>
        </g>
      );
    }

    case "brain":
      return (
        <g transform={`translate(258, ${184 + bob})`}>
          <circle cx="28" cy="28" r={30 * pulse} fill={BAO_PALETTE.cyan} opacity="0.16" />
          <path
            d="M 27 8 C 14 8, 6 17, 9 28 C 4 35, 10 48, 22 47 C 24 50, 27 50, 27 46 Z"
            fill="#F48E82"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M 29 8 C 42 8, 50 17, 47 28 C 52 35, 46 48, 34 47 C 32 50, 29 50, 29 46 Z"
            fill="#F7A196"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Neural sparks */}
          <circle cx="19" cy="23" r="3.2" fill={BAO_PALETTE.amberBright} opacity={pulse} />
          <circle cx="38" cy="21" r="3.2" fill={BAO_PALETTE.cyan} opacity={pulse} />
          <circle cx="35" cy="36" r="2.8" fill={BAO_PALETTE.amberBright} opacity={1 - (pulse - 0.85) * 3} />
        </g>
      );

    case "clipboard": {
      const scanY = 24 + ((frame * 1.1) % 36);
      return (
        <g transform={`translate(256, ${188 + bob}) rotate(4)`}>
          <rect x="0" y="6" width="58" height="72" rx="8" fill="#1C2C3E" stroke={BAO_PALETTE.doughLine} strokeWidth="3.2" />
          <rect x="7" y="15" width="44" height="55" rx="4" fill={BAO_PALETTE.cream} />
          <rect x="17" y="0" width="24" height="12" rx="4" fill={BAO_PALETTE.amber} stroke={BAO_PALETTE.doughLine} strokeWidth="2.6" />
          <rect x="13" y="24" width="32" height="5" rx="2.5" fill={BAO_PALETTE.hoodie} />
          <rect x="13" y="34" width="26" height="4.5" rx="2.2" fill="#64748B" />
          <rect x="13" y="44" width="30" height="4.5" rx="2.2" fill="#64748B" />
          <rect x="13" y="54" width="20" height="4.5" rx="2.2" fill={BAO_PALETTE.emerald} />
          {/* Animated scan bar */}
          <rect x="8" y={scanY} width="42" height="3.2" rx="1.5" fill={BAO_PALETTE.cyan} opacity="0.72" />
        </g>
      );
    }

    default:
      return null;
  }
};

/**
 * Flagship original animated vector mascot: BAO ("Tôi là Bao" — Loc Cao Season 3).
 * Steamed-bun / young Vietnamese builder character with soulful lash-arched eyes,
 * 5-shape 30fps ASR lip-sync, squash-and-stretch breathing & speech bounce,
 * 9 expressive moods, animated arms, and 8 animated props.
 */
export const BaoMascot: React.FC<BaoMascotProps> = ({
  mood: rawMood = "confident",
  pose: rawPose = "talk",
  prop: rawProp = "none",
  lookAt = "audience",
  mouthOpen = 0,
  scale = 1,
  closeup = false,
  pip = false,
  staticFrame,
}) => {
  const liveFrame = useCurrentFrame();
  const frame = staticFrame !== undefined ? staticFrame : liveFrame;
  const uid = React.useId().replace(/:/g, "");

  const mood = normalizeBaoMood(rawMood);
  const pose = normalizeBaoPose(rawPose);
  const prop = normalizeBaoProp(rawProp);
  const mOpen = Math.max(0, Math.min(1, mouthOpen || 0));

  // Squash-and-stretch breathing + speech bounce
  const breath = Math.sin(frame * 0.085);
  const moodEnergy = mood === "excited" ? 1.5 : mood === "exhausted" ? 0.35 : 1;
  const squashY = 1 + breath * 0.015 * moodEnergy + mOpen * 0.032;
  const squashX = 1 - breath * 0.012 * moodEnergy - mOpen * 0.022;
  const bounceY = -mOpen * 4.8 + breath * 2.2 * moodEnergy + (mood === "exhausted" ? 5 : 0);
  const headTilt =
    (mood === "curious" ? -4.5 : mood === "skeptical" ? 3.5 : mood === "exhausted" ? -6 : mood === "excited" ? 2.5 : 0) +
    Math.sin(frame * 0.055) * (mood === "exhausted" ? 0.8 : 2.1);

  // Pupil tracking (lookAt)
  let gazeX = 0;
  let gazeY = 0;
  if (lookAt === "left") gazeX = -5.5;
  else if (lookAt === "right") gazeX = 5.5;
  else if (lookAt === "up") gazeY = -4.5;
  else if (lookAt === "down") gazeY = 4.5;
  else if (mood === "thinking") {
    gazeX = 4.5;
    gazeY = -3.8;
  }

  // Smooth blink cycle every ~108 frames (suppressed on shocked/excited/staticFrame)
  const blinkCycle = frame % 108;
  const isBlinking =
    staticFrame === undefined &&
    mood !== "shocked" &&
    mood !== "excited" &&
    blinkCycle >= 98 &&
    blinkCycle <= 102;
  const eyeOpenScaleY = isBlinking ? (blinkCycle === 100 ? 0.08 : 0.35) : 1;

  // Arm wave synced to speech & frame
  const talkWave = Math.sin(frame * 0.24) * (4 + mOpen * 12);
  const stringSway = Math.sin(frame * 0.09) * 3;
  const tuftWiggle = Math.sin(frame * 0.14) * (2.5 + mOpen * 5);

  const renderEyes = () => {
    const leftX = 145 + gazeX * 0.35;
    const rightX = 215 + gazeX * 0.35;
    const eyeY = 147 + gazeY * 0.35;

    if (mood === "excited") {
      return (
        <g>
          {/* Joyful curved happy eyes */}
          {[leftX, rightX].map((ex, i) => (
            <g key={i}>
              <path
                d={`M ${ex - 19} ${eyeY + 5} Q ${ex} ${eyeY - 19} ${ex + 19} ${eyeY + 5}`}
                fill="none"
                stroke={BAO_PALETTE.doughLine}
                strokeWidth="6.4"
                strokeLinecap="round"
              />
              {/* Tiny joyful lash flick */}
              <path
                d={i === 0 ? `M ${ex - 18} ${eyeY + 2} L ${ex - 24} ${eyeY - 3}` : `M ${ex + 18} ${eyeY + 2} L ${ex + 24} ${eyeY - 3}`}
                stroke={BAO_PALETTE.doughLine}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      );
    }

    const rx = mood === "shocked" ? 21 : 18.5;
    const ry = mood === "shocked" ? 23 : 20.5;
    const irisR = mood === "shocked" ? 8.2 : 12.2;

    return (
      <g>
        {[leftX, rightX].map((ex, idx) => {
          const isLeft = idx === 0;
          const clipId = `bao-eye-${uid}-${idx}`;
          return (
            <g key={idx} transform={`translate(${ex}, ${eyeY}) scale(1, ${eyeOpenScaleY}) translate(${-ex}, ${-eyeY})`}>
              {/* Tired under-eye mark for exhausted */}
              {mood === "exhausted" && (
                <path
                  d={`M ${ex - 14} ${eyeY + 23} Q ${ex} ${eyeY + 29} ${ex + 14} ${eyeY + 23}`}
                  fill="none"
                  stroke="#9AA4B8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              )}

              <defs>
                <clipPath id={clipId}>
                  <ellipse cx={ex} cy={eyeY} rx={rx} ry={ry} />
                </clipPath>
              </defs>

              {/* Sclera */}
              <ellipse
                cx={ex}
                cy={eyeY}
                rx={rx}
                ry={ry}
                fill="#FFFFFF"
                stroke={BAO_PALETTE.doughLine}
                strokeWidth="3.2"
              />

              {/* Iris + subtle teal-warm depth ring + 2 soulful catchlights */}
              <g clipPath={`url(#${clipId})`}>
                <circle cx={ex + gazeX} cy={eyeY + gazeY + 1} r={irisR} fill={BAO_PALETTE.doughLine} />
                <circle
                  cx={ex + gazeX}
                  cy={eyeY + gazeY + 4}
                  r={irisR * 0.62}
                  fill="#234B54"
                  opacity="0.55"
                />
                {/* Primary sparkle */}
                <circle cx={ex + gazeX - 4.5} cy={eyeY + gazeY - 4.5} r={mood === "shocked" ? 3.2 : 4.4} fill="#FFFFFF" />
                {/* Secondary lower glint */}
                <circle cx={ex + gazeX + 4.4} cy={eyeY + gazeY + 4.6} r="1.9" fill="#FFFFFF" opacity="0.92" />

                {/* Half-lids for skeptical / exhausted / worried */}
                {mood === "skeptical" && (
                  <rect x={ex - 25} y={eyeY - 26} width="50" height="20" fill={BAO_PALETTE.creamSoft} />
                )}
                {mood === "exhausted" && (
                  <rect x={ex - 25} y={eyeY - 26} width="50" height="24" fill={BAO_PALETTE.creamSoft} />
                )}
              </g>

              {/* Sculpted thick upper lash arch */}
              {mood === "skeptical" ? (
                <line
                  x1={ex - 20}
                  y1={eyeY - 6}
                  x2={ex + 20}
                  y2={eyeY - 6}
                  stroke={BAO_PALETTE.doughLine}
                  strokeWidth="5.4"
                  strokeLinecap="round"
                />
              ) : mood === "exhausted" ? (
                <path
                  d={`M ${ex - 20} ${eyeY - 2} Q ${ex} ${eyeY + 3} ${ex + 20} ${eyeY - 2}`}
                  fill="none"
                  stroke={BAO_PALETTE.doughLine}
                  strokeWidth="5.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d={
                    isLeft
                      ? `M ${ex - 22} ${eyeY - 4} C ${ex - 15} ${eyeY - ry - 5}, ${ex + 13} ${eyeY - ry - 5}, ${ex + 19} ${eyeY - 5}`
                      : `M ${ex - 19} ${eyeY - 5} C ${ex - 13} ${eyeY - ry - 5}, ${ex + 15} ${eyeY - ry - 5}, ${ex + 22} ${eyeY - 4}`
                  }
                  fill="none"
                  stroke={BAO_PALETTE.doughLine}
                  strokeWidth="6.4"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </g>
    );
  };

  const renderEyebrows = () => {
    const lift = mOpen * 3.8;
    const baseY = 114 - lift;

    switch (mood) {
      case "angry":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="6" strokeLinecap="round" fill="none">
            <path d={`M 126 ${baseY - 4} L 164 ${baseY + 11}`} />
            <path d={`M 234 ${baseY - 4} L 196 ${baseY + 11}`} />
          </g>
        );
      case "worried":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.2" strokeLinecap="round" fill="none">
            <path d={`M 125 ${baseY + 8} Q 144 ${baseY + 5} 162 ${baseY - 6}`} />
            <path d={`M 235 ${baseY + 8} Q 216 ${baseY + 5} 198 ${baseY - 6}`} />
          </g>
        );
      case "skeptical":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.5" strokeLinecap="round" fill="none">
            <path d={`M 126 ${baseY + 6} L 163 ${baseY + 6}`} />
            <path d={`M 197 ${baseY - 2} Q 215 ${baseY - 14} 235 ${baseY - 2}`} />
          </g>
        );
      case "shocked":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.5" strokeLinecap="round" fill="none">
            <path d={`M 127 ${baseY - 8} Q 145 ${baseY - 20} 162 ${baseY - 9}`} />
            <path d={`M 198 ${baseY - 9} Q 215 ${baseY - 20} 233 ${baseY - 8}`} />
          </g>
        );
      case "curious":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.4" strokeLinecap="round" fill="none">
            <path d={`M 127 ${baseY + 2} Q 145 ${baseY - 6} 162 ${baseY + 1}`} />
            <path d={`M 197 ${baseY - 4} Q 216 ${baseY - 16} 234 ${baseY - 4}`} />
          </g>
        );
      case "thinking":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.4" strokeLinecap="round" fill="none">
            <path d={`M 127 ${baseY + 4} Q 145 ${baseY} 163 ${baseY + 5}`} />
            <path d={`M 197 ${baseY - 2} Q 215 ${baseY - 12} 234 ${baseY - 3}`} />
          </g>
        );
      case "exhausted":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="4.8" strokeLinecap="round" fill="none">
            <path d={`M 124 ${baseY + 10} Q 144 ${baseY + 4} 161 ${baseY + 2}`} />
            <path d={`M 236 ${baseY + 10} Q 216 ${baseY + 4} 199 ${baseY + 2}`} />
          </g>
        );
      case "excited":
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.4" strokeLinecap="round" fill="none">
            <path d={`M 127 ${baseY - 4} Q 145 ${baseY - 15} 162 ${baseY - 5}`} />
            <path d={`M 198 ${baseY - 5} Q 215 ${baseY - 15} 233 ${baseY - 4}`} />
          </g>
        );
      case "confident":
      default:
        return (
          <g stroke={BAO_PALETTE.doughLine} strokeWidth="5.4" strokeLinecap="round" fill="none">
            <path d={`M 127 ${baseY + 1} Q 145 ${baseY - 8} 162 ${baseY}`} />
            <path d={`M 198 ${baseY - 2} Q 216 ${baseY - 11} 234 ${baseY - 1}`} />
          </g>
        );
    }
  };

  /**
   * 5 distinct ASR lip-sync mouth shapes driven by mouthOpen (0..1) + resting mood expressions.
   */
  const renderMouth = () => {
    const mx = 180 + gazeX * 0.25;
    const my = 188 + gazeY * 0.15;

    // Shape 0: Closed resting mood expression
    if (mOpen < 0.08) {
      if (mood === "worried" || mood === "exhausted") {
        return (
          <path
            d={`M ${mx - 14} ${my + 6} Q ${mx} ${my - 4} ${mx + 14} ${my + 6}`}
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        );
      }
      if (mood === "angry") {
        return (
          <path
            d={`M ${mx - 16} ${my + 5} L ${mx - 4} ${my + 1} L ${mx + 6} ${my + 1} L ${mx + 16} ${my + 5}`}
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      }
      if (mood === "skeptical") {
        return (
          <path
            d={`M ${mx - 15} ${my + 3} Q ${mx + 2} ${my + 4} ${mx + 16} ${my - 4}`}
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (mood === "thinking") {
        return (
          <path
            d={`M ${mx - 10} ${my + 2} Q ${mx + 1} ${my - 2} ${mx + 12} ${my + 1}`}
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        );
      }
      if (mood === "shocked") {
        return (
          <ellipse
            cx={mx}
            cy={my + 2}
            rx="9"
            ry="11"
            fill="#341B22"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.8"
          />
        );
      }
      if (mood === "excited") {
        return (
          <path
            d={`M ${mx - 20} ${my - 3} Q ${mx} ${my + 16} ${mx + 20} ${my - 3}`}
            fill="none"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
        );
      }
      // Confident / curious warm smile
      return (
        <path
          d={`M ${mx - 16} ${my - 1} Q ${mx} ${my + 12} ${mx + 16} ${my - 2}`}
          fill="none"
          stroke={BAO_PALETTE.doughLine}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      );
    }

    // Shape 1: Subtle parted talking pill (0.08..0.24)
    if (mOpen < 0.24) {
      return (
        <ellipse
          cx={mx}
          cy={my + 2}
          rx="11.5"
          ry="6.5"
          fill="#341B22"
          stroke={BAO_PALETTE.doughLine}
          strokeWidth="3.6"
        />
      );
    }

    // Shape 2: Medium friendly D-mouth with upper teeth peek (0.24..0.44)
    if (mOpen < 0.44) {
      return (
        <g>
          <path
            d={`M ${mx - 16} ${my - 4} Q ${mx} ${my - 7} ${mx + 16} ${my - 4} C ${mx + 16} ${my + 12}, ${mx - 16} ${my + 12}, ${mx - 16} ${my - 4} Z`}
            fill="#341B22"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d={`M ${mx - 11} ${my - 3.5} L ${mx + 11} ${my - 3.5} L ${mx + 9} ${my + 1.5} L ${mx - 9} ${my + 1.5} Z`}
            fill="#FFFFFF"
          />
        </g>
      );
    }

    // Shape 3: Wide expressive vocal mouth with coral tongue (0.44..0.68)
    if (mOpen < 0.68) {
      return (
        <g>
          <path
            d={`M ${mx - 18} ${my - 6} Q ${mx} ${my - 9} ${mx + 18} ${my - 6} C ${mx + 19} ${my + 18}, ${mx - 19} ${my + 18}, ${mx - 18} ${my - 6} Z`}
            fill="#341B22"
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <rect x={mx - 12} y={my - 5.5} width="24" height="5.5" rx="2" fill="#FFFFFF" />
          <ellipse cx={mx} cy={my + 10.5} rx="10.5" ry="5.5" fill="#F27979" />
        </g>
      );
    }

    // Shape 4: Big emphatic exclamation / energetic laugh (>= 0.68)
    return (
      <g>
        <path
          d={`M ${mx - 22} ${my - 7} Q ${mx} ${my - 11} ${mx + 22} ${my - 7} C ${mx + 23} ${my + 23}, ${mx - 23} ${my + 23}, ${mx - 22} ${my - 7} Z`}
          fill="#341B22"
          stroke={BAO_PALETTE.doughLine}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <rect x={mx - 15} y={my - 6.5} width="30" height="6.5" rx="2.5" fill="#FFFFFF" />
        <ellipse cx={mx} cy={my + 13} rx="13" ry="7" fill="#F27979" />
      </g>
    );
  };

  const renderMoodDecor = () => {
    const float = Math.sin(frame * 0.16) * 4;
    if (mood === "shocked") {
      return (
        <g>
          {/* Animated shock lines around top-left crown */}
          <g stroke={BAO_PALETTE.amberBright} strokeWidth="4" strokeLinecap="round">
            <line x1="88" y1="86" x2="72" y2="74" />
            <line x1="80" y1="108" x2="64" y2="104" />
            <line x1="274" y1="86" x2="290" y2="74" />
          </g>
          {/* Tiny sweat drop */}
          <path
            d={`M 254 ${104 + float * 0.6} C 260 ${116 + float * 0.6}, 260 ${124 + float * 0.6}, 254 ${124 + float * 0.6} C 248 ${124 + float * 0.6}, 248 ${116 + float * 0.6}, 254 ${104 + float * 0.6} Z`}
            fill={BAO_PALETTE.cyan}
            stroke={BAO_PALETTE.doughLine}
            strokeWidth="2.4"
          />
        </g>
      );
    }
    if (mood === "worried") {
      return (
        <path
          d={`M 250 ${106 + float * 0.5} C 256 ${118 + float * 0.5}, 256 ${125 + float * 0.5}, 250 ${125 + float * 0.5} C 244 ${125 + float * 0.5}, 244 ${118 + float * 0.5}, 250 ${106 + float * 0.5} Z`}
          fill={BAO_PALETTE.cyan}
          stroke={BAO_PALETTE.doughLine}
          strokeWidth="2.2"
        />
      );
    }
    if (mood === "excited") {
      return (
        <g fill={BAO_PALETTE.amberBright}>
          <path
            d={`M 86 ${92 + float} L 90 ${102 + float} L 100 ${106 + float} L 90 ${110 + float} L 86 ${120 + float} L 82 ${110 + float} L 72 ${106 + float} L 82 ${102 + float} Z`}
          />
          <circle cx="274" cy={96 - float} r="5.5" fill={BAO_PALETTE.cyan} />
        </g>
      );
    }
    if (mood === "angry") {
      const p = 0.9 + 0.16 * Math.sin(frame * 0.35);
      return (
        <g transform={`translate(242, 92) scale(${p})`} stroke={BAO_PALETTE.coral} strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M -8 -3 Q -2 -2 -3 -8" />
          <path d="M 8 -3 Q 2 -2 3 -8" />
          <path d="M -8 5 Q -2 4 -3 10" />
          <path d="M 8 5 Q 2 4 3 10" />
        </g>
      );
    }
    if (mood === "thinking") {
      return (
        <g fill={BAO_PALETTE.cyan} opacity="0.88">
          <circle cx="268" cy={104 + float * 0.4} r="4.5" />
          <circle cx="282" cy={92 - float * 0.4} r="6.5" />
          <circle cx="298" cy={78 + float * 0.5} r="8.5" />
        </g>
      );
    }
    if (mood === "exhausted") {
      return (
        <g stroke={BAO_PALETTE.inkMuted} strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.85">
          <path d={`M 258 ${168 + float * 0.4} Q 272 ${162 + float * 0.4} 282 ${170 + float * 0.4}`} />
          <path d={`M 264 ${179 + float * 0.4} Q 276 ${175 + float * 0.4} 286 ${182 + float * 0.4}`} />
        </g>
      );
    }
    return null;
  };

  const renderSleeve = (d: string, width = 24) => (
    <>
      <path d={d} fill="none" stroke={BAO_PALETTE.doughLine} strokeWidth={width + 7.5} strokeLinecap="round" />
      <path d={d} fill="none" stroke={BAO_PALETTE.hoodie} strokeWidth={width} strokeLinecap="round" />
    </>
  );

  const renderArms = () => {
    // Left arm (viewer's left) & Right arm (viewer's right)
    if (pose === "cheer") {
      return (
        <g>
          {renderSleeve(`M 118 258 Q 84 232 76 ${194 + talkWave * 0.4}`, 25)}
          <circle cx="76" cy={188 + talkWave * 0.4} r="15" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.6" />
          {renderSleeve(`M 242 258 Q 276 232 284 ${194 - talkWave * 0.4}`, 25)}
          <circle cx="284" cy={188 - talkWave * 0.4} r="15" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.6" />
        </g>
      );
    }

    if (pose === "point_up") {
      return (
        <g>
          {renderSleeve(`M 118 260 Q 94 282 108 ${300 + talkWave * 0.3}`, 23)}
          <circle cx="110" cy={302 + talkWave * 0.3} r="14" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
          {renderSleeve(`M 242 260 Q 272 246 272 ${204 - talkWave * 0.35}`, 23)}
          <g transform={`translate(272, ${195 - talkWave * 0.35})`}>
            <circle cx="0" cy="4" r="13.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.4" />
            <rect x="-5" y="-17" width="10" height="20" rx="5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.2" />
          </g>
        </g>
      );
    }

    if (pose === "think_chin") {
      return (
        <g>
          {renderSleeve("M 118 260 Q 98 286 112 304", 23)}
          <circle cx="114" cy="306" r="14" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
          {renderSleeve("M 240 262 Q 248 238 206 226", 22)}
          <circle cx="202" cy="224" r="14.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
        </g>
      );
    }

    if (pose === "shrug") {
      return (
        <g>
          {renderSleeve(`M 118 262 Q 86 266 78 ${238 + talkWave * 0.25}`, 23)}
          <ellipse cx="75" cy={234 + talkWave * 0.25} rx="16" ry="11" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.4" />
          {renderSleeve(`M 242 262 Q 274 266 282 ${238 - talkWave * 0.25}`, 23)}
          <ellipse cx="285" cy={234 - talkWave * 0.25} rx="16" ry="11" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.4" />
        </g>
      );
    }

    if (pose === "exhausted") {
      return (
        <g>
          {renderSleeve("M 118 264 Q 100 296 106 322", 22)}
          <circle cx="106" cy="324" r="13.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.4" />
          {renderSleeve("M 242 264 Q 260 296 254 322", 22)}
          <circle cx="254" cy="324" r="13.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.4" />
        </g>
      );
    }

    if (pose === "present" || pose === "point_side") {
      return (
        <g>
          {renderSleeve(`M 118 260 Q 92 276 104 ${296 + talkWave * 0.25}`, 23)}
          <circle cx="105" cy={298 + talkWave * 0.25} r="14" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
          {renderSleeve(`M 242 260 Q 272 258 286 ${246 - talkWave * 0.3}`, 23)}
          <circle cx="288" cy={244 - talkWave * 0.3} r="14.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
        </g>
      );
    }

    // Default: expressive animated `talk` / `hold_prop`
    return (
      <g>
        {renderSleeve(`M 118 258 Q 88 274 96 ${294 + talkWave * 0.45}`, 23)}
        <circle cx="96" cy={296 + talkWave * 0.45} r="14.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
        {renderSleeve(`M 242 258 Q 270 264 266 ${242 - talkWave * 0.45}`, 23)}
        <circle cx="266" cy={238 - talkWave * 0.45} r="14.5" fill={BAO_PALETTE.cream} stroke={BAO_PALETTE.doughLine} strokeWidth="3.5" />
      </g>
    );
  };

  const size = Math.round(320 * scale);
  const viewBox = closeup ? "62 32 236 222" : pip ? "40 28 296 294" : "10 18 340 330";

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={viewBox}
        style={{ overflow: "visible" }}
      >
        {/* Ground shadow */}
        {!closeup && (
          <ellipse
            cx="180"
            cy="332"
            rx={68 - mOpen * 5}
            ry="11"
            fill="#000000"
            opacity="0.34"
          />
        )}

        {/* Whole character squash-and-stretch rig */}
        <g
          transform={`translate(180, 326) scale(${squashX}, ${squashY}) translate(-180, ${-326 + bounceY})`}
        >
          {/* Back arms (rendered behind body for clean sleeves) */}
          {renderArms()}

          {/* Sleek Charcoal + Teal Builder Hoodie */}
          <g>
            {/* Torso base */}
            <path
              d="M 114 252 C 114 232, 140 220, 180 220 C 220 220, 246 232, 246 252 L 240 326 C 240 332, 232 334, 224 334 L 136 334 C 128 334, 120 332, 120 326 Z"
              fill={BAO_PALETTE.hoodie}
              stroke={BAO_PALETTE.doughLine}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            {/* Subtle hoodie side shadow */}
            <path
              d="M 218 226 C 236 234, 244 246, 244 256 L 238 326 C 238 330, 234 332, 228 332 L 210 332 Z"
              fill={BAO_PALETTE.hoodieShadow}
              opacity="0.55"
            />
            {/* Teal hoodie collar rim */}
            <path
              d="M 134 228 Q 180 250 226 228 Q 214 216 180 216 Q 146 216 134 228 Z"
              fill={BAO_PALETTE.hoodieTrim}
              stroke={BAO_PALETTE.doughLine}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            {/* Hoodie kangaroo pocket detail */}
            <path
              d="M 142 298 L 218 298 L 224 328 L 136 328 Z"
              fill={BAO_PALETTE.hoodieShadow}
              stroke={BAO_PALETTE.doughLine}
              strokeWidth="2.6"
              strokeLinejoin="round"
              opacity="0.72"
            />
            {/* Swaying cream hoodie drawstrings */}
            <g stroke={BAO_PALETTE.cream} strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d={`M 164 239 Q ${162 + stringSway * 0.6} 262 ${165 + stringSway} 276`} />
              <path d={`M 196 239 Q ${198 + stringSway * 0.6} 260 ${195 + stringSway} 272`} />
            </g>
            <circle cx={165 + stringSway} cy="278" r="3.2" fill={BAO_PALETTE.amber} />
            <circle cx={195 + stringSway} cy="274" r="3.2" fill={BAO_PALETTE.amber} />

            {/* Signature BAO enamel lapel pin */}
            <g transform="translate(200, 260) rotate(-4)">
              <rect
                x="0"
                y="0"
                width="34"
                height="16"
                rx="4.5"
                fill={BAO_PALETTE.amber}
                stroke={BAO_PALETTE.doughLine}
                strokeWidth="2.4"
              />
              <text
                x="17"
                y="11.5"
                textAnchor="middle"
                fontFamily={BAO_FONT}
                fontSize="9.5"
                fontWeight="900"
                fill={BAO_PALETTE.doughLine}
                letterSpacing="0.04em"
              >
                BAO
              </text>
            </g>
          </g>

          {/* Animated Steamed-Bun Head */}
          <g transform={`rotate(${headTilt} 180 218)`}>
            {/* Signature pinched steamed-bun top tuft */}
            <g transform={`rotate(${tuftWiggle} 180 65)`}>
              <path
                d="M 166 68 C 164 51, 174 42, 182 49 C 191 42, 200 52, 194 68 Z"
                fill={BAO_PALETTE.cream}
                stroke={BAO_PALETTE.doughLine}
                strokeWidth="4.2"
                strokeLinejoin="round"
              />
              <path
                d="M 176 62 Q 180 54 185 59"
                fill="none"
                stroke={BAO_PALETTE.creamShadow}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>

            {/* Plump soft steamed-bun head shape */}
            <path
              d="M 180 62 C 218 62, 261 93, 266 148 C 270 194, 236 226, 180 226 C 124 226, 90 194, 94 148 C 99 93, 142 62, 180 62 Z"
              fill={BAO_PALETTE.cream}
              stroke={BAO_PALETTE.doughLine}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />

            {/* Soft warm bottom dough shadow */}
            <path
              d="M 103 176 C 118 212, 148 221, 180 221 C 214 221, 245 208, 258 172 C 254 205, 224 223, 180 223 C 136 223, 108 206, 103 176 Z"
              fill={BAO_PALETTE.creamShadow}
              opacity="0.72"
            />

            {/* Delicate upper-left specular softness */}
            <ellipse
              cx="134"
              cy="100"
              rx="22"
              ry="10"
              transform="rotate(-26 134 100)"
              fill="#FFFFFF"
              opacity="0.72"
            />

            {/* Steamed-bun radial pinch pleats at crown */}
            <g stroke={BAO_PALETTE.creamShadow} strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d="M 162 80 Q 171 69 179 66" />
              <path d="M 180 83 Q 180 73 180 66" />
              <path d="M 198 80 Q 189 69 181 66" />
            </g>

            {/* Warm cheek blush */}
            <ellipse cx="122" cy="175" rx="15" ry="8.5" fill={BAO_PALETTE.blush} opacity={mood === "excited" ? 0.56 : 0.34} />
            <ellipse cx="238" cy="175" rx="15" ry="8.5" fill={BAO_PALETTE.blush} opacity={mood === "excited" ? 0.56 : 0.34} />

            {/* Expressive eyes, eyebrows, mouth & mood accents */}
            {renderEyes()}
            {renderEyebrows()}
            {renderMouth()}
            {renderMoodDecor()}
          </g>

          {/* Animated floating/held prop */}
          {!closeup && <BaoPropGraphic prop={prop} frame={frame} mouthOpen={mOpen} />}
        </g>
      </svg>
    </div>
  );
};

interface ModelCell {
  code: string;
  label: string;
  mood: BaoMood;
  pose: BaoPose;
  prop: BaoProp;
  lookAt: BaoLookAt;
  mouthOpen: number;
  accent: string;
}

const BAO_MODEL_CELLS: ModelCell[] = [
  { code: "01", label: "CONFIDENT · TỰ TIN", mood: "confident", pose: "present", prop: "coffee", lookAt: "audience", mouthOpen: 0.04, accent: BAO_PALETTE.amber },
  { code: "02", label: "CURIOUS · TÒ MÒ", mood: "curious", pose: "talk", prop: "laptop", lookAt: "right", mouthOpen: 0.32, accent: BAO_PALETTE.cyan },
  { code: "03", label: "THINKING · SUY NGẪM", mood: "thinking", pose: "think_chin", prop: "brain", lookAt: "up", mouthOpen: 0.04, accent: BAO_PALETTE.cyan },
  { code: "04", label: "SKEPTICAL · HOÀI NGHI", mood: "skeptical", pose: "shrug", prop: "clipboard", lookAt: "left", mouthOpen: 0.16, accent: BAO_PALETTE.amber },
  { code: "05", label: "SHOCKED · GIẬT MÌNH", mood: "shocked", pose: "point_up", prop: "stopwatch", lookAt: "audience", mouthOpen: 0.72, accent: BAO_PALETTE.coral },
  { code: "06", label: "WORRIED · LO LẮNG", mood: "worried", pose: "talk", prop: "stopwatch", lookAt: "down", mouthOpen: 0.14, accent: BAO_PALETTE.coral },
  { code: "07", label: "EXCITED · HÀO HỨNG", mood: "excited", pose: "cheer", prop: "lightbulb", lookAt: "audience", mouthOpen: 0.56, accent: BAO_PALETTE.emerald },
  { code: "08", label: "EXHAUSTED · KIỆT SỨC", mood: "exhausted", pose: "exhausted", prop: "checklist", lookAt: "down", mouthOpen: 0.02, accent: BAO_PALETTE.inkMuted },
  { code: "09", label: "ANGRY · QUYẾT LIỆT", mood: "angry", pose: "point_up", prop: "megaphone", lookAt: "audience", mouthOpen: 0.52, accent: BAO_PALETTE.coral },
];

/**
 * 1920x1080 Visual QA Model Sheet for Bao (Loc Cao Season 3).
 * Displays all 9 moods, all 8 props, lip-sync mouth shapes, and the locked Season 3 HUD preview.
 */
export const BaoModelSheet: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BAO_PALETTE.bg,
        backgroundImage: `linear-gradient(${BAO_PALETTE.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${BAO_PALETTE.gridLine} 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
        padding: "28px 42px 30px",
        fontFamily: BAO_FONT,
        color: BAO_PALETTE.ink,
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <LocCaoFontStyles />

      {/* Top Masthead + Locked HUD Preview */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: 14,
          borderBottom: `1.5px solid ${BAO_PALETTE.borderStrong}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
            }}
          >
            LOC CAO · MÙA 3
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-0.01em" }}>
              BAO MODEL SHEET — 9 BIỂU CẢM · 8 ĐẠO CỤ · 5 KHẨU HÌNH ASR
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: BAO_PALETTE.inkMuted, marginTop: 2 }}>
              Nhân vật chính “Tôi là Bao” · Obsidian Studio + Warm Steamed-Bun Editorial Vector Rig
            </div>
          </div>
        </div>

        {/* Mini HUD Preview */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 14px",
            borderRadius: 12,
            backgroundColor: BAO_PALETTE.bgElevated,
            border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 800, color: BAO_PALETTE.inkMuted, letterSpacing: "0.06em" }}>
            HUD PREVIEW:
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: BAO_PALETTE.surfaceGlass,
              border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: BAO_PALETTE.amber }} />
            Mùa 3 · Tập 01 · Họp 1 tiếng thành 2 phút
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 15px",
              borderRadius: 999,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            Loc Cao
          </div>
        </div>
      </div>

      {/* 3x3 Character Showcase Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          gap: 16,
          flex: 1,
          minHeight: 0,
        }}
      >
        {BAO_MODEL_CELLS.map((cell, idx) => (
          <div
            key={cell.code}
            style={{
              position: "relative",
              borderRadius: 16,
              backgroundColor: BAO_PALETTE.bgElevated,
              border: `1.5px solid ${BAO_PALETTE.border}`,
              padding: "12px 18px 8px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            {/* Subtle top accent stripe */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                backgroundColor: cell.accent,
              }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 900,
                    color: BAO_PALETTE.inkDark,
                    backgroundColor: cell.accent,
                    padding: "2px 8px",
                    borderRadius: 6,
                  }}
                >
                  {cell.code}
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: BAO_PALETTE.ink }}>
                  {cell.label}
                </span>
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: BAO_PALETTE.inkMuted,
                  padding: "3px 9px",
                  borderRadius: 6,
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                {cell.pose} · {cell.prop}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {/* Soft spotlight ring behind Bao */}
              <div
                style={{
                  position: "absolute",
                  width: 196,
                  height: 196,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${cell.accent}24 0%, transparent 72%)`,
                }}
              />
              <BaoMascot
                mood={cell.mood}
                pose={cell.pose}
                prop={cell.prop}
                lookAt={cell.lookAt}
                mouthOpen={cell.mouthOpen}
                scale={0.72}
                staticFrame={idx * 17}
              />
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
