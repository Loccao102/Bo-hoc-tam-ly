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
  | "bow"
  | "siuuu"
  | "bicycle_kick"
  | "freekick_stance"
  | "trophy_lift"
  | "coach_tactic"
  | "knee_slide"
  | "dribble_sprint"
  | "shoot_strike"
  | "slide_tackle"
  | "keeper_dive"
  | "clutch_knee_down"
  | "crutches_walk"
  | "lie_bed";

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
  | "mu_mong_co"
  | "gaming_headset";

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
  | "imperial_seal"
  | "football"
  | "tactics_board"
  | "golden_ball"
  | "ucl_trophy"
  | "whistle"
  | "compass"
  | "magnifying_glass"
  | "crutch"
  | "rag_ball"
  | "world_cup_trophy"
  | "clipboard";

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
  beardStyle?: "none" | "long" | "trimmed" | "goatee";
  scarfColor?: string;
  blush?: boolean;
  /** Distinct traditional or sports collar / sash / kit style */
  outfitStyle?:
    | "ao_giao_linh"
    | "ao_ba_ba"
    | "explorer_vest"
    | "royal_robe"
    | "soldier_armor"
    | "tunic"
    | "football_jersey"
    | "coach_suit"
    | "esports_jersey";
  /** Text rendered on held flag prop */
  flagText?: string;
  /** Unmistakable character identity & silhouette traits (Art Director pass) */
  isCowMascot?: boolean;
  scars?: boolean;
  stubble?: boolean;
  teethStyle?: "normal" | "bared_white" | "buck";
  chestTattoo?: boolean;
  jowls?: boolean;
  hairStyle?:
    | "none"
    | "spiky_wild"
    | "frizzy_bun"
    | "cr7_spiky_2008"
    | "cr7_undercut_2014"
    | "cr7_noodle_2017"
    | "bald_shiny"
    | "messi_short"
    | "faker_bowl"
    | "r9_cascao_2002"
    | "r9_buzz"
    | "zidane_monk_bald";
  shoulderTowel?: boolean;
  /** Medical knee bandage wrap for injury/rehab stages */
  kneeBandage?: "none" | "right" | "left" | "both";
  /** Barefoot skin toes instead of cleats/shoes (childhood street football!) */
  barefoot?: boolean;
  /** Sports kit / jersey personalization */
  jerseyNumber?: string;
  jerseyName?: string;
  jerseyStripes?: "none" | "vertical" | "collar_gold" | "vn_star" | "t1_chevron" | "mu_collar";
  shortsColor?: string;
  crestColor?: string;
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
    const txt = flagText || "BÒ HỌC";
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

  if (prop === "football") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 12})`}>
        <circle cx={0} cy={0} r={19} fill="#FFFFFF" stroke={inkColor} strokeWidth={4.4} />
        {/* Classic central black pentagon + radiating seams */}
        <polygon points="0,-7 7,-2 4,6 -4,6 -7,-2" fill="#18181B" stroke={inkColor} strokeWidth={1.6} strokeLinejoin="round" />
        <line x1={0} y1={-7} x2={0} y2={-18} stroke={inkColor} strokeWidth={2.2} />
        <line x1={7} y1={-2} x2={17} y2={-6} stroke={inkColor} strokeWidth={2.2} />
        <line x1={4} y1={6} x2={12} y2={15} stroke={inkColor} strokeWidth={2.2} />
        <line x1={-4} y1={6} x2={-12} y2={15} stroke={inkColor} strokeWidth={2.2} />
        <line x1={-7} y1={-2} x2={-17} y2={-6} stroke={inkColor} strokeWidth={2.2} />
        {/* Edge black panel hints */}
        <path d="M -5 -18 L 0 -14 L 5 -18 Z" fill="#18181B" />
        <path d="M 15 -10 L 13 -4 L 18 -3 Z" fill="#18181B" />
        <path d="M -15 -10 L -13 -4 L -18 -3 Z" fill="#18181B" />
        {/* Crisp gloss arc */}
        <path d="M -10 -11 Q -4 -15 3 -13" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
      </g>
    );
  }

  if (prop === "ucl_trophy") {
    const glint = 0.72 + Math.sin(frame * 0.25) * 0.28;
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 36})`}>
        {/* Oversized iconic "Big Ears" (Tai Voi) handles */}
        <path d="M -16 -22 C -46 -30, -48 8, -22 14 C -36 4, -34 -16, -15 -14 Z" fill="#E2E8F0" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 16 -22 C 46 -30, 48 8, 22 14 C 36 4, 34 -16, 15 -14 Z" fill="#E2E8F0" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        {/* Main silver chalice body */}
        <path d="M -20 -34 L 20 -34 C 22 -4, 14 14, 7 22 L -7 22 C -14 14, -22 -4, -20 -34 Z" fill="#F1F5F9" stroke={inkColor} strokeWidth={4.2} strokeLinejoin="round" />
        {/* Metallic shading band */}
        <path d="M 4 -32 L 16 -32 C 17 -6, 11 10, 5 18 L 2 18 C 6 8, 7 -8, 4 -32 Z" fill="#94A3B8" opacity={0.62} />
        <line x1={-10} y1={-28} x2={-7} y2={12} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
        {/* Rim & stepped pedestal */}
        <ellipse cx={0} cy={-34} rx={21} ry={5.5} fill="#CBD5E1" stroke={inkColor} strokeWidth={3.6} />
        <rect x={-10} y={21} width={20} height={8} rx={2} fill="#CBD5E1" stroke={inkColor} strokeWidth={3.4} />
        <path d="M -18 29 L 18 29 L 22 40 L -22 40 Z" fill="#1E293B" stroke={inkColor} strokeWidth={3.8} strokeLinejoin="round" />
        <rect x={-12} y={32} width={24} height={4} rx={1} fill="#FBBF24" />
        {/* Championship sparkles */}
        <path d="M -28 -42 L -25 -34 L -17 -31 L -25 -28 L -28 -20 L -31 -28 L -39 -31 L -31 -34 Z" fill="#FEF08A" opacity={glint} />
        <path d="M 28 -44 L 30 -39 L 35 -37 L 30 -35 L 28 -30 L 26 -35 L 21 -37 L 26 -39 Z" fill="#FFFFFF" opacity={glint} />
      </g>
    );
  }

  if (prop === "golden_ball") {
    const glint = 0.7 + Math.cos(frame * 0.24) * 0.3;
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 26})`}>
        {/* Faceted pyrite pedestal */}
        <path d="M -18 24 L -12 8 L 12 8 L 18 24 Z" fill="#92400E" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -12 8 L 0 24 L 12 8 Z" fill="#B45309" />
        <rect x={-9} y={14} width={18} height={6} rx={1.5} fill="#FDE047" stroke={inkColor} strokeWidth={2} />
        {/* Lustrous golden football sphere */}
        <circle cx={0} cy={-8} r={20} fill="#F59E0B" stroke={inkColor} strokeWidth={4.4} />
        <circle cx={-4} cy={-12} r={14} fill="#FBBF24" opacity={0.78} />
        <path d="M -14 -8 Q 0 -16 14 -8 M -12 2 Q 0 -4 12 2 M 0 -27 Q -7 -8 0 11 M 0 -27 Q 7 -8 0 11" fill="none" stroke="#92400E" strokeWidth={2} opacity={0.65} />
        <ellipse cx={-7} cy={-16} rx={6} ry={3.5} fill="#FEF9C3" transform="rotate(-28 -7 -16)" />
        {/* Golden star sparkle */}
        <path d="M 20 -26 L 22 -20 L 28 -18 L 22 -16 L 20 -10 L 18 -16 L 12 -18 L 18 -20 Z" fill="#FEF08A" opacity={glint} />
      </g>
    );
  }

  if (prop === "tactics_board") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 12}) rotate(-10)`}>
        <rect x={-21} y={-27} width={42} height={54} rx={5} fill="#065F46" stroke={inkColor} strokeWidth={4.2} />
        {/* Clipboard metal clip */}
        <rect x={-10} y={-31} width={20} height={8} rx={2.5} fill="#CBD5E1" stroke={inkColor} strokeWidth={3} />
        {/* White pitch outline */}
        <rect x={-16} y={-20} width={32} height={42} fill="none" stroke="#ECFDF5" strokeWidth={1.8} opacity={0.9} />
        <line x1={-16} y1={1} x2={16} y2={1} stroke="#ECFDF5" strokeWidth={1.6} opacity={0.85} />
        <circle cx={0} cy={1} r={5.5} fill="none" stroke="#ECFDF5" strokeWidth={1.5} opacity={0.85} />
        {/* Tactical markers & red arrow */}
        <circle cx={-8} cy={12} r={3} fill="#38BDF8" />
        <circle cx={8} cy={12} r={3} fill="#38BDF8" />
        <path d="M -8 10 Q -2 -2 6 -11" fill="none" stroke="#FACC15" strokeWidth={2.5} strokeDasharray="3 2" />
        <polygon points="8,-14 2,-10 7,-7" fill="#FACC15" />
        <text x={-9} y={-8} fill="#F87171" fontSize={9} fontWeight={900}>X</text>
      </g>
    );
  }

  if (prop === "whistle") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 6}) rotate(-18)`}>
        <path d="M -18 -4 L 4 -4 C 14 -4, 18 4, 14 12 C 10 19, -2 19, -6 10 L -18 4 Z" fill="#E2E8F0" stroke={inkColor} strokeWidth={3.8} strokeLinejoin="round" />
        <circle cx={5} cy={6} r={4.5} fill="#475569" stroke={inkColor} strokeWidth={2.2} />
        <circle cx={-20} cy={0} r={5} fill="none" stroke="#FACC15" strokeWidth={3} />
      </g>
    );
  }

  if (prop === "compass") {
    const needleRot = Math.sin(frame * 0.14) * 18 - 25;
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 12})`}>
        <circle cx={0} cy={-24} r={5.5} fill="none" stroke="#D97706" strokeWidth={3.5} />
        <circle cx={0} cy={0} r={20} fill="#D97706" stroke={inkColor} strokeWidth={4.2} />
        <circle cx={0} cy={0} r={14.5} fill="#FFFBEB" stroke={inkColor} strokeWidth={2.5} />
        <g transform={`rotate(${needleRot})`}>
          <polygon points="0,-11 4,0 -4,0" fill="#DC2626" />
          <polygon points="0,11 4,0 -4,0" fill="#1E3A8A" />
          <circle cx={0} cy={0} r={2.8} fill="#1A1411" />
        </g>
      </g>
    );
  }

  if (prop === "magnifying_glass") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 12}) rotate(-24)`}>
        <rect x={-4.5} y={14} width={9} height={24} rx={4} fill="#78350F" stroke={inkColor} strokeWidth={3.8} />
        <circle cx={0} cy={-4} r={19} fill="rgba(125, 211, 252, 0.48)" stroke="#D97706" strokeWidth={6} />
        <circle cx={0} cy={-4} r={21} fill="none" stroke={inkColor} strokeWidth={3.8} />
        <path d="M -10 -12 Q -3 -18 6 -14" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.9} />
      </g>
    );
  }

  if (prop === "crutch") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y})`}>
        {/* Underarm crutch shaft to floor */}
        <line x1={-6} y1={-34} x2={4} y2={92} stroke={inkColor} strokeWidth={10} strokeLinecap="round" />
        <line x1={-6} y1={-34} x2={4} y2={92} stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
        {/* Underarm pad & handgrip */}
        <rect x={-22} y={-40} width={32} height={11} rx={5.5} fill="#475569" stroke={inkColor} strokeWidth={3.2} />
        <line x1={-10} y1={4} x2={8} y2={4} stroke="#1E293B" strokeWidth={7} strokeLinecap="round" />
        {/* Rubber floor tip */}
        <rect x={-1} y={87} width={11} height={10} rx={3} fill="#18181B" stroke={inkColor} strokeWidth={2.5} />
      </g>
    );
  }

  if (prop === "rag_ball") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y + 4})`}>
        <circle cx={0} cy={0} r={16} fill="#D6C5A3" stroke={inkColor} strokeWidth={3.8} />
        <path d="M -11 -7 Q 0 -1 11 -9 M -12 4 Q 0 11 12 3 M -4 -14 Q 2 0 -5 14" fill="none" stroke="#78350F" strokeWidth={2.6} />
        <path d="M 4 -12 L 10 -4 L 4 2" fill="none" stroke="#B91C1C" strokeWidth={2.2} strokeDasharray="3 2" />
      </g>
    );
  }

  if (prop === "world_cup_trophy") {
    const glint = 0.72 + Math.sin(frame * 0.25) * 0.28;
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 34})`}>
        {/* Green malachite base rings */}
        <path d="M -15 32 L -12 20 L 12 20 L 15 32 Z" fill="#F59E0B" stroke={inkColor} strokeWidth={3.8} strokeLinejoin="round" />
        <rect x={-13} y={24} width={26} height={4} fill="#15803D" />
        <rect x={-12} y={17} width={24} height={4} fill="#15803D" />
        {/* Sculpted golden figures & globe */}
        <path d="M -10 17 C -14 2, -16 -6, -12 -16 C -10 -24, 10 -24, 12 -16 C 16 -6, 14 2, 10 17 Z" fill="#FBBF24" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={-16} r={12.5} fill="#FDE047" stroke={inkColor} strokeWidth={3.6} />
        <path d="M -8 -18 Q 0 -12 8 -19 M -5 -9 Q 0 -15 6 -8" fill="none" stroke="#B45309" strokeWidth={2} />
        <path d="M 18 -24 L 20 -18 L 26 -16 L 20 -14 L 18 -8 L 16 -14 L 10 -16 L 16 -18 Z" fill="#FEF08A" opacity={glint} />
      </g>
    );
  }

  if (prop === "clipboard") {
    return (
      <g transform={`translate(${hand.x}, ${hand.y - 14}) rotate(-8)`}>
        <rect x={-20} y={-26} width={40} height={52} rx={4} fill="#78350F" stroke={inkColor} strokeWidth={4} />
        <rect x={-15} y={-20} width={30} height={41} rx={2} fill="#FFFDF7" stroke={inkColor} strokeWidth={2} />
        <rect x={-8} y={-30} width={16} height={8} rx={2} fill="#94A3B8" stroke={inkColor} strokeWidth={2.6} />
        <line x1={-10} y1={-10} x2={10} y2={-10} stroke="#0284C7" strokeWidth={2.6} />
        <line x1={-10} y1={-2} x2={10} y2={-2} stroke="#94A3B8" strokeWidth={2.4} />
        <line x1={-10} y1={6} x2={6} y2={6} stroke="#94A3B8" strokeWidth={2.4} />
        <path d="M -10 14 L -6 17 L 0 11" fill="none" stroke="#DC2626" strokeWidth={2.5} strokeLinecap="round" />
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
  const uid = React.useId().replace(/:/g, "");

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
    beardStyle,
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
    kneeBandage = "none",
    barefoot = false,
    jerseyNumber,
    jerseyName,
    jerseyStripes = "none",
    shortsColor,
    crestColor,
  } = config;
  const resolvedBeardStyle = beardStyle ?? (beard ? "long" : "none");
  const textUnflip = facing === -1 ? "scale(-1, 1)" : undefined;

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
  } else if (action === "siuuu") {
    // Two-phase Ronaldo SIUUU: airborne launch (0..13) -> iconic wide power landing (14+)
    if (frame < 14) {
      const arc = Math.sin((frame / 14) * Math.PI);
      jumpLift = 12 + arc * 54 * intensity;
      bodyY -= jumpLift;
      bodyTilt = 6;
      leftFoot = { x: -hipW - 6, y: -jumpLift * 0.65 };
      rightFoot = { x: hipW + 10, y: -jumpLift * 0.8 };
      leftHand = { x: -16, y: -112 - jumpLift * 0.55 };
      rightHand = { x: 20, y: -116 - jumpLift * 0.55 };
      squashY = 1.1;
      squashX = 0.91;
    } else {
      const landPop = spring({ frame: frame - 14, fps, config: { damping: 10, stiffness: 165 } });
      bodyY += interpolate(landPop, [0, 1], [10, 4]);
      bodyTilt = -5;
      dynHeadTilt += -9;
      squashX = interpolate(landPop, [0, 1], [1.14, 1.07]);
      squashY = interpolate(landPop, [0, 1], [0.89, 0.95]);
      leftFoot = { x: -hipW - 32, y: 0 };
      rightFoot = { x: hipW + 32, y: 0 };
      leftHand = { x: -shoulderW - 56, y: -36 };
      rightHand = { x: shoulderW + 56, y: -36 };
    }
  } else if (action === "bicycle_kick") {
    jumpLift = 64 * intensity;
    bodyY -= jumpLift;
    bodyTilt = -104;
    dynHeadTilt += 14;
    leftFoot = { x: -18, y: -42 };
    rightFoot = { x: 48, y: -114 };
    leftHand = { x: -shoulderW - 30, y: -78 };
    rightHand = { x: shoulderW + 24, y: -92 };
    squashY = 1.07;
    squashX = 0.94;
  } else if (action === "freekick_stance") {
    leftFoot = { x: -hipW - 24, y: 0 };
    rightFoot = { x: hipW + 24, y: 0 };
    bodyTilt = 3;
    dynHeadTilt += 3;
    leftHand = { x: -shoulderW - 22, y: -38 + breath * 2 };
    rightHand = { x: shoulderW + 22, y: -38 + breath * 2 };
  } else if (action === "trophy_lift") {
    bodyY -= 4;
    dynHeadTilt += -6;
    squashY = 1.05;
    squashX = 0.96;
    const sway = Math.sin(frame * 0.16) * 4;
    leftHand = { x: -34, y: -206 + sway };
    rightHand = { x: 34, y: -206 + sway };
  } else if (action === "coach_tactic") {
    const g = Math.sin(frame * 0.24 + seed);
    bodyTilt = 5;
    dynHeadTilt += g * 4;
    leftHand = { x: -shoulderW - 16, y: -76 };
    rightHand = { x: shoulderW + 42 + g * 8, y: -112 + Math.cos(frame * 0.26) * 10 };
  } else if (action === "knee_slide") {
    bodyY += 26;
    bodyTilt = -12;
    dynHeadTilt += -8;
    leftFoot = { x: -58, y: -2 };
    rightFoot = { x: -26, y: 0 };
    leftHand = { x: -shoulderW - 42, y: -96 };
    rightHand = { x: shoulderW + 42, y: -102 };
  } else if (action === "dribble_sprint") {
    const sp = frame * 0.42 + seed;
    const stride = Math.sin(sp);
    bodyTilt = 16;
    bodyY += Math.abs(stride) * -7;
    leftFoot = { x: -stride * 34, y: Math.min(0, stride * 12) };
    rightFoot = { x: stride * 36 + 10, y: Math.min(0, -stride * 16) };
    leftHand = { x: -shoulderW - 14 + stride * 24, y: -74 - stride * 8 };
    rightHand = { x: shoulderW + 22 - stride * 24, y: -66 + stride * 8 };
  } else if (action === "shoot_strike") {
    const kickP = Math.sin(Math.min(Math.PI, (frame % 48) * 0.14));
    bodyTilt = -12 + kickP * 18;
    dynHeadTilt += 6;
    leftFoot = { x: -hipW - 10, y: 0 };
    rightFoot = { x: 24 + kickP * 38, y: -8 - kickP * 36 };
    leftHand = { x: -shoulderW - 38, y: -88 };
    rightHand = { x: shoulderW + 30, y: -64 };
  } else if (action === "slide_tackle") {
    bodyY += 46;
    bodyTilt = -66;
    dynHeadTilt += 32;
    leftFoot = { x: 16, y: -12 };
    rightFoot = { x: 74, y: -14 };
    leftHand = { x: -shoulderW - 22, y: -18 };
    rightHand = { x: shoulderW + 24, y: -48 };
  } else if (action === "keeper_dive") {
    jumpLift = 28;
    bodyY -= jumpLift;
    bodyTilt = 78;
    dynHeadTilt += -18;
    leftFoot = { x: -24, y: 4 };
    rightFoot = { x: 14, y: -10 };
    leftHand = { x: -16, y: -168 };
    rightHand = { x: 26, y: -176 };
    squashY = 1.08;
    squashX = 0.93;
  } else if (action === "clutch_knee_down") {
    bodyY += 40;
    bodyTilt = 28;
    dynHeadTilt += 18;
    leftFoot = { x: -42, y: -6 };
    rightFoot = { x: 22, y: -8 };
    leftHand = { x: 14, y: -22 };
    rightHand = { x: 26, y: -18 };
  } else if (action === "crutches_walk") {
    const cw = Math.sin(frame * 0.14 + seed);
    bodyTilt = 6;
    bodyY += Math.abs(cw) * -4;
    leftFoot = { x: -hipW - 4, y: 0 };
    rightFoot = { x: hipW + 10 + cw * 10, y: -12 };
    leftHand = { x: -shoulderW - 18, y: -60 };
    rightHand = { x: shoulderW + 22, y: -56 };
  } else if (action === "lie_bed") {
    bodyY += 26;
    bodyTilt = -84;
    dynHeadTilt += 14;
    leftFoot = { x: -14, y: -2 };
    rightFoot = { x: 12, y: -4 };
    leftHand = { x: -shoulderW - 6, y: -42 };
    rightHand = { x: shoulderW + 6, y: -46 };
  }

  // Resolve 360-degree character view angle cleanly before torso geometry
  const isMoving = action === "walk" || action === "run" || action === "dribble_sprint" || action === "crutches_walk";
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
  const lLegIK = solveTwoBoneIK(lHip, leftFoot, legLen, legLen, isMoving ? -1 : 1);
  const rLegIK = solveTwoBoneIK(rHip, rightFoot, legLen, legLen, isMoving ? -1 : 1);

  // Automatic deterministic eye blink (natural ~3.2s rhythm)
  const blinkCycle = (frame + Math.floor(seed * 37)) % 96;
  const isBlinking =
    blinkCycle >= 91 && blinkCycle <= 94 && mood !== "shocked" && mood !== "sweat_panic";

  const activePropHand =
    action === "trophy_lift" && (prop === "ucl_trophy" || prop === "golden_ball" || prop === "world_cup_trophy")
      ? { x: 0, y: -214 }
      : (action === "coach_tactic" && (prop === "tactics_board" || prop === "clipboard"))
      ? lArmIK.end
      : propHand === "left"
      ? lArmIK.end
      : rArmIK.end;
  const scarfWave = Math.sin(frame * 0.16 + seed) * 10;
  const shadowScale = Math.max(0.48, 1 - jumpLift / 110);
  const torsoD = beanTorsoPath(shoulderY, hipY, torsoHalfW, bellyBulge);
  const siuuuLanded = action === "siuuu" && frame >= 14;
  const isJersey = outfitStyle === "football_jersey";
  const jerseyInk =
    bodyColor.toUpperCase() === "#FFFFFF" || bodyColor.toUpperCase() === "#F8FAFC"
      ? "#0F172A"
      : "#FFFFFF";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale * heightScale})`}>
      <defs>
        <clipPath id={`torso-clip-${uid}`}>
          <path d={torsoD} />
        </clipPath>
      </defs>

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

      {/* SIUUU Power Landing Shockwave & Energy Spikes */}
      {siuuuLanded && (
        <g>
          <ellipse cx={0} cy={6} rx={96} ry={18} fill="none" stroke="#FDE047" strokeWidth={5} opacity={0.85} />
          <ellipse cx={0} cy={6} rx={124} ry={24} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeDasharray="16 10" opacity={0.72} />
          {[-95, -62, 62, 95].map((sx, si) => (
            <path
              key={si}
              d={`M ${sx * 0.72} 2 L ${sx} -18 L ${sx * 0.84} 4 Z`}
              fill="#FDE047"
              stroke={inkColor}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}

      {/* Knee Slide Turf Spray Puffs */}
      {action === "knee_slide" && (
        <g opacity={0.88}>
          <path d="M -24 2 Q -56 -14 -82 -4 Q -62 6 -28 8 Z" fill="#A3E635" stroke={inkColor} strokeWidth={2.5} />
          <circle cx={-74} cy={-12} r={5} fill="#ECFCCB" />
          <circle cx={-90} cy={-4} r={3.5} fill="#84CC16" />
        </g>
      )}

      {/* Bicycle Kick Swoop Arc & Airborne Ball */}
      {action === "bicycle_kick" && (
        <g>
          <path d="M -52 -164 A 92 92 0 0 1 78 -174" fill="none" stroke="#38BDF8" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
          <path d="M -38 -154 A 78 78 0 0 1 66 -166" fill="none" stroke="#FDE047" strokeWidth={4} strokeLinecap="round" strokeDasharray="12 8" />
          {prop === "none" && (
            <g transform="translate(88, -172)">
              <circle cx={0} cy={0} r={17} fill="#FFFFFF" stroke={inkColor} strokeWidth={4} />
              <polygon points="0,-6 6,-2 3,5 -3,5 -6,-2" fill="#18181B" />
            </g>
          )}
        </g>
      )}

      {/* Main Character Root with Squash/Stretch + Tilt */}
      <g
        transform={`translate(0, 0) rotate(${bodyTilt}, 0, ${hipY}) scale(${squashX}, ${squashY})`}
      >
        {/* BACK LEG (Two-Pass Seamless!) */}
        <g>
          <path d={limbPath(lHip, lLegIK.mid, lLegIK.end)} fill="none" stroke={inkColor} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(lHip, lLegIK.mid, lLegIK.end)} fill="none" stroke={isJersey ? skinColor : limbColor} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
          {isJersey && (
            <path
              d={`M ${((lLegIK.mid.x + lLegIK.end.x) * 0.5).toFixed(1)} ${((lLegIK.mid.y + lLegIK.end.y) * 0.5).toFixed(1)} L ${lLegIK.end.x.toFixed(1)} ${lLegIK.end.y.toFixed(1)}`}
              fill="none"
              stroke={bodyColor === "#FFFFFF" || bodyColor === "#F8FAFC" ? accentColor : bodyColor}
              strokeWidth={11.2}
              strokeLinecap="round"
            />
          )}
          {(kneeBandage === "left" || kneeBandage === "both") && (
            <g transform={`translate(${lLegIK.mid.x}, ${lLegIK.mid.y})`}>
              <rect x={-11} y={-9} width={22} height={18} rx={5} fill="#F8FAFC" stroke={inkColor} strokeWidth={3} />
              <line x1={-8} y1={-2} x2={8} y2={2} stroke="#CBD5E1" strokeWidth={2} />
              <path d="M -3 0 L 3 0 M 0 -3 L 0 3" stroke="#EF4444" strokeWidth={2.2} strokeLinecap="round" />
            </g>
          )}
          {barefoot ? (
            <g>
              <ellipse cx={lLegIK.end.x + 6} cy={lLegIK.end.y + 1} rx={12} ry={6} fill={skinColor} stroke={inkColor} strokeWidth={3.6} />
              <line x1={lLegIK.end.x + 11} y1={lLegIK.end.y - 2} x2={lLegIK.end.x + 14} y2={lLegIK.end.y + 2} stroke={inkColor} strokeWidth={2} />
            </g>
          ) : (
            <>
              <ellipse cx={lLegIK.end.x + 6} cy={lLegIK.end.y + 1} rx={13} ry={7.5} fill={shoeColor} stroke={inkColor} strokeWidth={4.2} />
              {isJersey && (
                <line x1={lLegIK.end.x - 1} y1={lLegIK.end.y + 8} x2={lLegIK.end.x + 12} y2={lLegIK.end.y + 8} stroke="#FFFFFF" strokeWidth={2.6} strokeDasharray="3 3" />
              )}
            </>
          )}
        </g>

        {/* FRONT LEG (Two-Pass Seamless!) */}
        <g>
          <path d={limbPath(rHip, rLegIK.mid, rLegIK.end)} fill="none" stroke={inkColor} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={limbPath(rHip, rLegIK.mid, rLegIK.end)} fill="none" stroke={isJersey ? skinColor : limbColor} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
          {isJersey && (
            <path
              d={`M ${((rLegIK.mid.x + rLegIK.end.x) * 0.5).toFixed(1)} ${((rLegIK.mid.y + rLegIK.end.y) * 0.5).toFixed(1)} L ${rLegIK.end.x.toFixed(1)} ${rLegIK.end.y.toFixed(1)}`}
              fill="none"
              stroke={bodyColor === "#FFFFFF" || bodyColor === "#F8FAFC" ? accentColor : bodyColor}
              strokeWidth={11.2}
              strokeLinecap="round"
            />
          )}
          {(kneeBandage === "right" || kneeBandage === "both") && (
            <g transform={`translate(${rLegIK.mid.x}, ${rLegIK.mid.y})`}>
              <rect x={-11} y={-9} width={22} height={18} rx={5} fill="#F8FAFC" stroke={inkColor} strokeWidth={3} />
              <line x1={-8} y1={-2} x2={8} y2={2} stroke="#CBD5E1" strokeWidth={2} />
              <path d="M -3 0 L 3 0 M 0 -3 L 0 3" stroke="#EF4444" strokeWidth={2.2} strokeLinecap="round" />
            </g>
          )}
          {barefoot ? (
            <g>
              <ellipse cx={rLegIK.end.x + 7} cy={rLegIK.end.y + 1} rx={12.5} ry={6} fill={skinColor} stroke={inkColor} strokeWidth={3.6} />
              <line x1={rLegIK.end.x + 12} y1={rLegIK.end.y - 2} x2={rLegIK.end.x + 15} y2={rLegIK.end.y + 2} stroke={inkColor} strokeWidth={2} />
            </g>
          ) : (
            <>
              <ellipse cx={rLegIK.end.x + 7} cy={rLegIK.end.y + 1} rx={13.5} ry={7.5} fill={shoeColor} stroke={inkColor} strokeWidth={4.2} />
              {isJersey && (
                <line x1={rLegIK.end.x} y1={rLegIK.end.y + 8} x2={rLegIK.end.x + 13} y2={rLegIK.end.y + 8} stroke="#FFFFFF" strokeWidth={2.6} strokeDasharray="3 3" />
              )}
            </>
          )}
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

          {/* PRO FOOTBALL JERSEY (Clippable Stripes, Shorts Hem, Front Crest/#, AND Back Name/Number!) */}
          {outfitStyle === "football_jersey" && (
            <>
              <g clipPath={`url(#torso-clip-${uid})`}>
                {/* Vertical stripes (Argentina / Juve / Milan style) */}
                {jerseyStripes === "vertical" && (
                  <>
                    <rect x={-34} y={shoulderY - 10} width={15} height={hipY - shoulderY + 30} fill={accentColor} />
                    <rect x={-7.5} y={shoulderY - 10} width={15} height={hipY - shoulderY + 30} fill={accentColor} />
                    <rect x={19} y={shoulderY - 10} width={15} height={hipY - shoulderY + 30} fill={accentColor} />
                  </>
                )}
                {/* Shoulder trim stripes (Real Madrid / Portugal) */}
                {(jerseyStripes === "collar_gold" || jerseyStripes === "mu_collar") && (
                  <>
                    <line x1={-torsoHalfW} y1={shoulderY + 3} x2={-14} y2={shoulderY - 2} stroke={accentColor} strokeWidth={5.5} />
                    <line x1={torsoHalfW} y1={shoulderY + 3} x2={14} y2={shoulderY - 2} stroke={accentColor} strokeWidth={5.5} />
                  </>
                )}
                {/* Athletic shorts lower band */}
                <rect
                  x={-torsoHalfW - 24}
                  y={hipY - 12}
                  width={(torsoHalfW + 24) * 2}
                  height={34}
                  fill={shortsColor || limbColor}
                />
                <line
                  x1={-torsoHalfW - 20}
                  y1={hipY - 12}
                  x2={torsoHalfW + 20}
                  y2={hipY - 12}
                  stroke={inkColor}
                  strokeWidth={4.2}
                />
              </g>
              {/* Re-stroke clean torso outline over clipped fills */}
              <path d={torsoD} fill="none" stroke={inkColor} strokeWidth={6} strokeLinejoin="round" />

              {/* Front / 3/4 view jersey collar, crest & chest number */}
              {!isBackView && (
                <g>
                  <path
                    d={`M -16 ${shoulderY - 3} L 0 ${shoulderY + 13} L 16 ${shoulderY - 3}`}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M -16 ${shoulderY - 3} L 0 ${shoulderY + 13} L 16 ${shoulderY - 3}`}
                    fill="none"
                    stroke={inkColor}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                  {jerseyStripes === "vn_star" ? (
                    <polygon
                      points={`0,${shoulderY + 17} 4.5,${shoulderY + 29} 17,${shoulderY + 29} 7,${shoulderY + 37} 10.8,${shoulderY + 49} 0,${shoulderY + 41.5} -10.8,${shoulderY + 49} -7,${shoulderY + 37} -17,${shoulderY + 29} -4.5,${shoulderY + 29}`}
                      fill="#FACC15"
                      stroke={inkColor}
                      strokeWidth={2.4}
                      strokeLinejoin="round"
                    />
                  ) : (
                    <>
                      {/* Club / National Crest Shield */}
                      <path
                        d={`M 12 ${shoulderY + 18} L 24 ${shoulderY + 18} L 24 ${shoulderY + 28} Q 18 ${shoulderY + 35} 12 ${shoulderY + 28} Z`}
                        fill={crestColor || accentColor}
                        stroke={inkColor}
                        strokeWidth={2.6}
                        strokeLinejoin="round"
                      />
                      {/* Front chest squad number (un-mirrored!) */}
                      {jerseyNumber && (
                        <g transform={`translate(-16, ${shoulderY + 32}) ${textUnflip || ""}`}>
                          <text
                            x={0}
                            y={0}
                            textAnchor="middle"
                            fill={jerseyInk}
                            stroke={jerseyInk === "#FFFFFF" ? inkColor : "none"}
                            strokeWidth={jerseyInk === "#FFFFFF" ? 2.5 : 0}
                            paintOrder="stroke fill"
                            fontFamily="Be Vietnam Pro, sans-serif"
                            fontWeight={900}
                            fontSize={16}
                          >
                            {jerseyNumber}
                          </text>
                        </g>
                      )}
                    </>
                  )}
                </g>
              )}

              {/* Back view: Iconic Arched Jersey Name & HUGE Squad Number (un-mirrored & below shoulder cap!) */}
              {isBackView && (
                <g transform={`translate(0, ${shoulderY + 36}) ${textUnflip || ""}`}>
                  {jerseyName && (
                    <text
                      x={0}
                      y={-9}
                      textAnchor="middle"
                      fill={jerseyInk}
                      stroke={jerseyInk === "#FFFFFF" ? inkColor : "#FFFFFF"}
                      strokeWidth={2.2}
                      paintOrder="stroke fill"
                      fontFamily="Be Vietnam Pro, sans-serif"
                      fontWeight={900}
                      fontSize={jerseyName.length > 6 ? 8.5 : 10.2}
                      letterSpacing="0.2"
                    >
                      {jerseyName}
                    </text>
                  )}
                  {jerseyNumber && (
                    <text
                      x={0}
                      y={24}
                      textAnchor="middle"
                      fill={jerseyInk}
                      stroke={jerseyInk === "#FFFFFF" ? inkColor : "#FFFFFF"}
                      strokeWidth={4.2}
                      paintOrder="stroke fill"
                      fontFamily="Be Vietnam Pro, sans-serif"
                      fontWeight={900}
                      fontSize={35}
                    >
                      {jerseyNumber}
                    </text>
                  )}
                </g>
              )}
            </>
          )}

          {/* COACH TOUCHLINE SUIT (Pep Guardiola / Bò Sa Bàn!) */}
          {outfitStyle === "coach_suit" && (
            <g>
              <rect x={-16} y={shoulderY - 8} width={32} height={14} rx={5} fill="#0F172A" stroke={inkColor} strokeWidth={3.6} />
              {!isBackView && (
                <>
                  <path d={`M -20 ${shoulderY + 2} L -6 ${shoulderY + 38} L -10 ${hipY + 8}`} fill="none" stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
                  <path d={`M 20 ${shoulderY + 2} L 6 ${shoulderY + 38} L 10 ${hipY + 8}`} fill="none" stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
                  <circle cx={14} cy={shoulderY + 24} r={3.5} fill={accentColor} />
                </>
              )}
            </g>
          )}

          {/* PRO ESPORTS JERSEY (Faker T1!) */}
          {outfitStyle === "esports_jersey" && (
            <>
              <g clipPath={`url(#torso-clip-${uid})`}>
                <path
                  d={`M -48 ${shoulderY + 14} L 0 ${shoulderY + 42} L 48 ${shoulderY + 14} L 48 ${shoulderY + 28} L 0 ${shoulderY + 56} L -48 ${shoulderY + 28} Z`}
                  fill={accentColor}
                />
                <path d={`M -22 ${shoulderY - 2} L 0 ${shoulderY + 12} L 22 ${shoulderY - 2}`} fill="none" stroke={accentColor} strokeWidth={5.5} />
              </g>
              <path d={torsoD} fill="none" stroke={inkColor} strokeWidth={6} strokeLinejoin="round" />
              {!isBackView ? (
                <g transform={`translate(0, ${shoulderY + 32}) ${textUnflip || ""}`}>
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    fill="#FDE047"
                    stroke={inkColor}
                    strokeWidth={3}
                    paintOrder="stroke fill"
                    fontFamily="Be Vietnam Pro, sans-serif"
                    fontWeight={900}
                    fontSize={16}
                    letterSpacing="0.8"
                  >
                    T1
                  </text>
                  {[-12, -6, 0, 6, 12].map((sx, idx) => (
                    <circle key={idx} cx={sx} cy={-14} r={2} fill="#FACC15" />
                  ))}
                </g>
              ) : (
                <g transform={`translate(0, ${shoulderY + 36}) ${textUnflip || ""}`}>
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    stroke={inkColor}
                    strokeWidth={3}
                    paintOrder="stroke fill"
                    fontFamily="Be Vietnam Pro, sans-serif"
                    fontWeight={900}
                    fontSize={13}
                    letterSpacing="1.2"
                  >
                    {jerseyName || "FAKER"}
                  </text>
                </g>
              )}
            </>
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
              ) : hairStyle === "bald_shiny" ? (
                <>
                  {/* Pep Guardiola smooth bald back dome with specular sheen */}
                  <path d="M -22 -24 Q -6 -34 12 -26" fill="none" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" opacity={0.8} />
                </>
              ) : hairStyle === "cr7_noodle_2017" ? (
                <>
                  {/* Tapered dark undercut fade at nape + golden noodle curls crowning top */}
                  <path
                    d={`M ${-headR - 2} 8 A ${headR + 3} ${headR - 2} 0 1 1 ${headR + 2} 8 Q ${headR * 0.55} 22 0 18 Q ${-headR * 0.55} 22 ${-headR - 2} 8 Z`}
                    fill="#2A1B12"
                    stroke={inkColor}
                    strokeWidth={3.5}
                  />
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
          {resolvedBeardStyle === "long" && (
            <path d="M -14 28 C -16 52, -4 62, 0 66 C 4 62, 16 52, 14 28 Q 0 34 -14 28 Z" fill={hairColor} stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
          )}
          {resolvedBeardStyle === "trimmed" && (
            <path
              d="M -38 8 C -36 32, -18 43, 0 43 C 18 43, 36 32, 38 8 C 32 22, 18 27, 13 24 C 8 28, -8 28, -13 24 C -18 27, -32 22, -38 8 Z"
              fill={hairColor}
              stroke={inkColor}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
          )}
          {resolvedBeardStyle === "goatee" && (
            <path d="M -14 24 C -12 36, 12 36, 14 24 Q 0 28 -14 24 Z" fill={hairColor} stroke={inkColor} strokeWidth={3} strokeLinejoin="round" />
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
          ) : siuuuLanded && viseme === "X" ? (
            <g>
              <path d="M -17 9 Q 0 4 17 9 Q 14 28 0 28 Q -14 28 -17 9 Z" fill="#7F1D1D" stroke={inkColor} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -12 10 L 12 10 L 10 15 L -10 15 Z" fill="#FFFFFF" />
              <ellipse cx={0} cy={23} rx={7} ry={4} fill="#FB7185" />
            </g>
          ) : (
            <ToonMouth viseme={viseme} mood={mood} inkColor={inkColor} />
          )}
            </g>
          )}

          {/* ERA-ACCURATE FOREGROUND HAIRSTYLES (CR7 2008 / 2014 / 2017 Noodle, Pep Bald, Messi, Faker!) */}
          {hairStyle === "cr7_noodle_2017" && (
            <g>
              {/* Tapered dark undercut temples */}
              {!isBackView && (
                <>
                  <path d="M -46 -4 C -48 -22, -38 -36, -26 -34 L -31 -12 L -44 -2 Z" fill="#2A1B12" stroke={inkColor} strokeWidth={3.2} strokeLinejoin="round" />
                  <path d="M 46 -4 C 48 -22, 38 -36, 26 -34 L 31 -12 L 44 -2 Z" fill="#2A1B12" stroke={inkColor} strokeWidth={3.2} strokeLinejoin="round" />
                </>
              )}
              {/* Dark wavy curly hair volume base (natural hair silhouette, asymmetrical sweep!) */}
              <path
                d="M -38 -20 C -44 -42, -22 -60, 4 -58 C 28 -58, 44 -42, 38 -20 C 22 -26, -20 -26, -38 -20 Z"
                fill="#3E2716"
                stroke={inkColor}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              {/* Asymmetrical frosted golden-blonde curly "Tóc Mì Tôm" noodle strands cascading across crown! */}
              {[
                { d: "M -34 -24 C -40 -36, -28 -48, -18 -40 C -22 -30, -26 -24, -34 -24 Z", fill: "#D97706" },
                { d: "M -24 -26 C -30 -44, -12 -58, -2 -44 C 4 -34, -8 -24, -24 -26 Z", fill: "#FDE047" },
                { d: "M -6 -30 C -4 -52, 16 -60, 22 -42 C 26 -32, 10 -24, -6 -30 Z", fill: "#FBBF24" },
                { d: "M 14 -26 C 22 -46, 40 -48, 38 -28 C 36 -20, 22 -20, 14 -26 Z", fill: "#FDE047" },
                { d: "M -14 -22 C -10 -34, 2 -36, 10 -24 C 16 -18, -4 -16, -14 -22 Z", fill: "#FEF08A" },
              ].map((curl, ci) => (
                <path key={ci} d={curl.d} fill={curl.fill} stroke={inkColor} strokeWidth={3.1} strokeLinejoin="round" />
              ))}
              {/* Loose curly noodle wisps hanging slightly over forehead & wavy texture lines */}
              <path
                d="M -26 -36 Q -18 -46 -10 -34 M -4 -44 Q 6 -54 14 -40 M 18 -38 Q 28 -44 32 -32 M -16 -24 Q -6 -30 4 -22"
                fill="none"
                stroke="#78350F"
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.75}
              />
              <path
                d="M -20 -42 Q -14 -48 -8 -40 M 2 -48 Q 10 -54 16 -44"
                fill="none"
                stroke="#FFFBEB"
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.9}
              />
            </g>
          )}

          {hairStyle === "cr7_undercut_2014" && (
            <g>
              {/* Sleek tapered dark undercut sides */}
              {!isBackView && (
                <>
                  <path d="M -46 -2 C -48 -20, -40 -34, -26 -36 L -30 -14 Z" fill="#1E1510" stroke={inkColor} strokeWidth={3.2} strokeLinejoin="round" />
                  <path d="M 46 -2 C 48 -20, 40 -34, 26 -36 L 30 -14 Z" fill="#1E1510" stroke={inkColor} strokeWidth={3.2} strokeLinejoin="round" />
                </>
              )}
              {/* High sculpted glossy pompadour swept up-and-right */}
              <path
                d="M -34 -24 C -36 -48, -6 -62, 22 -54 C 42 -48, 46 -32, 34 -20 C 16 -26, -12 -24, -34 -24 Z"
                fill="#1E1510"
                stroke={inkColor}
                strokeWidth={4.8}
                strokeLinejoin="round"
              />
              {/* Razor-sharp shaved hard-part line (iconic 2014 La Décima cut!) */}
              {!isBackView && (
                <path d="M -32 -25 L -16 -39" stroke={skinColor} strokeWidth={3.4} strokeLinecap="round" />
              )}
              {/* Glossy gel specular shine streaks */}
              <path d="M -10 -44 Q 10 -50 26 -40" fill="none" stroke="#FFFFFF" strokeWidth={3.8} strokeLinecap="round" opacity={0.45} />
              <path d="M -2 -35 Q 12 -39 24 -32" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.32} />
            </g>
          )}

          {hairStyle === "cr7_spiky_2008" && (
            <g>
              {/* Energetic MU 2008 gelled spikes */}
              <path
                d="M -42 -12 L -46 -28 L -32 -26 L -34 -48 L -16 -36 L -6 -58 L 6 -38 L 22 -56 L 24 -34 L 44 -42 L 38 -20 L 44 -10 Q 18 -24 0 -22 Q -18 -24 -42 -12 Z"
                fill={hairColor}
                stroke={inkColor}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              {/* Frosted gel tip glints */}
              <path d="M -10 -50 L -6 -55 M 18 -49 L 22 -53 M -32 -41 L -33 -46" stroke="#E2E8F0" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
            </g>
          )}

          {hairStyle === "bald_shiny" && !isBackView && (
            <g>
              {/* Pep Guardiola unmistakable gleaming bald dome! */}
              <path d="M -24 -26 Q -10 -36 6 -30" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
              <path d="M -14 -19 Q -5 -24 4 -21" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.62} />
              {/* Comic 4-point sparkle star */}
              <g transform={`translate(-28, -32) scale(${0.85 + Math.sin(frame * 0.25) * 0.2})`}>
                <path d="M 0 -12 L 3 -3 L 12 0 L 3 3 L 0 12 L -3 3 L -12 0 L -3 -3 Z" fill="#FEF08A" stroke={inkColor} strokeWidth={1.8} />
              </g>
            </g>
          )}

          {hairStyle === "messi_short" && !isBackView && (
            <g>
              <path
                d="M -46 -4 C -48 -36, -24 -52, 2 -50 C 28 -52, 48 -34, 46 -4 C 38 -18, 22 -24, 8 -20 C -6 -16, -22 -20, -34 -16 C -40 -14, -44 -10, -46 -4 Z"
                fill={hairColor}
                stroke={inkColor}
                strokeWidth={4.6}
                strokeLinejoin="round"
              />
              <path d="M -18 -36 Q 4 -44 24 -34" fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" opacity={0.26} />
            </g>
          )}

          {hairStyle === "r9_cascao_2002" && !isBackView && (
            <g>
              {/* Iconic 2002 Ronaldo "Cascão" shaved crown with unmistakable front dark wedge! */}
              <path d="M -26 -30 Q -12 -38 2 -34" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.48} />
              <path
                d="M -22 -18 C -20 -34, -8 -42, 0 -42 C 8 -42, 20 -34, 22 -18 C 12 -22, -12 -22, -22 -18 Z"
                fill="#1A1411"
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              {/* Tiny comb sheen across the famous triangle forelock */}
              <path d="M -12 -28 Q 0 -33 12 -28" fill="none" stroke="#57534E" strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
            </g>
          )}

          {hairStyle === "r9_buzz" && !isBackView && (
            <g>
              <path
                d="M -41 -14 C -40 -40, -20 -49, 0 -49 C 20 -49, 40 -40, 41 -14 C 24 -25, -24 -25, -41 -14 Z"
                fill="#292524"
                stroke={inkColor}
                strokeWidth={3}
                opacity={0.78}
              />
            </g>
          )}

          {hairStyle === "zidane_monk_bald" && !isBackView && (
            <g>
              <path d="M -45 -4 C -46 -18, -40 -26, -30 -24 L -32 -8 Z" fill="#3F3F46" stroke={inkColor} strokeWidth={2.8} />
              <path d="M 45 -4 C 46 -18, 40 -26, 30 -24 L 32 -8 Z" fill="#3F3F46" stroke={inkColor} strokeWidth={2.8} />
              <path d="M -20 -29 Q -6 -36 10 -31" fill="none" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" opacity={0.78} />
            </g>
          )}

          {hairStyle === "faker_bowl" && !isBackView && (
            <g>
              {/* Classic sleek Korean two-block bowl cut */}
              <path
                d="M -47 0 C -50 -36, -28 -52, 0 -52 C 28 -52, 50 -36, 47 0 C 40 -12, 24 -16, 10 -14 L 4 -24 L -2 -14 C -18 -16, -38 -12, -47 0 Z"
                fill={hairColor}
                stroke={inkColor}
                strokeWidth={4.8}
                strokeLinejoin="round"
              />
              <path d="M -22 -34 Q 0 -42 22 -34" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.28} />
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

          {/* Pro Esports Gaming Headset (Faker T1!) */}
          {hat === "gaming_headset" && (
            <g>
              {/* Padded headband arching cleanly over crown */}
              <path d="M -48 -2 C -50 -58, 50 -58, 48 -2" fill="none" stroke={inkColor} strokeWidth={13} strokeLinecap="round" />
              <path d="M -48 -2 C -50 -58, 50 -58, 48 -2" fill="none" stroke={hatColor} strokeWidth={7.5} strokeLinecap="round" />
              <path d="M -22 -42 Q 0 -48 22 -42" fill="none" stroke={hatAccent} strokeWidth={4} strokeLinecap="round" />
              {/* Over-ear cups */}
              <rect x={-56} y={-10} width={15} height={28} rx={7} fill={hatColor} stroke={inkColor} strokeWidth={4} />
              <rect x={-52} y={-4} width={6} height={16} rx={3} fill={hatAccent} />
              <rect x={41} y={-10} width={15} height={28} rx={7} fill={hatColor} stroke={inkColor} strokeWidth={4} />
              <rect x={46} y={-4} width={6} height={16} rx={3} fill={hatAccent} />
              {/* Curved boom microphone toward mouth */}
              {!isBackView && (
                <>
                  <path d="M -48 12 Q -36 26 -14 20" fill="none" stroke={inkColor} strokeWidth={4.5} strokeLinecap="round" />
                  <ellipse cx={-12} cy={20} rx={5.5} ry={3.8} fill="#18181B" stroke={inkColor} strokeWidth={2.4} />
                </>
              )}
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
