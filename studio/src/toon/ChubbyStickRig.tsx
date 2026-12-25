import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ToonMood =
  | "idle"
  | "happy"
  | "shocked"
  | "smug"
  | "angry"
  | "sad"
  | "thinking"
  | "sweat_panic";

export type ToonViseme = "X" | "A" | "B" | "C" | "D" | "E" | "F";

export type ToonAction =
  | "idle"
  | "talk"
  | "walk"
  | "run"
  | "jump"
  | "squeeze"
  | "point_up"
  | "raise_flag"
  | "panic_wave"
  | "nod"
  | "shrug"
  | "bow";

export type ToonHat =
  | "none"
  | "khan_dong"
  | "non_la"
  | "mu_linh"
  | "vuong_mien"
  | "mu_tham_hiem"
  | "toc_bui"
  | "mu_luoi_trai"
  | "toc_dai"
  | "mu_canh_chuon"
  | "mu_mong_co";

export type ToonProp =
  | "none"
  | "orange"
  | "orange_crushed"
  | "flag"
  | "sword"
  | "spear"
  | "bowl"
  | "book"
  | "globe"
  | "fan"
  | "pointer"
  | "wine_jug"
  | "hoe"
  | "imperial_seal";

export interface ChubbyStickConfig {
  id?: string;
  label?: string;
  /** Base skin / head fill color (classic crisp cream or warm peach) */
  skinColor?: string;
  /** Tunic / bean-body fill color */
  bodyColor?: string;
  /** Accent sash / collar / stripe color */
  accentColor?: string;
  /** Pants / leg fill color */
  limbColor?: string;
  /** Shoe color */
  shoeColor?: string;
  /** Hat primary color */
  hatColor?: string;
  /** Hat trim / band color */
  hatAccent?: string;
  /** Hair color */
  hairColor?: string;
  /** Ink outline color (Two-Pass Seamless Characters technique) */
  inkColor?: string;
  /** Torso chubbiness multiplier: 0.85 (slim) -> 1.0 (chubby) -> 1.32 (extra round) */
  chubbiness?: number;
  /** Height scale multiplier */
  heightScale?: number;
  hat?: ToonHat;
  glasses?: boolean;
  mustache?: "none" | "scholar" | "villager" | "royal";
  beard?: boolean;
  scarfColor?: string;
  blush?: boolean;
  /** Distinct traditional collar / sash style */
  outfitStyle?: "ao_giao_linh" | "ao_ba_ba" | "explorer_vest" | "royal_robe" | "soldier_armor" | "tunic";
  /** Text rendered on held flag prop */
  flagText?: string;
  /** Unmistakable character identity & silhouette traits (Art Director pass) */
  isCowMascot?: boolean;
  scars?: boolean;
  stubble?: boolean;
  teethStyle?: "normal" | "bared_white" | "buck";
  chestTattoo?: boolean;
  jowls?: boolean;
  hairStyle?: "none" | "spiky_wild" | "frizzy_bun";
  shoulderTowel?: boolean;
}

export type ToonCharacterView = "front" | "three_quarter" | "side" | "back";

export interface ChubbyStickRigProps {
  config: ChubbyStickConfig;
  x?: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  mood?: ToonMood;
  viseme?: ToonViseme;
  action?: ToonAction;
  prop?: ToonProp;
  propHand?: "right" | "left";
  /** Deterministic seed for eye blink & micro breathing */
  seed?: number;
  /** Action intensity 0..1 */
  intensity?: number;
  /** Optional head tilt override in degrees */
  headTilt?: number;
  /** Hide contact shadow if standing inside a close-up crop */
  hideShadow?: boolean;
  /** Frame override for static model sheets */
  frameOverride?: number;
  /** Show small name badge beneath feet */
  showLabel?: boolean;
  /** View angle override: "front" (0°), "three_quarter" (45°), "side" (90° profile), "back" (180° behind) */
  headView?: ToonCharacterView;
}

type Pt = { x: number; y: number };

/** Analytical 2-bone IK solver for crisp cartoon elbows & knees */
function solveTwoBoneIK(
  root: Pt,
  target: Pt,
  len1: number,
  len2: number,
  bendDir: 1 | -1
): { mid: Pt; end: Pt } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy) || 0.001;
  const maxDist = Math.max(0.01, len1 + len2 - 0.5);
  const minDist = Math.abs(len1 - len2) + 0.5;
  const d = Math.min(maxDist, Math.max(minDist, rawDist));

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle = Math.min(1, Math.max(-1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d)));
  const jointOffset = Math.acos(cosAngle) * bendDir;
  const midAngle = baseAngle + jointOffset;

  const mid: Pt = {
    x: root.x + Math.cos(midAngle) * len1,
    y: root.y + Math.sin(midAngle) * len1,
  };
  const end: Pt =
    rawDist > maxDist
      ? {
          x: root.x + (dx / rawDist) * maxDist,
          y: root.y + (dy / rawDist) * maxDist,
        }
      : { x: target.x, y: target.y };

  return { mid, end };
}

function limbPath(root: Pt, mid: Pt, end: Pt): string {
  // Smooth quadratic-like bend around joint for pleasing organic cartoon limbs
  return `M ${root.x.toFixed(1)} ${root.y.toFixed(1)} Q ${mid.x.toFixed(1)} ${mid.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

/** Smooth organic chubby bean / pear torso path centered around (0, hipY -> shoulderY) */
function beanTorsoPath(shoulderY: number, hipY: number, halfW: number, bellyBulge: number): string {
  const topW = halfW * 0.72;
  const botW = halfW * 0.98;
  const midY = (shoulderY + hipY) * 0.56;
  const topY = shoulderY - 6;
  const botY = hipY + 12;

  return [
    `M 0 ${topY.toFixed(1)}`,
    `C ${(topW * 0.95).toFixed(1)} ${topY.toFixed(1)}, ${(halfW * 1.12).toFixed(1)} ${(midY - 22).toFixed(1)}, ${(halfW + bellyBulge).toFixed(1)} ${(midY + 6).toFixed(1)}`,
    `C ${(halfW + bellyBulge * 1.05).toFixed(1)} ${(botY - 6).toFixed(1)}, ${(botW * 0.78).toFixed(1)} ${botY.toFixed(1)}, 0 ${botY.toFixed(1)}`,
    `C ${(-botW * 0.78).toFixed(1)} ${botY.toFixed(1)}, ${(-halfW - bellyBulge * 1.05).toFixed(1)} ${(botY - 6).toFixed(1)}, ${(-halfW - bellyBulge).toFixed(1)} ${(midY + 6).toFixed(1)}`,
    `C ${(-halfW * 1.12).toFixed(1)} ${(midY - 22).toFixed(1)}, ${(-topW * 0.95).toFixed(1)} ${topY.toFixed(1)}, 0 ${topY.toFixed(1)}`,
    "Z",
  ].join(" ");
}

/** Renders held cartoon props aligned cleanly to the hand joint */
const CartoonProp: React.FC<{
  prop: ToonProp;
  hand: Pt;
  inkColor: string;
  frame: number;
  flagText?: string;
  facing: 1 | -1;
}> = ({ prop, hand, inkColor, frame, flagText, facing }) => {
  if (prop === "none") return null;

  if (prop === "orange") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 10})`}>
        <circle cx={0} cy={0} r={17} fill="#F97316" stroke={inkColor} strokeWidth={4.5} />
        <ellipse cx={-5} cy={-6} rx={5} ry={3} fill="#FDBA74" transform="rotate(-25 -5 -6)" opacity={0.85} />
        <path d="M 0 -17 C 4 -24, 12 -24, 14 -17 C 9 -14, 3 -14, 0 -17 Z" fill="#16A34A" stroke={inkColor} strokeWidth={2.8} strokeLinejoin="round" />
      </g>
    );
  }

  if (prop === "orange_crushed") {
    const tremor = Math.sin(frame * 1.7) * 2.2;
    const squashX = 1.24 + Math.sin(frame * 1.1) * 0.06;
    const squashY = 0.64 - Math.sin(frame * 1.1) * 0.05;
    return (
      <g transform={`translate(${hand.x + tremor}, ${hand.y - 6})`}>
        {/* Splashing juice droplets */}
        {[0, 1, 2, 3, 4].map((i) => {
          const t = ((frame * 0.14 + i * 0.21) % 1);
          const ang = -Math.PI * 0.88 + i * 0.44;
          const dist = 16 + t * 38;
          const dx = Math.cos(ang) * dist;
          const dy = Math.sin(ang) * dist + t * t * 34;
          return (
            <circle
              key={i}
              cx={dx}
              cy={dy}
              r={Math.max(1.5, 5.2 * (1 - t))}
              fill="#FB923C"
              stroke={inkColor}
              strokeWidth={1.6}
              opacity={1 - t * 0.6}
            />
          );
        })}
        <g transform={`scale(${squashX}, ${squashY})`}>
          <path
            d="M -18 -6 C -20 -18, -6 -16, 0 -10 C 8 -20, 20 -16, 18 -2 C 24 8, 12 18, 0 12 C -12 20, -24 10, -18 -6 Z"
            fill="#EA580C"
            stroke={inkColor}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <circle cx={-5} cy={-2} r={3.5} fill="#FEF08A" opacity={0.85} />
          <circle cx={6} cy={3} r={3} fill="#FEF08A" opacity={0.75} />
        </g>
        <path d="M 2 -14 C 7 -22, 16 -22, 15 -14" fill="#15803D" stroke={inkColor} strokeWidth={2.8} strokeLinejoin="round" />
      </g>
    );
  }

  if (prop === "flag") {
    const wave = Math.sin(frame * 0.22) * 10;
    const wave2 = Math.cos(frame * 0.22) * 8;
    const txt = flagText || "PHÁ CƯỜNG ĐỊCH BÁO HOÀNG ÂN";
    const words = txt.split(/\s+/);
    const line1 = words.slice(0, 3).join(" ");
    const line2 = words.slice(3).join(" ");
    const textFlip = facing === -1 ? "scale(-1, 1)" : undefined;
    return (
      <g transform={`translate(${hand.x}, ${hand.y})`}>
        {/* Flagpole */}
        <line x1={0} y1={52} x2={0} y2={-196} stroke={inkColor} strokeWidth={11} strokeLinecap="round" />
        <line x1={0} y1={52} x2={0} y2={-196} stroke="#8B5A2B" strokeWidth={6} strokeLinecap="round" />
        <circle cx={0} cy={-200} r={8} fill="#F59E0B" stroke={inkColor} strokeWidth={3.5} />
        {/* Generous fluttering red-gold banner (zero text overflow!) */}
        <path
          d={`M 2 -190 Q 82 ${-196 + wave} 166 ${-184 - wave2 * 0.6} L 150 ${-144 - wave2 * 0.4} L 168 ${-102 - wave2 * 0.6} Q 82 ${-110 + wave * 0.8} 2 -106 Z`}
          fill="#B91C1C"
          stroke={inkColor}
          strokeWidth={5.2}
          strokeLinejoin="round"
        />
        {/* Golden trim top & bottom */}
        <path
          d={`M 10 -180 Q 82 ${-186 + wave * 0.8} 152 ${-175 - wave2 * 0.45}`}
          fill="none"
          stroke="#FCD34D"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <path
          d={`M 10 -116 Q 82 ${-120 + wave * 0.7} 152 ${-112 - wave2 * 0.45}`}
          fill="none"
          stroke="#FCD34D"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.9}
        />
        <g transform={`translate(78, ${-146 + wave * 0.25}) ${textFlip || ""}`}>
          <text
            x={0}
            y={line2 ? -5 : 5}
            textAnchor="middle"
            fill="#FEF08A"
            fontFamily="Be Vietnam Pro, Noto Serif, sans-serif"
            fontWeight={900}
            fontSize={line2 ? 12.2 : 12.8}
            letterSpacing="0.1"
          >
            {line1}
          </text>
          {line2 ? (
            <text
              x={0}
              y={13}
              textAnchor="middle"
              fill="#FEF08A"
              fontFamily="Be Vietnam Pro, Noto Serif, sans-serif"
              fontWeight={900}
              fontSize={12.2}
              letterSpacing="0.1"
            >
              {line2}
            </text>
          ) : null}
        </g>
      </g>
    );
  }

  if (prop === "sword") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y}) rotate(-32)`}>
        <rect x={-5} y={-2} width={10} height={24} rx={4} fill="#78350F" stroke={inkColor} strokeWidth={3.5} />
        <rect x={-16} y={-8} width={32} height={8} rx={4} fill="#D97706" stroke={inkColor} strokeWidth={3.5} />
        <path d="M -6 -8 L -4 -86 L 0 -100 L 4 -86 L 6 -8 Z" fill="#E2E8F0" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        <line x1={0} y1={-12} x2={0} y2={-82} stroke="#94A3B8" strokeWidth={2.5} />
      </g>
    );
  }

  if (prop === "spear") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y}) rotate(6)`}>
        <line x1={0} y1={72} x2={0} y2={-158} stroke={inkColor} strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={72} x2={0} y2={-158} stroke="#6B4226" strokeWidth={5.2} strokeLinecap="round" />
        {/* Red tassel */}
        <path d="M 0 -132 C -12 -124, -14 -106, -4 -102 C 0 -114, 0 -122, 0 -132 Z" fill="#DC2626" stroke={inkColor} strokeWidth={2.6} />
        <path d="M -9 -152 L 0 -188 L 9 -152 L 0 -144 Z" fill="#CBD5E1" stroke={inkColor} strokeWidth={3.8} strokeLinejoin="round" />
      </g>
    );
  }

  if (prop === "bowl") {
    const s1 = ((frame * 0.03) % 1);
    const s2 = ((frame * 0.03 + 0.5) % 1);
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 6})`}>
        {/* Warm steam wisps */}
        {[s1, s2].map((s, i) => (
          <path
            key={i}
            d={`M ${-8 + i * 16} ${-18 - s * 22} Q ${-14 + i * 16} ${-28 - s * 22} ${-4 + i * 16} ${-38 - s * 22}`}
            fill="none"
            stroke="#FFFBEB"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={(1 - s) * 0.85}
          />
        ))}
        <path d="M -24 -6 L 24 -6 C 22 18, 12 24, 0 24 C -12 24, -22 18, -24 -6 Z" fill="#FEF3C7" stroke={inkColor} strokeWidth={4.5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-6} rx={24} ry={7} fill="#ECFCCB" stroke={inkColor} strokeWidth={3.5} />
        <circle cx={-8} cy={-6} r={3} fill="#16A34A" />
        <circle cx={7} cy={-5} r={2.5} fill="#15803D" />
        <circle cx={1} cy={-8} r={2.2} fill="#4ADE80" />
        <path d="M -14 10 L 14 10" stroke="#1D4ED8" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
      </g>
    );
  }

  if (prop === "book") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 6}) rotate(-10)`}>
        <rect x={-18} y={-24} width={36} height={46} rx={4} fill="#881337" stroke={inkColor} strokeWidth={4.2} />
        <rect x={-13} y={-18} width={26} height={34} rx={2} fill="#FEF3C7" opacity={0.22} />
        <line x1={-12} y1={-24} x2={-12} y2={22} stroke={inkColor} strokeWidth={3} />
        <rect x={-7} y={-12} width={19} height={10} rx={1.5} fill="#FDE68A" stroke={inkColor} strokeWidth={2} />
      </g>
    );
  }

  if (prop === "globe") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 16})`}>
        <circle cx={0} cy={0} r={23} fill="#38BDF8" stroke={inkColor} strokeWidth={4.5} />
        <path d="M -14 -10 Q -4 -16 4 -8 Q 10 -2 2 8 Q -8 10 -14 2 Z" fill="#22C55E" stroke={inkColor} strokeWidth={2.4} />
        <path d="M 10 -12 Q 18 -6 16 4 Q 10 8 8 0 Z" fill="#4ADE80" stroke={inkColor} strokeWidth={2} />
        <ellipse cx={-7} cy={-8} rx={5} ry={3} fill="#E0F2FE" opacity={0.7} transform="rotate(-25 -7 -8)" />
        <path d="M -26 6 A 28 28 0 0 0 24 14" fill="none" stroke="#B45309" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  }

  if (prop === "fan") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y}) rotate(-18)`}>
        <path d="M 0 2 L -30 -32 A 42 42 0 0 1 30 -32 Z" fill="#FEF3C7" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        <line x1={0} y1={2} x2={-14} y2={-36} stroke="#92400E" strokeWidth={2.2} />
        <line x1={0} y1={2} x2={0} y2={-39} stroke="#92400E" strokeWidth={2.2} />
        <line x1={0} y1={2} x2={14} y2={-36} stroke="#92400E" strokeWidth={2.2} />
      </g>
    );
  }

  if (prop === "wine_jug") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 4}) rotate(-22)`}>
        <ellipse cx={0} cy={4} rx={17} ry={21} fill="#92400E" stroke={inkColor} strokeWidth={4.5} />
        <ellipse cx={-5} cy={-2} rx={5} ry={8} fill="#B45309" opacity={0.75} />
        <rect x={-7} y={-23} width={14} height={11} rx={3} fill="#78350F" stroke={inkColor} strokeWidth={4} />
        <ellipse cx={0} cy={-24} rx={10} ry={4} fill="#D97706" stroke={inkColor} strokeWidth={3.5} />
        {/* White paper wine label */}
        <rect x={-10} y={-4} width={20} height={16} rx={3} fill="#FEF3C7" stroke={inkColor} strokeWidth={2.5} />
        <line x1={-6} y1={2} x2={6} y2={2} stroke="#991B1B" strokeWidth={2.6} />
        <line x1={-5} y1={7} x2={5} y2={7} stroke="#1A1411" strokeWidth={2} />
      </g>
    );
  }

  if (prop === "hoe") {
    return (
      <g transform={`translate(${hand.x + 6}, ${hand.y}) rotate(22)`}>
        <line x1={0} y1={66} x2={0} y2={-136} stroke={inkColor} strokeWidth={11} strokeLinecap="round" />
        <line x1={0} y1={66} x2={0} y2={-136} stroke="#92400E" strokeWidth={6} strokeLinecap="round" />
        <path d="M -4 -136 L 42 -128 L 46 -98 L 12 -106 L -4 -120 Z" fill="#64748B" stroke={inkColor} strokeWidth={4.2} strokeLinejoin="round" />
        <line x1={8} y1={-131} x2={38} y2={-124} stroke="#CBD5E1" strokeWidth={2.4} />
      </g>
    );
  }

  if (prop === "imperial_seal") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 6}) rotate(-8)`}>
        <rect x={-22} y={-14} width={44} height={24} rx={6} fill="#FDE047" stroke={inkColor} strokeWidth={4.2} />
        <circle cx={-22} cy={-2} r={8} fill="#B91C1C" stroke={inkColor} strokeWidth={3.5} />
        <circle cx={22} cy={-2} r={8} fill="#B91C1C" stroke={inkColor} strokeWidth={3.5} />
        <rect x={-7} y={-16} width={14} height={28} fill="#DC2626" stroke={inkColor} strokeWidth={2.6} />
      </g>
    );
  }

  // pointer (aims outward away from face/glasses toward board or photo!)
  return (
    <g transform={`translate(${hand.x}, ${hand.y}) rotate(36)`}>
      <line x1={0} y1={10} x2={0} y2={-96} stroke={inkColor} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={10} x2={0} y2={-96} stroke="#EAB308" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={0} cy={-96} r={5.5} fill="#EF4444" stroke={inkColor} strokeWidth={2.5} />
    </g>
  );
};

/** Renders 7 Rhubarb-compatible cartoon mouth visemes (X, A, B, C, D, E, F) */
const ToonMouth: React.FC<{ viseme: ToonViseme; mood: ToonMood; inkColor: string }> = ({
  viseme,
  mood,
  inkColor,
}) => {
  if (viseme === "X") {
    if (mood === "happy" || mood === "smug") {
      return (
        <path
          d={mood === "smug" ? "M -9 14 Q 2 18 13 10" : "M -12 12 Q 0 22 12 12"}
          fill="none"
          stroke={inkColor}
          strokeWidth={4}
          strokeLinecap="round"
        />
      );
    }
    if (mood === "sad") {
      return <path d="M -11 18 Q 0 11 11 18" fill="none" stroke={inkColor} strokeWidth={4} strokeLinecap="round" />;
    }
    if (mood === "angry") {
      return (
        <path
          d="M -13 18 Q -6 12 0 16 Q 6 12 13 18"
          fill="none"
          stroke={inkColor}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    }
    if (mood === "shocked" || mood === "sweat_panic") {
      return <ellipse cx={0} cy={17} rx={8} ry={11} fill="#7F1D1D" stroke={inkColor} strokeWidth={3.8} />;
    }
    return <path d="M -8 15 Q 0 16 8 15" fill="none" stroke={inkColor} strokeWidth={3.8} strokeLinecap="round" />;
  }

  if (viseme === "A") {
    return <path d="M -10 15 Q 0 17 10 15" fill="none" stroke={inkColor} strokeWidth={4.6} strokeLinecap="round" />;
  }
  if (viseme === "B") {
    return (
      <g>
        <path d="M -10 13 Q 0 11 10 13 Q 9 21 0 21 Q -9 21 -10 13 Z" fill="#7F1D1D" stroke={inkColor} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M -7 13.5 L 7 13.5 L 6 16 L -6 16 Z" fill="#FFFFFF" />
      </g>
    );
  }
  if (viseme === "C") {
    return (
      <g>
        <path d="M -11 11 Q 0 8 11 11 Q 10 23 0 23 Q -10 23 -11 11 Z" fill="#7F1D1D" stroke={inkColor} strokeWidth={3.6} />
        <path d="M -6 20 Q 0 15 6 20" fill="#FB7185" />
      </g>
    );
  }
  if (viseme === "D") {
    return (
      <g>
        <path d="M -14 9 Q 0 5 14 9 Q 12 28 0 28 Q -12 28 -14 9 Z" fill="#7F1D1D" stroke={inkColor} strokeWidth={4} />
        <path d="M -9 10 L 9 10 L 8 14 L -8 14 Z" fill="#FFFFFF" />
        <ellipse cx={0} cy={23} rx={7} ry={4.2} fill="#FB7185" />
      </g>
    );
  }
  if (viseme === "E") {
    return <ellipse cx={0} cy={17} rx={7.5} ry={9.5} fill="#7F1D1D" stroke={inkColor} strokeWidth={3.8} />;
  }
  // F
  return (
    <g>
      <path d="M -9 14 Q 0 12 9 14 Q 7 21 0 21 Q -7 21 -9 14 Z" fill="#7F1D1D" stroke={inkColor} strokeWidth={3.4} />
      <rect x={-5} y={13} width={10} height={4} rx={1} fill="#FFFFFF" />
    </g>
  );
};

export const ChubbyStickRig: React.FC<ChubbyStickRigProps> = ({
  config,
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  mood = "idle",
  viseme = "X",
  action = "idle",
  prop = "none",
  propHand = "right",
  seed = 1,
  intensity = 1,
  headTilt = 0,
  hideShadow = false,
  frameOverride,
  showLabel = false,
  headView,
}) => {
  const realFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = frameOverride ?? realFrame;

  const {
    skinColor = "#FFF3DF",
    bodyColor = "#C83E37",
    accentColor = "#F59E0B",
    limbColor = "#2E2A28",
    shoeColor = "#3B281E",
    hatColor = "#1F2937",
    hatAccent = "#F59E0B",
    hairColor = "#1E1916",
    inkColor = "#1A1411",
    chubbiness = 1.08,
    heightScale = 1,
    hat = "none",
    glasses = false,
    mustache = "none",
    beard = false,
    scarfColor,
    blush = true,
    outfitStyle = "tunic",
    flagText,
    label,
    isCowMascot = false,
    scars = false,
    stubble = false,
    teethStyle = "normal",
    chestTattoo = false,
    jowls = false,
    hairStyle = "none",
    shoulderTowel = false,
  } = config;

  // Breathing & secondary motion
  const breath = Math.sin(frame * 0.11 + seed * 1.7);
  const walkPhase = frame * (action === "run" ? 0.36 : 0.22) + seed;

  let bodyY = -74;
  let bodyTilt = 0;
  let squashX = 1 + breath * 0.022;
  let squashY = 1 - breath * 0.02;
  let dynHeadTilt = headTilt + breath * 1.6;
  let jumpLift = 0;

  // Default hand & foot target coords relative to ground center (0, 0)
  const shoulderW = 28 * Math.min(1.25, Math.max(0.85, chubbiness));
  const hipW = 20 * Math.min(1.25, Math.max(0.85, chubbiness));

  let leftHand: Pt = { x: -shoulderW - 22, y: -62 + breath * 3 };
  let rightHand: Pt = { x: shoulderW + 24, y: -64 - breath * 3 };
  let leftFoot: Pt = { x: -hipW - 4, y: 0 };
  let rightFoot: Pt = { x: hipW + 4, y: 0 };

  if (action === "walk" || action === "run") {
    const amp = action === "run" ? 34 : 22;
    const lift = action === "run" ? 22 : 12;
    const s = Math.sin(walkPhase);
    const c = Math.cos(walkPhase);
    leftFoot = { x: s * amp, y: -Math.max(0, c) * lift };
    rightFoot = { x: -s * amp, y: -Math.max(0, -c) * lift };
    bodyY += -Math.abs(s) * (action === "run" ? 11 : 6);
    bodyTilt = action === "run" ? 10 + s * 4 : s * 3.5;
    leftHand = { x: -shoulderW - 14 - s * (amp * 0.8), y: -68 + Math.abs(s) * -8 };
    rightHand = { x: shoulderW + 14 + s * (amp * 0.8), y: -68 + Math.abs(s) * -8 };
    squashY = 1 + Math.abs(c) * 0.05;
    squashX = 1 - Math.abs(c) * 0.03;
  } else if (action === "talk") {
    const g = Math.sin(frame * 0.21 + seed);
    rightHand = { x: shoulderW + 34 + g * 12, y: -96 + Math.cos(frame * 0.28) * 14 };
    leftHand = { x: -shoulderW - 20, y: -66 + g * 6 };
    dynHeadTilt += g * 4;
    bodyTilt = g * 2;
  } else if (action === "jump") {
    const bounce = Math.abs(Math.sin(frame * 0.24 + seed));
    jumpLift = bounce * 42 * intensity;
    bodyY -= jumpLift;
    leftFoot = { x: -hipW - 10, y: -jumpLift * 0.72 };
    rightFoot = { x: hipW + 10, y: -jumpLift * 0.52 };
    leftHand = { x: -shoulderW - 32, y: -128 - jumpLift * 0.4 };
    rightHand = { x: shoulderW + 34, y: -132 - jumpLift * 0.4 };
    squashY = 1.09;
    squashX = 0.92;
  } else if (action === "squeeze") {
    const trem = Math.sin(frame * 1.45) * 3.8 * intensity;
    bodyTilt = -5 + trem * 0.5;
    bodyY += 7;
    squashX = 1.09;
    squashY = 0.91;
    dynHeadTilt += -7 + trem * 0.7;
    leftHand = { x: 24 + trem * 0.4, y: -88 + Math.sin(frame * 0.9) * 3 };
    rightHand = { x: 40 - trem * 0.4, y: -90 - Math.sin(frame * 0.9) * 3 };
  } else if (action === "point_up") {
    rightHand = { x: shoulderW + 36, y: -146 + Math.sin(frame * 0.25) * 6 };
    leftHand = { x: -shoulderW - 16, y: -62 };
    dynHeadTilt += -4;
    bodyTilt = -3;
  } else if (action === "raise_flag") {
    const puff = spring({ frame, fps, config: { damping: 11, stiffness: 120 } });
    rightHand = { x: shoulderW + 32, y: interpolate(puff, [0, 1], [-80, -142]) + Math.sin(frame * 0.14) * 4 };
    leftHand = { x: -shoulderW - 22, y: -58 };
    bodyTilt = 3;
    dynHeadTilt += -3;
    squashY = 1.04;
    squashX = 0.97;
  } else if (action === "panic_wave") {
    const w = Math.sin(frame * 0.55 + seed);
    leftHand = { x: -shoulderW - 34, y: -134 + w * 18 };
    rightHand = { x: shoulderW + 34, y: -134 - w * 18 };
    jumpLift = Math.abs(w) * 14;
    bodyY -= jumpLift;
    leftFoot = { x: -hipW - 10, y: -jumpLift * 0.5 };
    rightFoot = { x: hipW + 10, y: -jumpLift * 0.5 };
    bodyTilt = w * 6;
    dynHeadTilt += -w * 8;
  } else if (action === "nod") {
    dynHeadTilt += Math.sin(frame * 0.28) * 10;
  } else if (action === "shrug") {
    leftHand = { x: -shoulderW - 34, y: -92 + breath * 4 };
    rightHand = { x: shoulderW + 34, y: -92 + breath * 4 };
    dynHeadTilt += 6;
  } else if (action === "bow") {
    bodyTilt = 14;
    bodyY += 8;
    leftHand = { x: 18, y: -76 };
    rightHand = { x: 30, y: -76 };
    dynHeadTilt += 12;
  }

  // Resolve 360-degree character view angle cleanly before torso geometry
  const isMoving = action === "walk" || action === "run";
  const resolvedView: ToonCharacterView = headView ?? (isMoving ? "side" : "front");
  const isBackView = resolvedView === "back";
  const isSideView = resolvedView === "side";
  const isThreeQuarter = resolvedView === "three_quarter";

  // Torso geometry (narrower sleeker profile in true 90° side view!)
  const torsoHalfW = 35 * chubbiness * (isSideView ? 0.78 : isThreeQuarter ? 0.92 : 1.0);
  const bellyBulge = 15 * chubbiness * (isSideView ? 0.85 : 1.0);
  const shoulderY = bodyY - 58;
  const hipY = bodyY + 12;
  const headR = 45;
  const headX = 0;
  const headY = shoulderY - 40;

  // Shoulders & hips
  const lShoulder: Pt = { x: -shoulderW, y: shoulderY + 12 };
  const rShoulder: Pt = { x: shoulderW, y: shoulderY + 12 };
  const lHip: Pt = { x: -hipW * 0.85, y: hipY + 4 };
  const rHip: Pt = { x: hipW * 0.85, y: hipY + 4 };

  // Two-bone IK for limbs
  // Note: in SVG (+X right, +Y down), baseAngle hip->foot is ~+90 deg.
  // bendDir = -1 moves joint toward +X (knee forward / right in local facing=+1 space);
  // bendDir = +1 moves joint toward -X (elbow backward / left in local facing=+1 space).
  const armLen = 36;
  const legLen = 36;
  const lArmIK = solveTwoBoneIK(lShoulder, leftHand, armLen, armLen, 1);
  const rArmIK = solveTwoBoneIK(rShoulder, rightHand, armLen, armLen, isMoving ? 1 : -1);
  const lLegIK = solveTwoBoneIK(lHip, leftFoot, legLen, legLen, -1);
  const rLegIK = solveTwoBoneIK(rHip, rightFoot, legLen, legLen, isMoving ? -1 : 1);

  // Automatic deterministic eye blink (natural ~3.2s rhythm)
  const blinkCycle = (frame + Math.floor(seed * 37)) % 96;
  const isBlinking =
    blinkCycle >= 91 && blinkCycle <= 94 && mood !== "shocked" && mood !== "sweat_panic";

  const activePropHand = propHand === "left" ? lArmIK.end : rArmIK.end;
  const scarfWave = Math.sin(frame * 0.16 + seed) * 10;
  const shadowScale = Math.max(0.48, 1 - jumpLift / 110);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale * heightScale})`}>
      {/* Ground Contact Shadow */}
      {!hideShadow && (
        <ellipse
          cx={0}
          cy={6}
          rx={50 * chubbiness * shadowScale}
          ry={11 * shadowScale}
          fill="rgba(26, 20, 17, 0.22)"
        />
      )}

      {/* Main Character Root with Squash/Stretch + Tilt */}
      <g
        transform={`translate(0, 0) rotate(${bodyTilt}, 0, ${hipY}) scale(${squashX}, ${squashY})`}
      >
        {/* BACK LEG (Two-Pass Seamless!) */}
        <g>
          <path d={limbPath(lHip, lLegIK.mid, lLegIK.end)} fill="none" stroke={inkColor} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(lHip, lLegIK.mid, lLegIK.end)} fill="none" stroke={limbColor} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={lLegIK.end.x + 6} cy={lLegIK.end.y + 1} rx={13} ry={7.5} fill={shoeColor} stroke={inkColor} strokeWidth={4.2} />
        </g>

        {/* FRONT LEG (Two-Pass Seamless!) */}
        <g>
          <path d={limbPath(rHip, rLegIK.mid, rLegIK.end)} fill="none" stroke={inkColor} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(rHip, rLegIK.mid, rLegIK.end)} fill="none" stroke={limbColor} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={rLegIK.end.x + 7} cy={rLegIK.end.y + 1} rx={13.5} ry={7.5} fill={shoeColor} stroke={inkColor} strokeWidth={4.2} />
        </g>

        {/* BACK ARM (Two-Pass Seamless!) */}
        <g>
          <path d={limbPath(lShoulder, lArmIK.mid, lArmIK.end)} fill="none" stroke={inkColor} strokeWidth={17.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(lShoulder, lArmIK.mid, lArmIK.end)} fill="none" stroke={bodyColor} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={lArmIK.end.x} cy={lArmIK.end.y} r={8.5} fill={skinColor} stroke={inkColor} strokeWidth={3.8} />
        </g>

        {/* Flowing scarf back tail (secondary motion!) */}
        {scarfColor && (
          <path
            d={`M -16 ${shoulderY + 4} Q ${-42 - scarfWave * 0.4} ${shoulderY + 26 + scarfWave} ${-56 - scarfWave * 0.5} ${shoulderY + 58}`}
            fill="none"
            stroke={inkColor}
            strokeWidth={17}
            strokeLinecap="round"
          />
        )}
        {scarfColor && (
          <path
            d={`M -16 ${shoulderY + 4} Q ${-42 - scarfWave * 0.4} ${shoulderY + 26 + scarfWave} ${-56 - scarfWave * 0.5} ${shoulderY + 58}`}
            fill="none"
            stroke={scarfColor}
            strokeWidth={10.5}
            strokeLinecap="round"
          />
        )}

        {/* CHUBBY BEAN TORSO (Two-Pass Thick Ink Cartoon Outline) */}
        <g>
          <path
            d={beanTorsoPath(shoulderY, hipY, torsoHalfW, bellyBulge)}
            fill={bodyColor}
            stroke={inkColor}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Subtle belly rim highlight for dimensional cartoon appeal */}
          <path
            d={`M ${-torsoHalfW * 0.55} ${shoulderY + 12} Q ${-torsoHalfW * 0.85} ${(shoulderY + hipY) * 0.55} ${-torsoHalfW * 0.45} ${hipY - 4}`}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.22}
            strokeWidth={7}
            strokeLinecap="round"
          />

          {/* Outfit Details (front details hidden in back view for clean silhouette!) */}
          {!isBackView && outfitStyle === "ao_giao_linh" && (
            <>
              <path d={`M -18 ${shoulderY - 2} L 12 ${shoulderY + 34} L -16 ${shoulderY + 36}`} fill="none" stroke={accentColor} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M 18 ${shoulderY - 2} L 0 ${shoulderY + 20}`} fill="none" stroke={accentColor} strokeWidth={5.5} strokeLinecap="round" />
              <path
                d={`M ${-torsoHalfW - 4} ${hipY - 14} Q 0 ${hipY - 4} ${torsoHalfW + 4} ${hipY - 14}`}
                fill="none"
                stroke={accentColor}
                strokeWidth={10}
                strokeLinecap="round"
              />
            </>
          )}
          {isBackView && (outfitStyle === "ao_giao_linh" || outfitStyle === "royal_robe" || outfitStyle === "tunic" || outfitStyle === "explorer_vest") && (
            <>
              {/* Clean back belt & simple center seam */}
              <path d={`M 0 ${shoulderY + 8} L 0 ${hipY + 6}`} stroke={inkColor} strokeWidth={2.6} strokeOpacity={0.22} strokeLinecap="round" />
              <path
                d={`M ${-torsoHalfW - 4} ${hipY - 14} Q 0 ${hipY - 8} ${torsoHalfW + 4} ${hipY - 14}`}
                fill="none"
                stroke={outfitStyle === "royal_robe" ? "#7F1D1D" : outfitStyle === "explorer_vest" ? "#451A03" : accentColor}
                strokeWidth={9.5}
                strokeLinecap="round"
              />
            </>
          )}
          {!isBackView && outfitStyle === "royal_robe" && (
            <>
              <path d={`M -20 ${shoulderY} L 0 ${shoulderY + 28} L 20 ${shoulderY}`} fill="none" stroke="#991B1B" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={0} cy={shoulderY + 42} r={10} fill="none" stroke="#B91C1C" strokeWidth={3.2} />
              <path
                d={`M ${-torsoHalfW - 6} ${hipY - 14} Q 0 ${hipY - 4} ${torsoHalfW + 6} ${hipY - 14}`}
                fill="none"
                stroke="#7F1D1D"
                strokeWidth={11}
                strokeLinecap="round"
              />
              <rect x={-10} y={hipY - 17} width={20} height={14} rx={3} fill="#FEF08A" stroke={inkColor} strokeWidth={3} />
            </>
          )}
          {!isBackView && outfitStyle === "soldier_armor" && (
            <>
              <rect x={-torsoHalfW * 0.72} y={shoulderY + 12} width={torsoHalfW * 1.44} height={38} rx={10} fill="#7C2D12" stroke={inkColor} strokeWidth={3.5} opacity={0.9} />
              <line x1={-torsoHalfW * 0.65} y1={shoulderY + 30} x2={torsoHalfW * 0.65} y2={shoulderY + 30} stroke={accentColor} strokeWidth={3.5} />
              <circle cx={0} cy={shoulderY + 30} r={9} fill={accentColor} stroke={inkColor} strokeWidth={3} />
            </>
          )}
          {!isBackView && outfitStyle === "explorer_vest" && (
            <>
              <path d={`M -16 ${shoulderY} L -16 ${hipY + 8} M 16 ${shoulderY} L 16 ${hipY + 8}`} stroke={inkColor} strokeWidth={3.2} strokeOpacity={0.35} />
              <rect x={-32} y={shoulderY + 26} width={16} height={16} rx={3} fill="#D97706" stroke={inkColor} strokeWidth={3} />
              <rect x={16} y={shoulderY + 26} width={16} height={16} rx={3} fill="#D97706" stroke={inkColor} strokeWidth={3} />
              <path d={`M ${-torsoHalfW - 4} ${hipY - 10} Q 0 ${hipY - 2} ${torsoHalfW + 4} ${hipY - 10}`} fill="none" stroke="#451A03" strokeWidth={9} />
            </>
          )}
          {!isBackView && outfitStyle === "ao_ba_ba" && (
            <>
              <line x1={0} y1={shoulderY - 2} x2={0} y2={hipY + 10} stroke={inkColor} strokeWidth={3} strokeOpacity={0.45} />
              {[12, 28, 44].map((dy) => (
                <circle key={dy} cx={0} cy={shoulderY + dy} r={3.2} fill={accentColor} stroke={inkColor} strokeWidth={1.6} />
              ))}
            </>
          )}
          {!isBackView && outfitStyle === "tunic" && (
            <path
              d={`M ${-torsoHalfW - 4} ${hipY - 12} Q 0 ${hipY - 2} ${torsoHalfW + 4} ${hipY - 12}`}
              fill="none"
              stroke={accentColor}
              strokeWidth={8.5}
              strokeLinecap="round"
            />
          )}

          {/* Scarf neck wrap */}
          {scarfColor && (
            <ellipse cx={0} cy={shoulderY + 2} rx={26} ry={10} fill={scarfColor} stroke={inkColor} strokeWidth={4.2} />
          )}

          {/* Rolled peasant towel on neck (Chí Phèo age 20 / farmer!) */}
          {shoulderTowel && (
            <path d={`M -34 ${shoulderY + 4} Q 0 ${shoulderY + 18} 34 ${shoulderY + 4} L 28 ${shoulderY + 22} Q 0 ${shoulderY + 34} -28 ${shoulderY + 22} Z`} fill="#FFFDF7" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
          )}

          {/* Open ragged shirt & inked chest mark (Chí Phèo — front only!) */}
          {!isBackView && chestTattoo && (
            <g>
              <path d={`M -16 ${shoulderY - 2} L 0 ${shoulderY + 52} L 16 ${shoulderY - 2} Z`} fill={skinColor} stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
              <path d={`M -7 ${shoulderY + 14} Q 2 ${shoulderY + 20} -5 ${shoulderY + 28} Q 4 ${shoulderY + 34} -2 ${shoulderY + 40}`} fill="none" stroke="#1E293B" strokeWidth={3.2} strokeLinecap="round" opacity={0.8} />
              <circle cx={6} cy={shoulderY + 20} r={2.5} fill="#7F1D1D" />
            </g>
          )}
        </g>

        {/* HEAD GROUP */}
        <g transform={`translate(${headX}, ${headY}) rotate(${dynHeadTilt}, 0, 26)`}>
          {/* Cute cow ears & curved horns behind head for "Bò Học..." mascots! */}
          {isCowMascot && !isSideView && (
            <g>
              {/* Drooping spotted bull ears positioned cleanly below hat brims */}
              <ellipse cx={-headR - 17} cy={4} rx={19} ry={10.5} fill="#FFFDF7" stroke={inkColor} strokeWidth={4.8} transform={`rotate(-22 ${-headR - 17} 4)`} />
              <ellipse cx={-headR - 17} cy={4} rx={9.5} ry={4.6} fill="#FCA5A5" transform={`rotate(-22 ${-headR - 17} 4)`} opacity={0.72} />
              {!isThreeQuarter && (
                <ellipse cx={headR + 17} cy={4} rx={19} ry={10.5} fill="#1A1411" stroke={inkColor} strokeWidth={4.8} transform={`rotate(22 ${headR + 17} 4)`} />
              )}
              {isThreeQuarter && (
                <ellipse cx={headR + 10} cy={5} rx={14} ry={9.5} fill="#1A1411" stroke={inkColor} strokeWidth={4.4} transform={`rotate(28 ${headR + 10} 5)`} />
              )}
              {/* Curved golden cow horns flaring cleanly outside cap/hat crowns */}
              <path d="M -33 -30 C -52 -46, -50 -68, -33 -66 C -28 -52, -23 -42, -19 -34 Z" fill="#FDE68A" stroke={inkColor} strokeWidth={4.6} strokeLinejoin="round" />
              <path d="M 33 -30 C 52 -46, 50 -68, 33 -66 C 28 -52, 23 -42, 19 -34 Z" fill="#FDE68A" stroke={inkColor} strokeWidth={4.6} strokeLinejoin="round" />
            </g>
          )}
          {/* True 90° profile cow horn & near ear */}
          {isCowMascot && isSideView && (
            <g>
              <path d="M -4 -34 C -16 -52, -8 -70, 6 -66 C 4 -52, 4 -42, 6 -34 Z" fill="#FDE68A" stroke={inkColor} strokeWidth={4.6} strokeLinejoin="round" />
              <path d="M 10 -32 C 18 -46, 28 -56, 36 -50 C 28 -40, 22 -34, 18 -28 Z" fill="#FCD34D" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
            </g>
          )}

          {/* Spiky wild hair or huge frizzy bun behind head */}
          {hairStyle === "spiky_wild" && (
            <path d="M -48 2 L -60 -16 L -44 -20 L -50 -40 L -28 -34 L -18 -54 L -2 -38 L 16 -54 L 24 -34 L 46 -42 L 42 -20 L 58 -12 L 46 6 Z" fill={hairColor} stroke={inkColor} strokeWidth={5} strokeLinejoin="round" />
          )}
          {hairStyle === "frizzy_bun" && (
            <g>
              <circle cx={0} cy={-50} r={22} fill={hairColor} stroke={inkColor} strokeWidth={5.2} />
              <path d="M -52 10 C -62 -20, -40 -48, 0 -46 C 40 -48, 62 -20, 52 10 C 42 -6, -42 -6, -52 10 Z" fill={hairColor} stroke={inkColor} strokeWidth={5.2} strokeLinejoin="round" />
              <circle cx={-12} cy={-54} r={6} fill="#DC2626" opacity={0.85} />
            </g>
          )}

          {/* Round expressive chubby head (or fat smug jowls for Bá Kiến!) */}
          <ellipse cx={0} cy={0} rx={headR + (jowls ? 8 : 3)} ry={headR - 2} fill={skinColor} stroke={inkColor} strokeWidth={6} />
          {jowls && (
            <>
              <ellipse cx={-26} cy={14} rx={18} ry={16} fill={skinColor} stroke={inkColor} strokeWidth={4.5} />
              <ellipse cx={26} cy={14} rx={18} ry={16} fill={skinColor} stroke={inkColor} strokeWidth={4.5} />
              <ellipse cx={0} cy={16} rx={36} ry={19} fill={skinColor} />
              {!isBackView && (
                <path d="M -18 26 Q 0 34 18 26" fill="none" stroke={inkColor} strokeWidth={3.2} opacity={0.55} />
              )}
            </>
          )}
          {/* Subtle cute spotted cow patch on host forehead (front/3/4/side) */}
          {isCowMascot && !isBackView && !isSideView && (
            <ellipse cx={isThreeQuarter ? 28 : 22} cy={-18} rx={14} ry={11} fill="#1A1411" opacity={0.86} transform="rotate(18 22 -18)" />
          )}
          {/* True 90° side-profile back-of-head hair / cow spot + nose bump + near ear */}
          {isSideView && (
            <g>
              {isCowMascot ? (
                <>
                  <ellipse cx={-16} cy={-10} rx={20} ry={16} fill="#1A1411" opacity={0.88} transform="rotate(-12 -16 -10)" />
                  <ellipse cx={-26} cy={14} rx={11} ry={9} fill="#1A1411" opacity={0.84} />
                </>
              ) : (
                <path
                  d={`M -6 -42 C -30 -40, ${-headR - 3} -18, ${-headR - 1} 8 Q -34 28 -18 20 Q -14 0 -18 -18 Q -14 -34 -6 -42 Z`}
                  fill={hairStyle !== "none" || hat === "toc_bui" ? hairColor : "#1F1B18"}
                  stroke={inkColor}
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                />
              )}
              {/* Profile nose bump on leading edge */}
              <path d={`M ${headR - 2} -4 Q ${headR + 12} 2 ${headR - 2} 9`} fill={skinColor} stroke={inkColor} strokeWidth={4.8} strokeLinecap="round" strokeLinejoin="round" />
              {/* Single near ear positioned mid-back of head */}
              {isCowMascot ? (
                <g>
                  <ellipse cx={-14} cy={5} rx={18} ry={10} fill="#FFFDF7" stroke={inkColor} strokeWidth={4.6} transform="rotate(24 -14 5)" />
                  <ellipse cx={-14} cy={5} rx={8.5} ry={4.2} fill="#FCA5A5" transform="rotate(24 -14 5)" opacity={0.72} />
                </g>
              ) : (
                <circle cx={-10} cy={5} r={8.5} fill={skinColor} stroke={inkColor} strokeWidth={4.5} />
              )}
            </g>
          )}
          {/* Clean back-of-head full hair coverage / cow spots when viewed from behind (no face!) */}
          {isBackView && (
            <g>
              {isCowMascot ? (
                <>
                  <ellipse cx={-12} cy={-8} rx={19} ry={15} fill="#1A1411" opacity={0.9} transform="rotate(-14 -12 -8)" />
                  <ellipse cx={22} cy={14} rx={11} ry={9} fill="#1A1411" opacity={0.85} />
                </>
              ) : (
                <>
                  {/* Clean solid full back-of-head hair dome down to nape (matches head contour seamlessly!) */}
                  <path
                    d={`M ${-headR - 2} 10 A ${headR + 3} ${headR - 2} 0 1 1 ${headR + 2} 10 Q ${headR * 0.55} 26 0 22 Q ${-headR * 0.55} 26 ${-headR - 2} 10 Z`}
                    fill={hairStyle !== "none" || hat === "toc_bui" ? hairColor : "#1F1B18"}
                    stroke={inkColor}
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                  />
                  {/* Soft crown sheen so hair reads dimensional, never flat mask */}
                  <path
                    d="M -26 -24 Q 0 -36 26 -24"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity={0.18}
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          )}
          {/* Subtle top highlight */}
          {!isBackView && (
            <ellipse cx={-16} cy={-22} rx={12} ry={6} fill="#FFFFFF" opacity={0.45} transform="rotate(-24 -16 -22)" />
          )}

          {/* Side ears (hidden in side view because side view draws single mid-head ear!) */}
          {!isCowMascot && !isSideView && (
            <>
              <circle cx={-headR - (jowls ? 6 : 2)} cy={4} r={8.5} fill={skinColor} stroke={inkColor} strokeWidth={4.5} />
              {!isThreeQuarter && (
                <circle cx={headR + (jowls ? 6 : 2)} cy={4} r={8.5} fill={skinColor} stroke={inkColor} strokeWidth={4.5} />
              )}
            </>
          )}

          {/* FACE FEATURES — hidden in back view; shifted + scaled cleanly in 3/4 & 90° side profile */}
          {!isBackView && (
            <g
              transform={
                isSideView
                  ? "translate(22, 0) scale(0.72, 1)"
                  : isThreeQuarter
                  ? "translate(13, 0) scale(0.9, 1)"
                  : undefined
              }
            >
          {/* Rosy cheeks */}
          {blush && (
            <>
              <ellipse cx={-23} cy={10} rx={8.5} ry={5} fill="#FCA5A5" opacity={mood === "angry" ? 0.85 : 0.55} />
              <ellipse cx={23} cy={10} rx={8.5} ry={5} fill="#FCA5A5" opacity={mood === "angry" ? 0.85 : 0.55} />
            </>
          )}

          {/* EYES */}
          <g>
            {isBlinking ? (
              <>
                <path d="M -22 -2 Q -14 3 -6 -2" fill="none" stroke={inkColor} strokeWidth={4.5} strokeLinecap="round" />
                <path d="M 6 -2 Q 14 3 22 -2" fill="none" stroke={inkColor} strokeWidth={4.5} strokeLinecap="round" />
              </>
            ) : mood === "happy" ? (
              <>
                <path d="M -22 0 Q -14 -10 -6 0" fill="none" stroke={inkColor} strokeWidth={5} strokeLinecap="round" />
                <path d="M 6 0 Q 14 -10 22 0" fill="none" stroke={inkColor} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : mood === "shocked" || mood === "sweat_panic" ? (
              <>
                <circle cx={-14} cy={-4} r={11.5} fill="#FFFFFF" stroke={inkColor} strokeWidth={4} />
                <circle cx={14} cy={-4} r={11.5} fill="#FFFFFF" stroke={inkColor} strokeWidth={4} />
                <circle cx={-13} cy={-4} r={3.6} fill={inkColor} />
                <circle cx={15} cy={-4} r={3.6} fill={inkColor} />
              </>
            ) : (
              <>
                {/* Expressive OverSimplified oval dot eyes */}
                <ellipse cx={-13} cy={-3} rx={5.6} ry={mood === "smug" ? 5.2 : 7.2} fill={inkColor} />
                <ellipse cx={15} cy={-3} rx={5.6} ry={mood === "smug" ? 5.2 : 7.2} fill={inkColor} />
                <circle cx={-11.2} cy={-5.8} r={2} fill="#FFFFFF" />
                <circle cx={16.8} cy={-5.8} r={2} fill="#FFFFFF" />
                {mood === "smug" && (
                  <>
                    <rect x={-21} y={-12} width={16} height={5.5} fill={skinColor} />
                    <rect x={7} y={-12} width={16} height={5.5} fill={skinColor} />
                    <line x1={-20} y1={-6.5} x2={-6} y2={-6.5} stroke={inkColor} strokeWidth={3.6} strokeLinecap="round" />
                    <line x1={8} y1={-6.5} x2={22} y2={-6.5} stroke={inkColor} strokeWidth={3.6} strokeLinecap="round" />
                  </>
                )}
              </>
            )}
          </g>

          {/* EYEBROWS */}
          <g fill="none" stroke={inkColor} strokeWidth={4.5} strokeLinecap="round">
            {mood === "angry" && (
              <>
                <line x1={-24} y1={-20} x2={-6} y2={-12} />
                <line x1={26} y1={-20} x2={8} y2={-12} />
              </>
            )}
            {(mood === "sad" || mood === "sweat_panic") && (
              <>
                <line x1={-23} y1={-13} x2={-7} y2={-20} />
                <line x1={25} y1={-13} x2={9} y2={-20} />
              </>
            )}
            {mood === "shocked" && (
              <>
                <path d="M -23 -23 Q -14 -30 -5 -23" />
                <path d="M 7 -23 Q 16 -30 25 -23" />
              </>
            )}
            {mood === "thinking" && (
              <>
                <line x1={-22} y1={-16} x2={-8} y2={-16} />
                <path d="M 8 -18 Q 16 -26 24 -17" />
              </>
            )}
            {mood === "smug" && (
              <>
                <line x1={-22} y1={-15} x2={-8} y2={-12} />
                <path d="M 8 -15 Q 16 -22 25 -15" />
              </>
            )}
          </g>

          {/* Round scholar spectacles */}
          {glasses && (
            <g fill="none" stroke={inkColor} strokeWidth={3.4}>
              <circle cx={-13} cy={-1} r={12.5} fill="rgba(255,255,255,0.16)" />
              <circle cx={15} cy={-1} r={12.5} fill="rgba(255,255,255,0.16)" />
              <line x1={-0.5} y1={-1} x2={2.5} y2={-1} />
            </g>
          )}

          {/* Mustache & Beard traits */}
          {mustache === "scholar" && (
            <path d="M -18 11 Q -8 6 0 11 Q 8 6 18 11" fill="none" stroke={hairColor} strokeWidth={4.5} strokeLinecap="round" />
          )}
          {mustache === "royal" && (
            <path d="M -24 12 C -14 2, 0 8, 0 11 C 0 8, 14 2, 24 12" fill="none" stroke={hairColor} strokeWidth={5.2} strokeLinecap="round" />
          )}
          {mustache === "villager" && (
            <path d="M -20 13 Q -10 7 0 12 Q 10 7 20 13 Q 10 15 0 12 Q -10 15 -20 13 Z" fill={hairColor} stroke={inkColor} strokeWidth={2.2} />
          )}
          {beard && (
            <path d="M -14 28 C -16 52, -4 62, 0 66 C 4 62, 16 52, 14 28 Q 0 34 -14 28 Z" fill={hairColor} stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
          )}

          {/* Iconic crisscross face scars & rough stubble (Chí Phèo!) */}
          {scars && (
            <g stroke="#7F1D1D" strokeWidth={2.8} strokeLinecap="round">
              <path d="M -30 -4 L -16 14 M -27 6 L -20 4 M -23 12 L -17 10" />
              <path d="M 18 -14 L 31 6 M 20 -4 L 28 -8 M 22 2 L 30 -1" />
              <path d="M -8 -24 L 6 -16 M -2 -23 L -1 -17" />
              <line x1={-32} y1={16} x2={-18} y2={20} strokeWidth={2.2} />
            </g>
          )}
          {stubble && (
            <g fill="#292524" opacity={0.62}>
              {[-18, -12, -5, 2, 9, 16, -10, -2, 6, 12].map((sx, idx) => (
                <circle key={idx} cx={sx} cy={idx < 6 ? 24 : 28} r={1.8} />
              ))}
            </g>
          )}

          {/* MOUTH (Rhubarb Viseme OR signature iconic teeth!) */}
          {teethStyle === "bared_white" ? (
            <g>
              <path d="M -20 12 Q 0 18 20 12 Q 16 25 0 25 Q -16 25 -20 12 Z" fill="#FFFFFF" stroke={inkColor} strokeWidth={3.8} strokeLinejoin="round" />
              <line x1={-10} y1={14} x2={-10} y2={24} stroke={inkColor} strokeWidth={2.2} />
              <line x1={0} y1={15} x2={0} y2={25} stroke={inkColor} strokeWidth={2.2} />
              <line x1={10} y1={14} x2={10} y2={24} stroke={inkColor} strokeWidth={2.2} />
            </g>
          ) : teethStyle === "buck" ? (
            <g>
              <path d="M -14 13 Q 0 22 14 13" fill="none" stroke={inkColor} strokeWidth={4} strokeLinecap="round" />
              <rect x={-7} y={14} width={6.5} height={11} rx={1.5} fill="#FFFFFF" stroke={inkColor} strokeWidth={2.2} />
              <rect x={0.5} y={14} width={6.5} height={11} rx={1.5} fill="#FFFFFF" stroke={inkColor} strokeWidth={2.2} />
            </g>
          ) : (
            <ToonMouth viseme={viseme} mood={mood} inkColor={inkColor} />
          )}
            </g>
          )}

          {/* Sweating drop comic signifier (placed cleanly outside glasses/face!) */}
          {(mood === "sweat_panic" || mood === "thinking") && (
            <path
              d="M 48 -26 Q 57 -10 48 -8 Q 39 -10 48 -26 Z"
              fill="#38BDF8"
              stroke={inkColor}
              strokeWidth={3}
              transform={`translate(0, ${(frame * 0.7) % 10})`}
            />
          )}

          {/* Anger vein comic pop */}
          {mood === "angry" && (
            <g transform="translate(30, -28) scale(0.9)">
              <path d="M -7 -2 Q -2 -2 -2 -7 M 7 -2 Q 2 -2 2 -7 M -7 7 Q -2 2 -2 2 M 7 7 Q 2 2 2 2" stroke="#DC2626" strokeWidth={4} strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* HATS & HAIR SILHOUETTES */}
          {hat === "khan_dong" && (
            <g transform="translate(0, -24)">
              <path d="M -50 12 C -54 -22, 54 -22, 50 12 C 32 4, -32 4, -50 12 Z" fill={hatColor} stroke={inkColor} strokeWidth={5.5} strokeLinejoin="round" />
              <path d="M -46 2 Q 0 -10 46 2" fill="none" stroke={hatAccent} strokeWidth={4.5} />
              <path d="M -42 -8 Q 0 -18 42 -8" fill="none" stroke={hatAccent} strokeWidth={3} opacity={0.75} />
              <circle cx={0} cy={-4} r={6} fill={hatAccent} stroke={inkColor} strokeWidth={2.5} />
            </g>
          )}

          {hat === "non_la" && (
            <g transform="translate(0, -22)">
              <path d="M -78 16 L 0 -46 L 78 16 Q 0 26 -78 16 Z" fill="#FDE68A" stroke={inkColor} strokeWidth={5.5} strokeLinejoin="round" />
              <path d="M -56 8 Q 0 16 56 8" fill="none" stroke="#B45309" strokeWidth={2.4} opacity={0.6} />
              <path d="M -34 -12 Q 0 -6 34 -12" fill="none" stroke="#B45309" strokeWidth={2.4} opacity={0.6} />
            </g>
          )}

          {hat === "mu_linh" && (
            <g transform="translate(0, -24)">
              <path d="M -54 14 Q 0 4 54 14 L 46 -12 C 38 -36, -38 -36, -46 -12 Z" fill="#78350F" stroke={inkColor} strokeWidth={5.5} strokeLinejoin="round" />
              <path d="M -60 15 Q 0 2 60 15" fill="none" stroke={hatAccent} strokeWidth={6} strokeLinecap="round" />
              <path d="M 0 -30 C -16 -54, 18 -60, 8 -32 Z" fill="#DC2626" stroke={inkColor} strokeWidth={3.5} strokeLinejoin="round" />
            </g>
          )}

          {hat === "vuong_mien" && (
            <g transform="translate(0, -28)">
              <path d="M -48 12 L -44 -20 C -20 -36, 20 -36, 44 -20 L 48 12 Q 0 0 -48 12 Z" fill={hatColor} stroke={inkColor} strokeWidth={5.2} strokeLinejoin="round" />
              <path d="M -62 -16 L 62 -16" stroke={inkColor} strokeWidth={9} strokeLinecap="round" />
              <path d="M -62 -16 L 62 -16" stroke={hatAccent} strokeWidth={4.5} strokeLinecap="round" />
              {/* Hanging bead tassels */}
              {[-52, 52].map((bx) => (
                <g key={bx}>
                  <line x1={bx} y1={-14} x2={bx} y2={6} stroke={inkColor} strokeWidth={2.5} />
                  <circle cx={bx} cy={8} r={4} fill="#FEF08A" stroke={inkColor} strokeWidth={2} />
                </g>
              ))}
              <circle cx={0} cy={-2} r={7} fill="#DC2626" stroke={inkColor} strokeWidth={2.6} />
            </g>
          )}

          {hat === "mu_tham_hiem" && (
            <g transform="translate(0, -24)">
              <ellipse cx={0} cy={12} rx={64} ry={12} fill="#D6C29F" stroke={inkColor} strokeWidth={5.2} />
              <path d="M -42 10 C -40 -26, 40 -26, 42 10 Z" fill="#E7D8B9" stroke={inkColor} strokeWidth={5.2} />
              <path d="M -42 2 Q 0 -6 42 2" fill="none" stroke={hatAccent} strokeWidth={7} />
            </g>
          )}

          {hat === "toc_bui" && (
            <g transform="translate(0, -26)">
              <circle cx={0} cy={-18} r={16} fill={hairColor} stroke={inkColor} strokeWidth={5} />
              <path d="M -46 18 C -48 -18, 48 -18, 46 18 Q 20 -2, 0 2 Q -20 -2, -46 18 Z" fill={hairColor} stroke={inkColor} strokeWidth={4.8} />
              <line x1={-22} y1={-18} x2={22} y2={-18} stroke={hatAccent} strokeWidth={4.5} strokeLinecap="round" />
            </g>
          )}

          {hat === "mu_luoi_trai" && (
            <g transform="translate(0, -30)">
              <path d="M -46 12 C -44 -24, 44 -24, 46 12 Z" fill={hatColor} stroke={inkColor} strokeWidth={5.2} />
              <path d="M 10 9 Q 44 7 58 15 Q 32 19 6 13 Z" fill={hatAccent} stroke={inkColor} strokeWidth={4.5} strokeLinejoin="round" />
            </g>
          )}

          {/* Grand Winged Mandarin / Thái Sư Hat (Trần Thủ Độ!) */}
          {hat === "mu_canh_chuon" && (
            <g transform="translate(0, -28)">
              {/* Long iconic side wings (cánh chuồn!) */}
              <path d="M -44 -2 L -94 -12 Q -104 0 -92 10 L -42 6 Z" fill={hatColor} stroke={inkColor} strokeWidth={5} strokeLinejoin="round" />
              <path d="M 44 -2 L 94 -12 Q 104 0 92 10 L 42 6 Z" fill={hatColor} stroke={inkColor} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -46 12 L -40 -26 C -20 -38, 20 -38, 40 -26 L 46 12 Q 0 0 -46 12 Z" fill={hatColor} stroke={inkColor} strokeWidth={5.4} strokeLinejoin="round" />
              <path d="M -40 -4 Q 0 -14 40 -4" fill="none" stroke={hatAccent} strokeWidth={5} />
              <circle cx={0} cy={-16} r={7.5} fill={hatAccent} stroke={inkColor} strokeWidth={3} />
            </g>
          )}

          {/* Pointed Fur-Trimmed Mongol Warrior Helmet (Quân Nguyên!) */}
          {hat === "mu_mong_co" && (
            <g transform="translate(0, -32)">
              {/* Fur brim */}
              <ellipse cx={0} cy={12} rx={54} ry={13} fill="#78716C" stroke={inkColor} strokeWidth={5} />
              {/* Pointed steel cone */}
              <path d="M -42 8 Q -28 -36 0 -54 Q 28 -36 42 8 Z" fill="#334155" stroke={inkColor} strokeWidth={5.2} strokeLinejoin="round" />
              <line x1={0} y1={-54} x2={0} y2={4} stroke="#94A3B8" strokeWidth={3.2} />
              {/* Red plume tuft */}
              <path d="M 0 -52 C -14 -72, 14 -78, 4 -52 Z" fill="#DC2626" stroke={inkColor} strokeWidth={3.4} strokeLinejoin="round" />
              {/* Side lamellar neck flaps */}
              <path d="M -46 12 L -52 34 L -36 30 L -32 12 Z" fill="#475569" stroke={inkColor} strokeWidth={4} />
              <path d="M 46 12 L 52 34 L 36 30 L 32 12 Z" fill="#475569" stroke={inkColor} strokeWidth={4} />
            </g>
          )}
        </g>

        {/* FRONT ARM (Seamless shoulder blend — no sausage plug on chest!) */}
        <g>
          <path d={limbPath(rShoulder, rArmIK.mid, rArmIK.end)} fill="none" stroke={inkColor} strokeWidth={17.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(rShoulder, rArmIK.mid, rArmIK.end)} fill="none" stroke={bodyColor} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
          {/* Seamless shoulder cap hiding the inner outline stub */}
          <circle cx={rShoulder.x} cy={rShoulder.y} r={9.2} fill={bodyColor} />
          {/* Held prop sits naturally right behind/inside the hand palm */}
          <CartoonProp prop={prop} hand={activePropHand} inkColor={inkColor} frame={frame} flagText={flagText} facing={facing} />
          <circle cx={rArmIK.end.x} cy={rArmIK.end.y} r={9} fill={skinColor} stroke={inkColor} strokeWidth={3.8} />
        </g>
      </g>

      {/* Optional name pill under feet */}
      {showLabel && label && (
        <g transform={`translate(0, 38) scale(${facing}, 1)`}>
          <rect x={-94} y={-15} width={188} height={30} rx={15} fill="#1A1411" opacity={0.86} />
          <text
            x={0}
            y={5}
            textAnchor="middle"
            fill="#FEF3C7"
            fontFamily="Be Vietnam Pro, sans-serif"
            fontSize={13.5}
            fontWeight={800}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};
