import React from "react";
import { useCurrentFrame } from "remotion";
import { OUTFITS, PALETTE } from "../theme";
import { BullMood, BullPose, BullProp, LookAt, OutfitId } from "../types";

export interface BullHostProps {
  mood: BullMood;
  pose: BullPose;
  prop?: BullProp;
  outfit: OutfitId;
  lookAt?: LookAt;
  mouthOpen?: number; // 0..1
  chalkMode?: boolean;
  scale?: number;
  closeup?: boolean;
  pip?: boolean;
}

/**
 * Razor-Sharp Hand-Inked Scribbly Professor Bull (v4 — Modeled directly on Concept 1C).
 * Zero raster blur, zero pixel-displacement haze: uses crisp fineliner ink double-contours,
 * slightly asymmetric sketchbook geometry, off-register watercolor washes, genuine diagonal
 * wax-pencil scribble hatching, and 3-frame true vector 6fps Line-Boil micro-jitter.
 */
const BOIL_OFFSETS: ReadonlyArray<{ dx: number; dy: number; rot: number; sk: number }> = [
  { dx: 0, dy: 0, rot: 0, sk: 0 },
  { dx: 0.65, dy: -0.45, rot: 0.38, sk: 0.25 },
  { dx: -0.55, dy: 0.5, rot: -0.35, sk: -0.22 },
];

const renderProp = (prop: BullProp | undefined, chalkMode: boolean, ink: string) => {
  if (!prop || prop === "none") return null;
  switch (prop) {
    case "lightbulb":
      return (
        <g transform="translate(116, -22) rotate(6)">
          {/* Off-register glow fill */}
          {!chalkMode && (
            <path
              d="M 2 -23 C -14 -23 -18 -7 -10 4 C -7 8 -6 12 -6 16 L 8 16 C 8 12 9 8 12 4 C 20 -7 16 -23 2 -23 Z"
              fill="#F5C94C"
              opacity={0.92}
            />
          )}
          {/* Crisp hand-inked double contour */}
          <path
            d="M 0 -24 C -16 -24 -20 -8 -11 3 C -8 7 -7 12 -7 16 L 7 16 C 7 12 8 7 11 3 C 20 -8 16 -24 0 -24 Z"
            fill="none"
            stroke={ink}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -5 4 L -2 -9 L 3 -5 L 6 -12"
            fill="none"
            stroke={ink}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <rect x="-6.5" y="16" width="13" height="8" rx="2" fill={chalkMode ? "none" : "#5A5650"} stroke={ink} strokeWidth="2.8" />
          <g stroke={chalkMode ? "#F2CE6B" : PALETTE.coral} strokeWidth="3.2" strokeLinecap="round">
            <line x1="0" y1="-37" x2="1" y2="-30" />
            <line x1="-25" y1="-25" x2="-19" y2="-20" />
            <line x1="26" y1="-24" x2="19" y2="-19" />
            <line x1="-29" y1="-3" x2="-21" y2="-4" />
            <line x1="29" y1="-4" x2="21" y2="-4" />
          </g>
        </g>
      );
    case "magnifying_glass":
      return (
        <g transform="translate(118, -6) rotate(14)">
          <circle
            cx="1"
            cy="-5"
            r="18"
            fill={chalkMode ? "none" : "rgba(176, 222, 228, 0.58)"}
            stroke={ink}
            strokeWidth="3.8"
          />
          <circle cx="0" cy="-6" r="18.6" fill="none" stroke={ink} strokeWidth="1.4" opacity={0.45} />
          <path d="M -9 -12 Q -3 -18 5 -13" fill="none" stroke="#FFF" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 12 9 L 28 28" stroke={ink} strokeWidth="6.2" strokeLinecap="round" />
          <path d="M 13 10 L 27 26" stroke={chalkMode ? "#D8DFE8" : "#C68B4B"} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "clipboard":
      return (
        <g transform="translate(116, 4) rotate(-8)">
          <rect
            x="-17"
            y="-22"
            width="36"
            height="46"
            rx="4"
            fill={chalkMode ? "none" : "#FCF8EE"}
            stroke={ink}
            strokeWidth="3.4"
          />
          <rect
            x="-9"
            y="-27"
            width="18"
            height="9"
            rx="2"
            fill={chalkMode ? "none" : "#EAB63A"}
            stroke={ink}
            strokeWidth="2.8"
          />
          <path d="M -10 -8 L 11 -9 M -10 2 L 10 1 M -10 12 L 5 11" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case "coffee":
      return (
        <g transform="translate(116, 12) rotate(5)">
          <path
            d="M -14 -12 L 14 -12 L 12 18 C 12 20 -12 20 -12 18 Z"
            fill={chalkMode ? "none" : "#EBB334"}
            stroke={ink}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 14 -6 Q 26 -6 25 3 Q 24 11 13 11" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M -5 -22 Q -1 -31 -6 -38 M 5 -20 Q 10 -29 5 -36" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" opacity={0.75} />
        </g>
      );
    case "brain":
      return (
        <g transform="translate(116, -2)">
          <path
            d="M -14 5 C -23 5 -23 -12 -11 -13 C -9 -23 9 -23 11 -13 C 23 -12 23 5 14 5 C 14 15 -14 15 -14 5 Z"
            fill={chalkMode ? "none" : "#F3A3AE"}
            stroke={ink}
            strokeWidth="3.4"
          />
          <path d="M 0 -18 L 0 9 M -10 -4 Q -4 -9 0 -3 M 10 -4 Q 4 -9 0 -3" fill="none" stroke={ink} strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );
    case "stopwatch":
      return (
        <g transform="translate(116, 0)">
          <circle cx="0" cy="0" r="19" fill={chalkMode ? "none" : "#FCFBF7"} stroke={ink} strokeWidth="3.5" />
          <rect x="-5" y="-25" width="10" height="6" rx="2" fill={ink} />
          <line x1="0" y1="0" x2="0" y2="-11" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <line x1="0" y1="0" x2="9" y2="6" stroke={PALETTE.coral} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
};

export const BullHost: React.FC<BullHostProps> = ({
  mood = "neutral",
  pose = "talk",
  prop = "none",
  outfit = "mind",
  lookAt = "audience",
  mouthOpen = 0,
  chalkMode = false,
  scale = 1,
  closeup = false,
  pip = false,
}) => {
  const frame = useCurrentFrame();
  const outfitCfg = OUTFITS[outfit] || OUTFITS.mind;

  // Authentic 6fps crisp vector line-boil (ZERO blur filter!)
  const boil = BOIL_OFFSETS[Math.floor(frame / 5) % BOIL_OFFSETS.length];

  // Organic breathing + ASR voice-reactive bounce
  const mouthClamp = Math.max(0, Math.min(1, mouthOpen));
  const breathe = Math.sin(frame * 0.09);
  const bodyY = breathe * 2.2 - mouthClamp * 4.2;
  const bodySx = 1 + breathe * 0.008 + mouthClamp * 0.012;
  const bodySy = 1 - breathe * 0.008 + mouthClamp * 0.015;

  // Dynamic head tilt & nod
  let headRot = Math.sin(frame * 0.08) * 2.2 + boil.rot * 0.6;
  let headY = -mouthClamp * 2.8;
  if (mood === "curious") headRot = -5.2 + Math.sin(frame * 0.1) * 1.8;
  else if (mood === "thinking") headRot = -6.0 + Math.sin(frame * 0.07) * 1.4;
  else if (mood === "skeptical") headRot = 4.2 + Math.sin(frame * 0.08) * 1.2;
  else if (mood === "excited") headRot = Math.sin(frame * 0.24) * 4.5;
  else if (mood === "shocked") headRot = -2.4;
  else if (mood === "sad" || mood === "exhausted") {
    headRot = 4.8;
    headY += 2.5;
  }

  // Dynamic waving/pointing right arm (viewer's right)
  let rightArmRot = Math.sin(frame * 0.16) * 5 - mouthClamp * 9;
  if (pose === "point_up") rightArmRot = -18 + Math.sin(frame * 0.22) * 5.5;
  else if (pose === "present" || pose === "point_side") rightArmRot = 12 + Math.sin(frame * 0.18) * 5;
  else if (pose === "shrug") rightArmRot = -10 + Math.sin(frame * 0.14) * 3.5;
  else if (pose === "think_chin") rightArmRot = 26 + Math.sin(frame * 0.08) * 2;
  else if (pose === "exhausted") rightArmRot = 34;
  else if (mood === "excited") rightArmRot = -14 + Math.sin(frame * 0.34) * 12;

  // Pencil-holding left arm micro wiggle (viewer's left)
  const leftArmRot =
    pose === "shrug"
      ? 14 + Math.sin(frame * 0.14) * 3
      : Math.sin(frame * 0.14 + 1.2) * 3.2 + mouthClamp * 4.5;

  // Tail wag
  const tailRot = Math.sin(frame * (mood === "excited" ? 0.3 : 0.15)) * (mood === "excited" ? 14 : 7.5);

  // Gaze offset
  let gx = 0;
  let gy = 0;
  if (lookAt === "left") gx = -4.2;
  else if (lookAt === "right") gx = 4.2;
  else if (lookAt === "up") gy = -4.2;
  else if (lookAt === "down") gy = 4.2;
  else gx = Math.sin(frame * 0.045) * 1.4;

  // Natural blink every ~3.6s
  const blinkCycle = frame % 108;
  const isBlinking = mood !== "shocked" && blinkCycle >= 96 && blinkCycle <= 98;

  // Palette (razor-sharp charcoal-ink matching Paper Zine #1E1D1B, or crisp chalk!)
  const ink = chalkMode ? "#EDF1F6" : "#1E1D1B";
  const inkSoft = chalkMode ? "rgba(237,241,246,0.58)" : "rgba(30,29,27,0.44)";
  const furFill = chalkMode ? "none" : "#FCFBF6";
  const vestBase = chalkMode ? "none" : outfitCfg.vest || "#3D8086";
  const vestStroke = chalkMode ? "rgba(237,241,246,0.38)" : "#285E64";
  const vestLight = chalkMode ? "rgba(237,241,246,0.2)" : "#78B2B6";
  const bowtieFill = chalkMode ? "none" : outfitCfg.bowtie || "#E9B236";
  const hornFill = chalkMode ? "none" : "#EBB338";
  const snoutFill = chalkMode ? "none" : "#F3BCB3";
  const snoutHatch = chalkMode ? "rgba(237,241,246,0.3)" : "#DE8F84";
  const patchFill = chalkMode ? "rgba(237,241,246,0.16)" : "#45423E";

  // Soulful Hand-Inked Eyes & 9 Expressive Professor Moods inside spectacles (L: -26, -64; R: +27, -66)
  const renderEyesAndBrows = () => {
    const lx = -26;
    const ly = -64;
    const rx = 27;
    const ry = -66;
    const scleraFill = chalkMode ? PALETTE.chalkBg : "#FFFDF8";
    const catchFill = chalkMode ? PALETTE.chalkBg : "#FFFFFF";

    // Expressive eyebrows above round glasses
    let browEl: React.ReactNode = (
      <g stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d={`M ${lx - 13} ${ly - 27} Q ${lx - 1} ${ly - 34} ${lx + 10} ${ly - 29}`} />
        <path d={`M ${rx - 10} ${ry - 29} Q ${rx + 1} ${ry - 34} ${rx + 13} ${ry - 27}`} />
      </g>
    );
    if (mood === "curious") {
      browEl = (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 31} Q ${lx - 1} ${ly - 41} ${lx + 11} ${ly - 32}`} />
          <path d={`M ${rx - 10} ${ry - 26} Q ${rx + 2} ${ry - 30} ${rx + 13} ${ry - 24}`} />
        </g>
      );
    } else if (mood === "thinking") {
      browEl = (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 26} Q ${lx - 2} ${ly - 31} ${lx + 10} ${ly - 25}`} />
          <path d={`M ${rx - 10} ${ry - 29} Q ${rx + 2} ${ry - 36} ${rx + 13} ${ry - 28}`} />
        </g>
      );
    } else if (mood === "skeptical") {
      browEl = (
        <g stroke={ink} strokeWidth="3.6" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 26} L ${lx + 11} ${ly - 24}`} />
          <path d={`M ${rx - 11} ${ry - 28} Q ${rx + 2} ${ry - 38} ${rx + 14} ${ry - 28}`} />
        </g>
      );
    } else if (mood === "angry") {
      browEl = (
        <g stroke={ink} strokeWidth="3.8" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 31} L ${lx + 11} ${ly - 21}`} />
          <path d={`M ${rx - 11} ${ry - 21} L ${rx + 14} ${ry - 31}`} />
        </g>
      );
    } else if (mood === "worried" || mood === "sad" || mood === "exhausted") {
      browEl = (
        <g stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 15} ${ly - 22} Q ${lx - 2} ${ly - 26} ${lx + 10} ${ly - 34}`} />
          <path d={`M ${rx - 10} ${ry - 34} Q ${rx + 2} ${ry - 26} ${rx + 15} ${ry - 22}`} />
        </g>
      );
    } else if (mood === "shocked") {
      browEl = (
        <g stroke={ink} strokeWidth="3.6" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 34} Q ${lx} ${ly - 44} ${lx + 12} ${ly - 34}`} />
          <path d={`M ${rx - 12} ${ry - 34} Q ${rx} ${ry - 44} ${rx + 14} ${ry - 34}`} />
        </g>
      );
    } else if (mood === "excited") {
      browEl = (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d={`M ${lx - 14} ${ly - 31} Q ${lx} ${ly - 40} ${lx + 11} ${ly - 31}`} />
          <path d={`M ${rx - 11} ${ry - 31} Q ${rx} ${ry - 40} ${rx + 14} ${ry - 31}`} />
        </g>
      );
    }

    // Natural gentle blink
    if (isBlinking) {
      return (
        <g>
          {browEl}
          <g stroke={ink} strokeWidth="4.0" strokeLinecap="round" fill="none">
            <path d={`M ${lx - 12} ${ly + 2} Q ${lx} ${ly - 8} ${lx + 12} ${ly + 2}`} />
            <path d={`M ${rx - 12} ${ry + 2} Q ${rx} ${ry - 8} ${rx + 12} ${ry + 2}`} />
          </g>
        </g>
      );
    }

    // Joyful laughing crescent eyes (^ ^) for excited!
    if (mood === "excited") {
      return (
        <g>
          {browEl}
          {/* Warm white backing inside right dark patch so crescent eye pops sharply! */}
          <circle cx={rx} cy={ry} r="13.5" fill={scleraFill} stroke={ink} strokeWidth="2.0" />
          <g stroke={ink} strokeWidth="4.4" strokeLinecap="round" fill="none">
            <path d={`M ${lx - 12} ${ly + 4} Q ${lx} ${ly - 11} ${lx + 12} ${ly + 4}`} />
            <path d={`M ${rx - 11} ${ry + 4} Q ${rx} ${ry - 11} ${rx + 11} ${ry + 4}`} />
          </g>
          {/* Cute delicate laugh crinkles at outer eye corners */}
          <g stroke={ink} strokeWidth="2.0" strokeLinecap="round" opacity={0.65}>
            <path d={`M ${lx - 15} ${ly + 3} L ${lx - 19} ${ly + 1} M ${lx - 14} ${ly + 7} L ${lx - 18} ${ly + 8}`} />
            <path d={`M ${rx + 14} ${ry + 3} L ${rx + 18} ${ry + 1} M ${rx + 13} ${ry + 7} L ${rx + 17} ${ry + 8}`} />
          </g>
        </g>
      );
    }

    // Soulful hand-inked eye builder (rich upper lash arch + crease + warm iris + dual catchlights + lower lid!)
    const drawSoulfulEye = (cx: number, cy: number, isRightPatch: boolean) => {
      const eyeGx = mood === "thinking" ? -3.5 : gx;
      const eyeGy = mood === "thinking" ? -3.8 : mood === "sad" || mood === "exhausted" ? 2.5 : gy;
      const pR = mood === "shocked" ? 4.6 : mood === "curious" ? 8.0 : 7.4;

      // Upper lid geometry varies expressively per mood
      let lidPath = `M ${cx - 13.5} ${cy - 2} C ${cx - 10} ${cy - 14.5} ${cx + 10} ${cy - 14.5} ${cx + 13.5} ${cy - 2}`;
      let creasePath = `M ${cx - 9} ${cy - 14.5} Q ${cx} ${cy - 18} ${cx + 9} ${cy - 14.5}`;
      let lowerLidPath = `M ${cx - 10} ${cy + 10.5} Q ${cx} ${cy + 13.5} ${cx + 10} ${cy + 10.5}`;
      let clipLidY: number | null = null;
      let lidTilt = 0;

      if (mood === "confident" || mood === "neutral") {
        // Warm gentle professor eyes: arched upper lash + soft smiling cheek lift underneath!
        lowerLidPath = `M ${cx - 11} ${cy + 9.5} Q ${cx} ${cy + 6.5} ${cx + 11} ${cy + 9.5}`;
      } else if (mood === "skeptical") {
        // Classic asymmetric professor eyebrow raise: left eye half-lidded, right eye knowing glance
        clipLidY = isRightPatch ? cy - 6 : cy - 3.5;
        lidPath = `M ${cx - 14} ${clipLidY} Q ${cx} ${clipLidY - (isRightPatch ? 4 : 1)} ${cx + 14} ${clipLidY}`;
      } else if (mood === "thinking") {
        clipLidY = cy - 6.5;
        lidPath = `M ${cx - 13.5} ${cy - 5} Q ${cx} ${cy - 10.5} ${cx + 13.5} ${cy - 5}`;
      } else if (mood === "sad" || mood === "exhausted") {
        clipLidY = cy - 3.0;
        lidTilt = isRightPatch ? 14 : -14;
        lidPath = `M ${cx - 14} ${cy - 4 + (isRightPatch ? -3 : 3)} Q ${cx} ${cy - 5} ${cx + 14} ${cy - 4 + (isRightPatch ? 3 : -3)}`;
        lowerLidPath = `M ${cx - 10} ${cy + 12} Q ${cx} ${cy + 15.5} ${cx + 10} ${cy + 12}`;
      } else if (mood === "worried") {
        lidPath = `M ${cx - 13.5} ${cy - 1 + (isRightPatch ? -3 : 2)} C ${cx - 9} ${cy - 13} ${cx + 9} ${cy - 13} ${cx + 13.5} ${cy - 1 + (isRightPatch ? 2 : -3)}`;
      } else if (mood === "angry") {
        clipLidY = cy - 4.0;
        lidPath = `M ${cx - 14} ${cy - (isRightPatch ? 1 : 7)} L ${cx + 14} ${cy - (isRightPatch ? 7 : 1)}`;
      }

      const clipId = `eye-clip-${isRightPatch ? "r" : "l"}`;

      return (
        <g>
          {/* Warm white sclera */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={isRightPatch ? 13.4 : 13.8}
            ry={mood === "shocked" ? 14.5 : 13.2}
            fill={scleraFill}
            stroke={ink}
            strokeWidth={isRightPatch ? 2.2 : 1.9}
          />

          {/* Clip pupil inside eye bounds & eyelid if hooded */}
          <clipPath id={clipId}>
            <ellipse cx={cx} cy={cy} rx="12.8" ry={mood === "shocked" ? 13.8 : 12.4} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            {/* Expressive dark charcoal pupil + soft iris depth */}
            <circle cx={cx + eyeGx} cy={cy + eyeGy} r={pR} fill={ink} />
            {/* Big soulful primary catchlight + tiny secondary sparkle */}
            <circle
              cx={cx + eyeGx - pR * 0.34}
              cy={cy + eyeGy - pR * 0.34}
              r={mood === "shocked" ? 1.8 : 2.7}
              fill={catchFill}
            />
            {mood !== "shocked" && (
              <circle
                cx={cx + eyeGx + pR * 0.32}
                cy={cy + eyeGy + pR * 0.34}
                r={mood === "worried" || mood === "curious" ? 1.6 : 1.2}
                fill={catchFill}
                opacity={0.92}
              />
            )}
            {/* Hooded skin/fur eyelid fill for skeptical / exhausted / thinking / angry */}
            {clipLidY !== null && !chalkMode && (
              <rect
                x={cx - 18}
                y={cy - 22}
                width="36"
                height={Math.max(4, clipLidY - (cy - 22))}
                fill={isRightPatch ? "#595550" : "#EFE9DC"}
                transform={lidTilt ? `rotate(${lidTilt} ${cx} ${cy})` : undefined}
              />
            )}
          </g>

          {/* Rich hand-inked upper eyelid & lash contour (gives the eyes REAL character & crispness!) */}
          <path d={lidPath} fill="none" stroke={ink} strokeWidth="4.3" strokeLinecap="round" />
          {/* Delicate outer lash flick */}
          <path
            d={
              isRightPatch
                ? `M ${cx + 12.5} ${cy - 3} L ${cx + 16.5} ${cy - 6}`
                : `M ${cx - 12.5} ${cy - 3} L ${cx - 16.5} ${cy - 6}`
            }
            fill="none"
            stroke={ink}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Subtle upper eyelid fold crease */}
          {mood !== "angry" && (
            <path d={creasePath} fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" opacity={0.55} />
          )}
          {/* Soft expressive lower eyelid / gentle smile crinkle */}
          <path d={lowerLidPath} fill="none" stroke={ink} strokeWidth="2.0" strokeLinecap="round" opacity={0.62} />

          {/* Dramatic professor glasses shine glint on angry / serious */}
          {mood === "angry" && !chalkMode && (
            <path
              d={`M ${cx - 13} ${cy + 10} L ${cx + 9} ${cy - 12} M ${cx - 6} ${cy + 13} L ${cx + 13} ${cy - 6}`}
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity={0.75}
            />
          )}
        </g>
      );
    };

    return (
      <g>
        {browEl}
        {drawSoulfulEye(lx, ly, false)}
        {drawSoulfulEye(rx, ry, true)}
      </g>
    );
  };

  // Animated 30fps hand-inked lip-sync mouth centered on snout (0, -14)
  const renderMouth = () => {
    const my = -13;
    if (mouthClamp < 0.14) {
      if (mood === "shocked") {
        return <ellipse cx="0" cy={my + 2} rx="7.5" ry="10.5" fill={chalkMode ? "none" : "#4A1E22"} stroke={ink} strokeWidth="3.2" />;
      }
      if (mood === "worried" || mood === "sad" || mood === "exhausted") {
        return <path d={`M -13 ${my + 6} Q 0 ${my - 3} 14 ${my + 6}`} fill="none" stroke={ink} strokeWidth="3.3" strokeLinecap="round" />;
      }
      if (mood === "skeptical" || mood === "thinking") {
        return <path d={`M -14 ${my + 2} Q 2 ${my + 5} 15 ${my - 2}`} fill="none" stroke={ink} strokeWidth="3.3" strokeLinecap="round" />;
      }
      // Signature 1C warm smile
      return <path d={`M -16 ${my - 2} Q 0 ${my + 12} 17 ${my - 3}`} fill="none" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />;
    }

    const openH = 7 + mouthClamp * 13;
    const openW = mood === "shocked" ? 9 + mouthClamp * 4 : 13 + mouthClamp * 6;
    if (mood === "shocked" || mood === "curious") {
      return (
        <g>
          <ellipse cx="0" cy={my + 2} rx={openW * 0.72} ry={openH * 0.7} fill={chalkMode ? "none" : "#4A1E22"} stroke={ink} strokeWidth="3.2" />
          {!chalkMode && <ellipse cx="0" cy={my + 2 + openH * 0.3} rx={openW * 0.38} ry={openH * 0.22} fill="#CC6E72" />}
        </g>
      );
    }
    return (
      <g>
        <path
          d={`M ${-openW} ${my - 1} Q 0 ${my + 2} ${openW} ${my - 1} Q ${openW * 0.72} ${my + openH} 0 ${my + openH + 1.5} Q ${-openW * 0.72} ${my + openH} ${-openW} ${my - 1} Z`}
          fill={chalkMode ? "none" : "#4A1E22"}
          stroke={ink}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {!chalkMode && openH > 11 && <ellipse cx="0" cy={my + openH * 0.7} rx={openW * 0.45} ry={openH * 0.22} fill="#CC6E72" />}
      </g>
    );
  };

  // Signature tap08 / 1C floating hand-inked emotion stickers
  const renderSticker = () => {
    const floatY = Math.sin(frame * 0.16) * 3;
    if (mood === "curious" || mood === "thinking") {
      return (
        <g transform={`translate(78, ${-116 + floatY}) rotate(9)`}>
          <path d="M -7 -12 C -7 -25 12 -25 12 -12 C 12 -3 2 -2 2 6" fill="none" stroke={ink} strokeWidth="6.8" strokeLinecap="round" />
          <path d="M -7 -12 C -7 -25 12 -25 12 -12 C 12 -3 2 -2 2 6" fill="none" stroke="#EBB434" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="2" cy="14" r="4" fill="#EBB434" stroke={ink} strokeWidth="2.2" />
        </g>
      );
    }
    if (mood === "shocked" || mood === "angry") {
      return (
        <g transform={`translate(80, ${-114 + floatY}) rotate(8)`}>
          <line x1="0" y1="-24" x2="0" y2="4" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          <line x1="0" y1="-24" x2="0" y2="4" stroke={PALETTE.coral} strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="0" cy="13" r="4.4" fill={PALETTE.coral} stroke={ink} strokeWidth="2.2" />
        </g>
      );
    }
    if (mood === "worried" || mood === "skeptical" || mood === "exhausted") {
      return (
        <g transform={`translate(66, ${-82 + floatY * 0.7})`}>
          <path d="M 0 -11 C 8 -1 10 8 0 12 C -10 8 -8 -1 0 -11 Z" fill={chalkMode ? "none" : "#89C9DE"} stroke={ink} strokeWidth="2.6" />
          {!chalkMode && <circle cx="-2" cy="2" r="1.8" fill="#FFF" />}
        </g>
      );
    }
    if (mood === "excited") {
      return (
        <g transform={`translate(82, ${-114 + floatY})`} stroke={chalkMode ? "#F2CE6B" : "#EBB434"} strokeWidth="3.4" strokeLinecap="round">
          <line x1="0" y1="-12" x2="0" y2="12" />
          <line x1="-12" y1="0" x2="12" y2="0" />
          <line x1="-7" y1="-7" x2="7" y2="7" />
          <line x1="7" y1="-7" x2="-7" y2="7" />
        </g>
      );
    }
    return null;
  };

  // Complete Razor-Sharp Hand-Inked Scribbly 1C Character (viewBox centered around origin!)
  const bullSvg = (
    <g>
      {/* Crisp scribbled horizontal graphite ground shadow (stays planted!) */}
      {!closeup && (
        <g opacity={chalkMode ? 0.35 : 0.72} transform={`scale(${1 - mouthClamp * 0.03}, 1)`}>
          <path
            d="M -68 148 Q -18 145 64 147 M -56 152 Q 8 150 74 151 M -78 155 Q -2 156 58 154 M -36 159 Q 12 158 48 158"
            fill="none"
            stroke={chalkMode ? "#AEB8C4" : "#6D675F"}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Breathing + 6fps crisp vector boil character root */}
      <g
        transform={`translate(${boil.dx}, ${bodyY + boil.dy}) scale(${bodySx}, ${bodySy})`}
        style={{ transformOrigin: "0px 145px" }}
      >
        {/* 1. EXPRESSIVE THIN INK TAIL (hidden in closeup) */}
        {!closeup && (
          <g transform={`translate(-62, 86) rotate(${tailRot})`}>
            <path
              d="M 0 0 C -26 10 -46 -4 -48 -30 C -49 -37 -47 -44 -44 -48"
              fill="none"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M -2 2 C -25 12 -44 -2 -47 -28"
              fill="none"
              stroke={inkSoft}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Messy scribbled tail tuft */}
            <path
              d="M -45 -44 C -58 -48 -60 -62 -52 -72 C -46 -64 -38 -56 -42 -44 Z"
              fill={chalkMode ? "none" : "#3E3B37"}
              stroke={ink}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M -52 -66 L -46 -50 M -55 -58 L -44 -48" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {/* 2. RIGHT WAVING / POINTING SPOTTED ARM (viewer's right — behind vest seam) */}
        <g transform={`translate(56, 26) rotate(${rightArmRot})`}>
          {/* Arm white fill + subtle off-register */}
          <path
            d="M -10 -12 C 18 -8 38 -20 52 -46 C 58 -52 70 -46 66 -34 C 54 -4 34 18 -6 24 Z"
            fill={furFill}
            stroke={ink}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M 2 21 C 32 16 52 -3 64 -31"
            fill="none"
            stroke={inkSoft}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Cute cow spots on arm */}
          {!chalkMode && (
            <g fill="#4A4743" opacity={0.88}>
              <path d="M 10 -6 C 18 -8 24 -2 20 5 C 14 9 7 4 10 -6 Z" />
              <path d="M 32 -2 C 40 -7 48 -1 44 7 C 37 11 29 5 32 -2 Z" />
            </g>
          )}
          {/* Cloven dark hoof tip */}
          <path
            d="M 46 -36 C 52 -49 60 -55 63 -44 C 66 -53 73 -48 70 -36 L 65 -26 C 58 -24 51 -27 46 -36 Z"
            fill={chalkMode ? "none" : "#383531"}
            stroke={ink}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Hoof crayon hatching */}
          <path d="M 52 -35 L 62 -41 M 54 -30 L 66 -36" stroke={chalkMode ? ink : "#222"} strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 3. STUBBY LEGS & DARK CLOVEN HOOVES (hidden in closeup) */}
        {!closeup && (
          <g>
            {/* Lower white cow belly */}
            <path
              d="M -58 84 C -46 112 -32 126 0 126 C 32 126 48 112 58 84 Z"
              fill={furFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            {/* Hip cow spot */}
            {!chalkMode && (
              <path d="M -52 90 C -40 88 -32 98 -38 106 C -48 106 -54 98 -52 90 Z" fill="#4C4844" opacity={0.85} />
            )}
            {/* Left leg & hoof */}
            <path
              d="M -42 108 L -34 144 C -28 148 -12 148 -8 142 L -4 118"
              fill={furFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -35 132 C -24 130 -13 131 -7 134 L -9 144 C -15 147 -21 142 -22 145 C -27 148 -33 145 -35 132 Z"
              fill={chalkMode ? "none" : "#35322E"}
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Right leg & hoof */}
            <path
              d="M 10 118 L 14 143 C 20 148 34 148 40 142 L 46 108"
              fill={furFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 13 133 C 22 130 33 130 41 132 L 38 144 C 33 147 28 142 26 146 C 20 148 15 145 13 133 Z"
              fill={chalkMode ? "none" : "#35322E"}
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* 4. SCHOLARLY TEAL WAX-PENCIL HATCHED SWEATER VEST (EXACT 1C TEXTURE!) */}
        <g>
          {/* Off-register soft teal zine color wash slightly spilling past bottom-right ink contour! */}
          {!chalkMode && (
            <path
              d="M -52 10 C -66 36 -70 76 -58 94 C -36 102 38 102 64 92 C 74 72 68 34 54 10 C 36 4 22 14 2 22 C -18 14 -34 4 -52 10 Z"
              fill={vestBase}
              opacity={0.86}
              transform="translate(2.5, 2.5)"
            />
          )}

          {/* Crisp white shirt V-collar inside vest */}
          <path
            d="M -26 6 L 0 42 L 26 6 Z"
            fill={furFill}
            stroke={ink}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <line x1="0" y1="22" x2="0" y2="41" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />

          {/* GENUINE 1C DIAGONAL WAX-PENCIL SCRIBBLE HATCHING ACROSS VEST! */}
          <clipPath id="vest-hatch-clip">
            <path d="M -53 9 C -68 36 -72 74 -60 92 C -38 100 36 100 62 90 C 72 70 66 34 52 9 C 38 5 26 8 22 14 L 0 43 L -22 14 C -26 8 -39 5 -53 9 Z" />
          </clipPath>
          <g clipPath="url(#vest-hatch-clip)">
            {/* Organic hurried diagonal wax-crayon strokes (deliberately varied angles & spacing!) */}
            <g stroke={vestStroke} strokeWidth="3.0" strokeLinecap="round" opacity={0.82}>
              <path d="M -74 33 L -34 6 M -73 50 L -18 11 M -71 68 L -4 20 M -67 84 L 28 12 M -55 96 L 54 11 M -36 99 L 67 22 M -16 101 L 73 37 M 5 101 L 74 52 M 24 98 L 71 69 M 45 96 L 69 81" />
              {/* Loose counter-scribble knit texture for authentic hurried sketchbook feel */}
              <path d="M -62 24 L -36 46 M -54 58 L -18 82 M -20 42 L 22 78 M 20 26 L 58 64 M 34 62 L 62 84" strokeWidth="1.7" opacity={0.46} />
            </g>
            {/* Bright airy diagonal wax highlight gaps (exact 1C colored-pencil paper grain!) */}
            <g stroke={vestLight} strokeWidth="2.3" strokeLinecap="round" opacity={0.65}>
              <path d="M -69 42 L -26 9 M -69 60 L -10 17 M -63 78 L 14 19 M -45 91 L 44 17 M -25 96 L 63 29 M -5 98 L 69 45 M 17 96 L 69 61 M 37 94 L 67 75" />
            </g>
            {/* Ribbed knit bottom waistband */}
            <path d="M -64 81 Q 0 88 64 80" fill="none" stroke={ink} strokeWidth="2.8" />
            <g stroke={ink} strokeWidth="1.9" opacity={0.72}>
              {[-52, -40, -28, -16, -4, 8, 20, 32, 44, 54].map((x) => (
                <line key={x} x1={x} y1={83} x2={x - 1} y2={95} />
              ))}
            </g>
          </g>

          {/* Crisp double-sketched outer vest ink contour */}
          <path
            d="M -53 9 C -68 36 -72 74 -60 92 C -38 100 36 100 62 90 C 72 70 66 34 52 9 C 38 5 26 8 22 14 L 0 43 L -22 14 C -26 8 -39 5 -53 9 Z"
            fill="none"
            stroke={ink}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path
            d="M -56 14 C -70 39 -73 74 -61 93 C -36 102 36 101 63 91"
            fill="none"
            stroke={inkSoft}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        {/* 5. LEFT SPOTTED ARM HOLDING SIGNATURE 1C WOODEN PENCIL (viewer's left!) */}
        <g transform={`translate(-54, 24) rotate(${leftArmRot})`}>
          {/* Curved spotted cow arm */}
          <path
            d="M 4 -10 C -18 2 -28 24 -22 44 C -16 58 2 64 20 62 C 26 56 26 42 18 38 C 4 38 -2 28 4 14 Z"
            fill={furFill}
            stroke={ink}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          {!chalkMode && (
            <g fill="#4A4743" opacity={0.86}>
              <ellipse cx="-14" cy="18" rx="6.5" ry="9" transform="rotate(14 -14 18)" />
              <circle cx="-13" cy="40" r="5" />
            </g>
          )}
          {/* Tiny wooden professor pencil tucked in hoof! */}
          <g transform="translate(22, 46) rotate(18)">
            <rect x="-4.5" y="-22" width="9" height="36" rx="1.5" fill={chalkMode ? "none" : "#EAB844"} stroke={ink} strokeWidth="2.6" />
            {/* Wood tip + graphite */}
            <polygon points="-4.5,-22 4.5,-22 0,-34" fill={chalkMode ? "none" : "#F3D9B1"} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="-2,-29 2,-29 0,-34" fill={ink} />
            {/* Pink eraser */}
            <rect x="-4.5" y="14" width="9" height="7" rx="1.5" fill={chalkMode ? "none" : "#E78C86"} stroke={ink} strokeWidth="2.4" />
          </g>
          {/* Dark hoof gripping the pencil */}
          <path
            d="M 14 38 C 24 36 30 44 28 54 C 24 62 14 63 10 56 C 10 48 12 42 14 38 Z"
            fill={chalkMode ? "none" : "#35322E"}
            stroke={ink}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </g>

        {/* 6. EXPRESSIVE HEAD GROUP (pivots cleanly at neck joint 0, 8!) */}
        <g transform={`translate(0, ${headY}) rotate(${headRot})`} style={{ transformOrigin: "0px 8px" }}>
          {/* Curved Mustard-Yellow Horns (slightly asymmetrical sketchbook charm!) */}
          <g>
            {/* Left horn */}
            <path
              d="M -46 -98 C -64 -116 -62 -140 -50 -150 C -45 -136 -43 -120 -30 -108 Z"
              fill={hornFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <path d="M -52 -132 L -42 -124 M -54 -120 L -40 -113" stroke={chalkMode ? ink : "#B57B1A"} strokeWidth="2.1" strokeLinecap="round" />
            {/* Right horn (slightly taller & perkier) */}
            <path
              d="M 32 -108 C 46 -122 48 -140 52 -153 C 66 -140 66 -115 48 -98 Z"
              fill={hornFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <path d="M 44 -125 L 55 -132 M 41 -113 L 55 -121" stroke={chalkMode ? ink : "#B57B1A"} strokeWidth="2.1" strokeLinecap="round" />
          </g>

          {/* Asymmetric Ears */}
          {/* Left floppy dark cow ear with charcoal crayon hatching */}
          <g transform="rotate(-8 -62 -76)">
            <path
              d="M -60 -82 C -84 -78 -106 -68 -105 -56 C -103 -46 -80 -48 -62 -62 Z"
              fill={chalkMode ? "none" : "#43403C"}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            <path d="M -96 -60 L -72 -68 M -94 -54 L -68 -62" stroke={ink} strokeWidth="2.1" strokeLinecap="round" opacity={0.75} />
          </g>
          {/* Right white & rosy inner ear */}
          <g transform="rotate(6 62 -76)">
            <path
              d="M 62 -82 C 86 -82 104 -74 102 -62 C 100 -52 80 -52 64 -66 Z"
              fill={furFill}
              stroke={ink}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
            {!chalkMode && (
              <path d="M 70 -73 C 84 -74 94 -69 92 -63 C 88 -59 76 -61 70 -67 Z" fill="#F0B1A8" />
            )}
          </g>

          {/* Main Head Shape — organically slightly wider & hand-sketched (NOT a sterile circle!) */}
          <path
            d="M 0 -116 C -44 -116 -70 -88 -69 -46 C -68 -8 -40 14 0 14 C 42 14 69 -8 68 -48 C 67 -88 43 -116 0 -116 Z"
            fill={furFill}
            stroke={ink}
            strokeWidth="4.0"
            strokeLinejoin="round"
          />
          {/* Secondary sketchy pencil double-line on jaw & cheek */}
          <path
            d="M -67 -34 C -64 1 -36 17 2 16 C 42 15 68 -4 69 -40"
            fill="none"
            stroke={inkSoft}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Left cheek cow spots */}
          {!chalkMode && (
            <g fill="#45423E" opacity={0.9}>
              <path d="M -67 -54 C -56 -52 -52 -36 -58 -24 C -66 -26 -69 -40 -67 -54 Z" />
              <circle cx="-54" cy="-12" r="4.5" />
            </g>
          )}

          {/* Right-Eye Dark Charcoal-Hatched Cow Patch (EXACT 1C character!) */}
          <g>
            <path
              d="M 10 -94 C 24 -105 49 -98 55 -77 C 60 -56 46 -42 26 -44 C 10 -46 3 -64 6 -82 C 7 -88 8 -92 10 -94 Z"
              fill={patchFill}
              stroke={ink}
              strokeWidth="2.6"
            />
            {/* Rough diagonal charcoal pencil strokes inside eye patch */}
            <g stroke={ink} strokeWidth="1.9" strokeLinecap="round" opacity={0.58}>
              <path d="M 14 -88 L 36 -96 M 10 -77 L 48 -90 M 10 -66 L 52 -80 M 14 -55 L 52 -68 M 24 -47 L 48 -56" />
            </g>
          </g>

          {/* Messy Scribbled Curly Dark Hair Tuft on Top (1C signature!) */}
          <g>
            <path
              d="M -24 -108 C -30 -122 -14 -130 -6 -120 C -2 -136 18 -134 18 -118 C 30 -124 34 -106 20 -100 C 12 -94 -8 -94 -18 -100 C -24 -102 -26 -105 -24 -108 Z"
              fill={chalkMode ? "none" : "#34312E"}
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Loose hand-drawn curly spiral scribbles inside hair tuft */}
            <path
              d="M -14 -111 C -18 -119 -6 -121 -8 -111 C -10 -105 2 -106 3 -116 C 4 -125 14 -124 12 -113 C 10 -104 20 -105 21 -112"
              fill="none"
              stroke={chalkMode ? ink : "#151412"}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Rosy Wax-Crayon Cheek Blushes */}
          {!chalkMode && (
            <g opacity={0.72}>
              <ellipse cx="-44" cy="-35" rx="10" ry="5" fill="#F0A59D" transform="rotate(-6 -44 -35)" />
              <path d="M -51 -34 L -44 -38 M -46 -32 L -38 -37" stroke="#DF8177" strokeWidth="1.7" strokeLinecap="round" />
              <ellipse cx="47" cy="-37" rx="9.5" ry="4.8" fill="#F0A59D" transform="rotate(5 47 -37)" />
              <path d="M 41 -36 L 48 -40 M 46 -34 L 53 -39" stroke="#DF8177" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          )}

          {/* Expressive Eyes & Eyebrows */}
          {renderEyesAndBrows()}

          {/* Slightly Quirky Hand-Sketched Wire-Rimmed Round Glasses */}
          <g fill="none" stroke={ink} strokeLinecap="round">
            {/* Left lens (slightly hand-wobbled) */}
            <path
              d="M -26 -84 C -13 -84 -5 -75 -5 -63 C -5 -51 -14 -43 -26 -43 C -38 -43 -46 -52 -46 -64 C -46 -76 -38 -84 -26 -84 Z"
              strokeWidth="3.2"
            />
            <path
              d="M -25 -85 C -12 -85 -4 -76 -4 -63 C -4 -50 -14 -42 -26 -42"
              strokeWidth="1.3"
              opacity={0.45}
            />
            {/* Right lens */}
            <path
              d="M 27 -86 C 39 -86 47 -77 47 -65 C 47 -53 39 -45 27 -45 C 15 -45 7 -54 7 -66 C 7 -78 15 -86 27 -86 Z"
              strokeWidth="3.2"
            />
            {/* Bridge + temples */}
            <path d="M -5 -65 Q 1 -71 7 -66" strokeWidth="3.0" />
            <path d="M -46 -65 L -65 -70 M 47 -67 L 64 -75" strokeWidth="2.8" />
          </g>

          {/* Broad Cute Pink Wax-Pencil Hatched Snout! */}
          <g>
            {/* Off-register soft pink wash */}
            {!chalkMode && (
              <path
                d="M 1 -43 C -26 -43 -41 -31 -40 -14 C -39 3 -22 10 1 10 C 24 10 41 2 41 -15 C 41 -32 27 -43 1 -43 Z"
                fill={snoutFill}
                transform="translate(1.8, 1.5)"
              />
            )}
            {/* Diagonal pink wax-pencil hatching across snout */}
            <clipPath id="snout-hatch-clip">
              <path d="M 0 -44 C -27 -44 -42 -32 -41 -15 C -40 2 -23 9 0 9 C 23 9 40 1 40 -16 C 40 -33 26 -44 0 -44 Z" />
            </clipPath>
            <g clipPath="url(#snout-hatch-clip)" stroke={snoutHatch} strokeWidth="2.2" strokeLinecap="round" opacity={0.55}>
              <path d="M -44 -24 L -18 -44 M -42 -10 L -2 -42 M -36 4 L 14 -40 M -22 10 L 30 -36 M -4 10 L 40 -26 M 14 9 L 42 -14" />
            </g>
            {/* Crisp double-sketched snout ink border */}
            <path
              d="M 0 -44 C -27 -44 -42 -32 -41 -15 C -40 2 -23 9 0 9 C 23 9 40 1 40 -16 C 40 -33 26 -44 0 -44 Z"
              fill="none"
              stroke={ink}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M -38 -12 C -36 4 -18 11 2 10 C 24 9 39 1 41 -14"
              fill="none"
              stroke={inkSoft}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Cute slanted ink nostrils */}
            <ellipse cx="-14" cy="-27" rx="4.2" ry="3.1" fill={ink} transform="rotate(-18 -14 -27)" />
            <ellipse cx="15" cy="-28" rx="4.2" ry="3.1" fill={ink} transform="rotate(18 15 -28)" />
            {/* 30fps Lip-Sync Mouth */}
            {renderMouth()}
          </g>

          {/* Floating hand-inked emotion sticker */}
          {renderSticker()}
        </g>

        {/* 7. MUSTARD BOW TIE cleanly masking neck seam! */}
        <g transform="translate(0, 15) rotate(-2)">
          <path
            d="M -4 -2 L -24 -12 C -28 -5 -28 6 -23 13 L -4 4 Z"
            fill={bowtieFill}
            stroke={ink}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 4 -2 L 24 -12 C 28 -5 28 6 23 13 L 4 4 Z"
            fill={bowtieFill}
            stroke={ink}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M -18 -4 L -9 0 M 18 -4 L 9 0" stroke={ink} strokeWidth="2.0" strokeLinecap="round" />
          <rect x="-6.5" y="-6" width="13" height="13" rx="4" fill={bowtieFill} stroke={ink} strokeWidth="3.2" />
        </g>

        {/* 8. Optional crisp hand-drawn floating prop */}
        {renderProp(prop, chalkMode, ink)}
      </g>
    </g>
  );

  // Closeup bust mode — signature blush halo + dashed circle + golden sunburst rays!
  if (closeup) {
    return (
      <svg width={520} height={470} viewBox="-195 -185 390 345" style={{ overflow: "visible" }}>
        <circle
          cx="0"
          cy="-28"
          r="138"
          fill="#F5E1D6"
          stroke="#C2B8A9"
          strokeWidth="3.2"
          strokeDasharray="11 10"
        />
        <g stroke="#EBB12E" strokeWidth="5.4" strokeLinecap="round">
          {[-125, -90, -52, -16, 18, 55, 130, 165, 200].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={Math.cos(rad) * 146}
                y1={-28 + Math.sin(rad) * 146}
                x2={Math.cos(rad) * 172}
                y2={-28 + Math.sin(rad) * 172}
              />
            );
          })}
        </g>
        <clipPath id="closeup-bust-clip">
          <rect x="-190" y="-185" width="380" height="275" />
        </clipPath>
        <g clipPath="url(#closeup-bust-clip)" transform="scale(1.16) translate(0, 16)">
          {bullSvg}
        </g>
      </svg>
    );
  }

  // Native Cutaway PiP Badge (196x196 circle)
  if (pip) {
    return (
      <div
        style={{
          width: 196,
          height: 196,
          borderRadius: "50%",
          backgroundColor: PALETTE.card,
          border: `3.4px solid ${PALETTE.ink}`,
          boxShadow: "4px 5px 0 rgba(35,33,31,0.18)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 7,
            borderRadius: "50%",
            border: "2px dashed rgba(212,82,67,0.55)",
            pointerEvents: "none",
          }}
        />
        <svg width={182} height={182} viewBox="-126 -152 252 240">
          {bullSvg}
        </svg>
      </div>
    );
  }

  // Standard Full-Body Standing Model (100% crisp SVG at any zoom!)
  return (
    <svg
      width={Math.round(335 * scale)}
      height={Math.round(355 * scale)}
      viewBox="-155 -168 310 340"
      style={{ overflow: "visible" }}
    >
      {bullSvg}
    </svg>
  );
};
