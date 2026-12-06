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

const renderProp = (prop: BullProp, chalkMode: boolean) => {
  const stroke = chalkMode ? PALETTE.chalkStroke : "#1E1D1B";
  switch (prop) {
    case "coffee":
      return (
        <g transform="translate(94, 48)">
          <rect
            x="-15"
            y="-14"
            width="30"
            height="32"
            rx="5"
            fill={chalkMode ? "none" : "#EBB334"}
            stroke={stroke}
            strokeWidth="3.8"
          />
          <path
            d="M 15 -7 Q 27 -7 27 2 Q 27 11 15 11"
            fill="none"
            stroke={stroke}
            strokeWidth="3.8"
          />
          <path
            d="M -6 -24 Q -2 -33 -6 -40 M 5 -22 Q 9 -31 5 -39"
            fill="none"
            stroke={chalkMode ? PALETTE.chalkStroke : "#7A746B"}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      );
    case "lightbulb":
      return (
        <g transform="translate(94, 24)">
          <path
            d="M 0 -24 C -15 -24 -19 -8 -11 3 C -8 7 -7 11 -7 15 L 7 15 C 7 11 8 7 11 3 C 19 -8 15 -24 0 -24 Z"
            fill={chalkMode ? "none" : "#F6C945"}
            stroke={stroke}
            strokeWidth="3.5"
          />
          <rect x="-6" y="15" width="12" height="7" rx="2" fill={stroke} />
          <g stroke={PALETTE.coral} strokeWidth="3" strokeLinecap="round">
            <line x1="0" y1="-36" x2="0" y2="-29" />
            <line x1="-24" y1="-24" x2="-18" y2="-19" />
            <line x1="24" y1="-24" x2="18" y2="-19" />
            <line x1="-27" y1="-4" x2="-20" y2="-4" />
            <line x1="27" y1="-4" x2="20" y2="-4" />
          </g>
        </g>
      );
    case "clipboard":
      return (
        <g transform="translate(94, 34) rotate(-6)">
          <rect
            x="-17"
            y="-22"
            width="34"
            height="44"
            rx="4"
            fill={chalkMode ? "none" : "#FCFBF7"}
            stroke={stroke}
            strokeWidth="3.5"
          />
          <rect
            x="-8"
            y="-26"
            width="16"
            height="8"
            rx="2"
            fill={chalkMode ? "none" : "#EBB334"}
            stroke={stroke}
            strokeWidth="2.6"
          />
          <line x1="-10" y1="-8" x2="10" y2="-8" stroke={stroke} strokeWidth="2.6" />
          <line x1="-10" y1="2" x2="10" y2="2" stroke={stroke} strokeWidth="2.6" />
          <line x1="-10" y1="12" x2="5" y2="12" stroke={stroke} strokeWidth="2.6" />
        </g>
      );
    case "brain":
      return (
        <g transform="translate(92, 34)">
          <path
            d="M -14 4 C -22 4 -22 -12 -11 -13 C -9 -22 9 -22 11 -13 C 22 -12 22 4 14 4 C 14 14 -14 14 -14 4 Z"
            fill={chalkMode ? "none" : "#F3A3AE"}
            stroke={stroke}
            strokeWidth="3.4"
          />
          <path
            d="M 0 -18 L 0 9 M -10 -4 Q -4 -8 0 -3 M 10 -4 Q 4 -8 0 -3"
            fill="none"
            stroke={stroke}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>
      );
    case "magnifying_glass":
      return (
        <g transform="translate(94, 28) rotate(12)">
          <circle
            cx="0"
            cy="-6"
            r="16"
            fill={chalkMode ? "none" : "#DDF0F4"}
            stroke={stroke}
            strokeWidth="3.8"
          />
          <line
            x1="11"
            y1="6"
            x2="23"
            y2="21"
            stroke={stroke}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
        </g>
      );
    case "stopwatch":
      return (
        <g transform="translate(92, 38)">
          <circle
            cx="0"
            cy="0"
            r="16"
            fill={chalkMode ? "none" : "#FCFBF7"}
            stroke={stroke}
            strokeWidth="3.5"
          />
          <line x1="0" y1="-16" x2="0" y2="-22" stroke={stroke} strokeWidth="3.5" />
          <line x1="-5" y1="-22" x2="5" y2="-22" stroke={stroke} strokeWidth="3.5" />
          <line x1="0" y1="0" x2="0" y2="-9" stroke={PALETTE.coral} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="0" y1="0" x2="7" y2="3" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "mic":
      return (
        <g transform="translate(92, 38) rotate(-14)">
          <rect x="-8" y="-22" width="16" height="24" rx="8" fill={chalkMode ? "none" : "#444"} stroke={stroke} strokeWidth="3.2" />
          <line x1="0" y1="2" x2="0" y2="18" stroke={stroke} strokeWidth="4" />
        </g>
      );
    case "rocket":
      return (
        <g transform="translate(92, 32) rotate(24)">
          <path d="M 0 -22 C 10 -10 10 8 8 16 L -8 16 C -10 8 -10 -10 0 -22 Z" fill={chalkMode ? "none" : "#FCFBF7"} stroke={stroke} strokeWidth="3.2" />
          <circle cx="0" cy="-2" r="4" fill={PALETTE.teal} />
          <path d="M -8 8 L -16 18 L -6 16 Z M 8 8 L 16 18 L 6 16 Z" fill={PALETTE.coral} stroke={stroke} strokeWidth="2.4" />
        </g>
      );
    default:
      return null;
  }
};

/**
 * Redrawn BullHost (v2.5) — Faithful hand-drawn proportions matching the approved
 * adorable dairy-bull mascot: soft pear/round head, expressive eyebrows above round
 * glasses, translucent right lens over the dark cow eye-patch, soft rounded-trapezoid
 * pink snout with angled nostrils, drooping organic ears, curved tapered golden horns,
 * fluffy 3-curl hair tuft, tailored teal sweater vest with puffy golden bowtie, and
 * organic spotted forearm + black hoof tip.
 */
export const BullHost: React.FC<BullHostProps> = ({
  mood,
  pose,
  prop = "none",
  outfit,
  lookAt = "audience",
  mouthOpen = 0,
  chalkMode = false,
  scale = 1,
  closeup = false,
  pip = false,
}) => {
  const frame = useCurrentFrame();
  const colors = OUTFITS[outfit] || OUTFITS.mind;

  // Living organic micro-motion
  const breathe = Math.sin(frame * 0.105) * 2.0;
  const headTilt = Math.sin(frame * 0.055) * 1.4;
  const earWiggle = Math.sin(frame * 0.22) * (2.2 + mouthOpen * 5.2);
  const tailWag = Math.sin(frame * 0.16) * (7 + mouthOpen * 8.5);
  const isBlinking = frame % 112 >= 108 && mood !== "shocked" && mood !== "excited";

  const gazeX = lookAt === "left" ? -3.0 : lookAt === "right" ? 3.0 : 0;
  const gazeY = lookAt === "up" ? -2.6 : lookAt === "down" ? 2.6 : 0;

  const stroke = chalkMode ? PALETTE.chalkStroke : "#1E1D1B";
  const headFill = chalkMode ? "rgba(255,255,255,0.04)" : "#FFFFFF";
  const snoutFill = chalkMode ? "rgba(247,187,181,0.22)" : "#F7BDB6";
  const hornFill = chalkMode ? "rgba(242,181,52,0.72)" : "#F2B634";
  const spotFill = chalkMode ? "rgba(200,205,215,0.28)" : "#2F2E2D";
  const hairFill = chalkMode ? "rgba(210,214,224,0.38)" : "#1F1E1D";
  const vestFill = chalkMode ? "rgba(62,126,132,0.45)" : colors.vest;

  // Expressive Eyebrows (key to warmth & cuteness!)
  const browsEl = (() => {
    const rightCol = chalkMode ? PALETTE.chalkStroke : "#1E1D1B";
    if (mood === "worried" || mood === "sad" || mood === "exhausted") {
      return (
        <g fill="none" strokeWidth="4.4" strokeLinecap="round">
          <path d="M -42 -60 Q -28 -68 -14 -64" stroke={stroke} />
          <path d="M 16 -64 Q 30 -68 44 -60" stroke={rightCol} />
        </g>
      );
    }
    if (mood === "skeptical" || mood === "thinking") {
      return (
        <g fill="none" strokeWidth="4.4" strokeLinecap="round">
          <path d="M -42 -62 Q -27 -68 -12 -63" stroke={stroke} />
          <path d="M 16 -68 Q 31 -76 46 -67" stroke={rightCol} />
        </g>
      );
    }
    if (mood === "angry") {
      return (
        <g fill="none" strokeWidth="4.8" strokeLinecap="round">
          <path d="M -42 -65 L -12 -57" stroke={stroke} />
          <path d="M 46 -65 L 16 -57" stroke={rightCol} />
        </g>
      );
    }
    if (mood === "excited" || mood === "shocked") {
      return (
        <g fill="none" strokeWidth="4.4" strokeLinecap="round">
          <path d="M -42 -66 Q -27 -76 -12 -67" stroke={stroke} />
          <path d="M 16 -67 Q 31 -76 46 -66" stroke={rightCol} />
        </g>
      );
    }
    // Warm gentle curious / neutral / confident brows (matches user reference!)
    return (
      <g fill="none" strokeWidth="4.5" strokeLinecap="round">
        <path d="M -42 -63 Q -27 -70 -12 -64" stroke={stroke} />
        <path d="M 16 -65 Q 31 -71 45 -64" stroke={rightCol} />
      </g>
    );
  })();

  // Mouth animation driven by 30fps RMS envelope
  const m = Math.max(0, Math.min(1, mouthOpen));
  const mouthEl = (() => {
    if (chalkMode || (m < 0.08 && (mood === "confident" || mood === "excited"))) {
      return (
        <path
          d="M -14 15 Q 0 28 14 15"
          fill="none"
          stroke={stroke}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      );
    }
    if (m < 0.08 && (mood === "sad" || mood === "worried" || mood === "exhausted")) {
      return (
        <path
          d="M -12 24 Q 0 16 12 24"
          fill="none"
          stroke={stroke}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      );
    }
    if (m < 0.08) {
      return (
        <path
          d="M -11 18 Q 0 25 11 18"
          fill="none"
          stroke={stroke}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      );
    }
    // Soft expressive talking oval (matches reference proportions — taller soft oval!)
    const rx = 8.5 + m * 5.0;
    const ry = 7.5 + m * 9.5;
    return (
      <g>
        <ellipse
          cx="0"
          cy="19"
          rx={rx}
          ry={ry}
          fill={chalkMode ? "rgba(255,255,255,0.24)" : "#4C1519"}
          stroke={stroke}
          strokeWidth="3.6"
        />
        {m > 0.25 && !chalkMode && (
          <ellipse
            cx="0"
            cy={19 + ry * 0.42}
            rx={rx * 0.56}
            ry={ry * 0.34}
            fill="#DF6B74"
          />
        )}
      </g>
    );
  })();

  // Emotion comic sticker near upper right/left of head
  const stickerEl = (() => {
    const bob = Math.sin(frame * 0.16) * 3;
    if (mood === "curious" || mood === "thinking" || mood === "skeptical") {
      return (
        <g transform={`translate(96, ${-98 + bob}) rotate(10)`}>
          <path
            d="M -9 -18 C -9 -31 15 -31 15 -15 C 15 -4 2 -2 2 7"
            fill="none"
            stroke="#F2B634"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M -9 -18 C -9 -31 15 -31 15 -15 C 15 -4 2 -2 2 7"
            fill="none"
            stroke={stroke}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="2" cy="19" r="5" fill="#F2B634" stroke={stroke} strokeWidth="2.4" />
        </g>
      );
    }
    if (mood === "shocked" || mood === "angry") {
      return (
        <g transform={`translate(-100, ${-94 + bob}) rotate(-18)`} stroke={PALETTE.coral} strokeWidth="6" strokeLinecap="round">
          <line x1="0" y1="-16" x2="0" y2="6" />
          <circle cx="0" cy="18" r="3.4" fill={PALETTE.coral} stroke="none" />
          <line x1="-18" y1="-6" x2="-12" y2="10" strokeWidth="4.2" />
          <line x1="16" y1="-10" x2="12" y2="8" strokeWidth="4.2" />
        </g>
      );
    }
    if (mood === "exhausted" || mood === "worried" || mood === "sad") {
      return (
        <g transform={`translate(-80, ${-104 + bob})`}>
          <path
            d="M 0 0 C 8 -8 18 2 10 12 C 0 22 -14 10 -8 -4 C -2 -16 18 -14 20 2"
            fill="none"
            stroke={PALETTE.coral}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 148 34 Q 156 46 150 54 Q 142 54 148 34 Z"
            fill="#88C8E8"
            stroke={stroke}
            strokeWidth="2.3"
          />
        </g>
      );
    }
    if (mood === "excited") {
      return (
        <g transform={`translate(98, ${-94 + bob})`}>
          <path
            d="M 0 -19 L 5 -5 L 19 0 L 5 5 L 0 19 L -5 5 L -19 0 L -5 -5 Z"
            fill="#F4B63A"
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>
      );
    }
    return null;
  })();

  // Organic cow arms with dark cow spot & rounded hoof tip (exact match to reference!)
  const armsEl = (() => {
    if (pose === "shrug") {
      return (
        <g>
          <g transform="translate(-62, 62) rotate(-26)">
            <path d="M 4 -11 L -40 -10 C -50 -10 -52 10 -40 10 L 4 11 Z" fill={headFill} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
            <ellipse cx="-20" cy="0" rx="5.5" ry="4" fill={spotFill} />
            <circle cx="-42" cy="0" r="9.5" fill={hairFill} stroke={stroke} strokeWidth="3.5" />
          </g>
          <g transform="translate(62, 62) rotate(26)">
            <path d="M -4 -11 L 40 -10 C 50 -10 52 10 40 10 L -4 11 Z" fill={headFill} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
            <ellipse cx="20" cy="0" rx="5.5" ry="4" fill={spotFill} />
            <circle cx="42" cy="0" r="9.5" fill={hairFill} stroke={stroke} strokeWidth="3.5" />
          </g>
        </g>
      );
    }
    if (pose === "think_chin") {
      return (
        <g>
          <g transform="translate(-60, 72) rotate(14)">
            <rect x="-11" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4.2" />
            <circle cx="0" cy="40" r="8.5" fill={hairFill} />
          </g>
          <path d="M 56 76 Q 78 58 26 26" fill="none" stroke={stroke} strokeWidth="21" strokeLinecap="round" />
          <path d="M 56 76 Q 78 58 26 26" fill="none" stroke={chalkMode ? PALETTE.chalkBg : "#FFFFFF"} strokeWidth="12.5" strokeLinecap="round" />
        </g>
      );
    }
    if (pose === "point_up" || pose === "hold_prop" || pose === "present" || pose === "point_side") {
      // Exact spotted upward-pointing cow arm from user's uploaded reference!
      return (
        <g>
          <g transform="translate(-60, 70) rotate(14)">
            <rect x="-11" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4.2" />
            <circle cx="0" cy="40" r="8.5" fill={hairFill} />
          </g>
          <g transform="translate(60, 82) rotate(-46)">
            <path
              d="M -8 -12 L 56 -11 C 66 -11 66 11 56 11 L -8 12 Z"
              fill={headFill}
              stroke={stroke}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <ellipse cx="26" cy="1" rx="6.5" ry="4.8" fill={spotFill} />
            <circle cx="56" cy="0" r="10.5" fill={hairFill} stroke={stroke} strokeWidth="3.5" />
          </g>
        </g>
      );
    }
    return (
      <g>
        <g transform="translate(-60, 68) rotate(16)">
          <rect x="-11" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4.2" />
          <circle cx="0" cy="40" r="8.5" fill={hairFill} />
        </g>
        <g transform="translate(60, 68) rotate(-16)">
          <rect x="-11" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4.2" />
          <circle cx="0" cy="40" r="8.5" fill={hairFill} />
        </g>
      </g>
    );
  })();

  const bullBodySvg = (
    <g transform={`translate(0, ${breathe})`} filter="url(#scribble-boil)">
      {/* Ground shadow (only in full body mode) */}
      {!closeup && !pip && (
        <ellipse
          cx="0"
          cy="164"
          rx="68"
          ry="9"
          fill={chalkMode ? "rgba(0,0,0,0.28)" : "rgba(35,33,31,0.14)"}
        />
      )}

      {/* Wagging cow tail */}
      {!closeup && !pip && (
        <g transform={`translate(-66, 112) rotate(${tailWag})`}>
          <path d="M 0 0 Q -34 -8 -28 -40" fill="none" stroke={stroke} strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="-28" cy="-46" rx="7.5" ry="11.5" fill={hairFill} stroke={stroke} strokeWidth="3.2" />
        </g>
      )}

      {/* Cute stubby cow legs & black hooves */}
      {!closeup && !pip && (
        <g transform="translate(0, 14)">
          <rect x="-38" y="120" width="24" height="28" rx="5" fill={headFill} stroke={stroke} strokeWidth="4.2" />
          <rect x="-38" y="135" width="24" height="13" rx="3" fill={hairFill} />
          <rect x="14" y="120" width="24" height="28" rx="5" fill={headFill} stroke={stroke} strokeWidth="4.2" />
          <rect x="14" y="135" width="24" height="13" rx="3" fill={hairFill} />
        </g>
      )}

      {/* Tailored Chubby Sweater Vest Body (positioned cleanly below chin so bowtie is 100% visible!) */}
      <g transform="translate(0, 14)">
        <path
          d="M -62 70 C -68 42 -42 36 0 36 C 42 36 68 42 62 70 C 74 106 58 134 0 134 C -58 134 -74 106 -62 70 Z"
          fill={vestFill}
          stroke={stroke}
          strokeWidth="4.8"
          strokeLinejoin="round"
        />
        {/* Dashed knitted hem */}
        <path
          d="M -52 116 Q 0 125 52 116"
          fill="none"
          stroke={chalkMode ? PALETTE.chalkStroke : colors.vestShadow}
          strokeWidth="3.4"
          strokeDasharray="8 6"
        />
        {/* Crisp white shirt V-collar */}
        <path
          d="M -24 38 L 0 68 L 24 38 Z"
          fill={chalkMode ? "none" : "#FFFFFF"}
          stroke={stroke}
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Puffy cute golden bowtie — 100% unobstructed below chin! */}
        <g transform="translate(0, 50)">
          <path
            d="M -3 0 L -25 -12 C -29 -4 -29 4 -25 12 Z"
            fill={colors.bowtie}
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path
            d="M 3 0 L 25 -12 C 29 -4 29 4 25 12 Z"
            fill={colors.bowtie}
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="7.5" fill={colors.bowtie} stroke={stroke} strokeWidth="3.8" />
        </g>
      </g>

      {/* Arms & Props */}
      <g transform="translate(0, 12)">
        {!pip && armsEl}
        {!pip && prop !== "none" && renderProp(prop, chalkMode)}
      </g>

      {/* Head Group with Gentle Tilt */}
      <g transform={`rotate(${headTilt * 0.45})`}>
        {/* Organic Gently Drooping Ears */}
        <g transform={`translate(-76, -24) rotate(${-6 + earWiggle})`}>
          <path
            d="M 2 -8 C -20 -15 -42 -5 -44 7 C -45 18 -22 22 2 10 Z"
            fill={spotFill}
            stroke={stroke}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
        </g>
        <g transform={`translate(76, -25) rotate(${6 - earWiggle})`}>
          <path
            d="M -2 -8 C 20 -15 41 -6 43 6 C 44 17 22 20 -2 9 Z"
            fill={headFill}
            stroke={stroke}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          <path
            d="M 6 -2 C 19 -6 31 -1 32 5 C 32 10 19 12 6 5 Z"
            fill={snoutFill}
          />
        </g>

        {/* Curved Tapered Golden Horns (exact graceful inward curve!) */}
        <path
          d="M -52 -82 C -70 -100 -74 -128 -60 -142 C -46 -130 -38 -110 -33 -92 Z"
          fill={hornFill}
          stroke={stroke}
          strokeWidth="4.8"
          strokeLinejoin="round"
        />
        <path
          d="M 52 -82 C 70 -100 74 -128 60 -142 C 46 -130 38 -110 33 -92 Z"
          fill={hornFill}
          stroke={stroke}
          strokeWidth="4.8"
          strokeLinejoin="round"
        />

        {/* Fluffy 3-Curl Hair Tuft */}
        <path
          d="M -28 -95 C -31 -114 -12 -120 -4 -105 C 2 -124 22 -120 20 -103 C 31 -111 36 -96 24 -89 C 8 -86 -12 -86 -28 -95 Z"
          fill={hairFill}
          stroke={stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Soft Chubby Pear-Round Dairy Bull Head */}
        <path
          d="M -68 -60 C -74 -92 -40 -102 0 -102 C 40 -102 74 -92 68 -60 C 83 -28 80 20 56 40 C 34 55 -34 55 -56 40 C -80 20 -83 -28 -68 -60 Z"
          fill={headFill}
          stroke={stroke}
          strokeWidth="5.2"
          strokeLinejoin="round"
        />

        {/* Cow Spots on Head (matching user reference — keeps right eyebrow crisp & legible!) */}
        <path
          d="M 10 -66 C 36 -74 68 -58 65 -32 C 62 -8 34 -4 16 -16 C 2 -26 2 -58 10 -66 Z"
          fill={spotFill}
        />
        <path
          d="M -69 -4 C -56 -12 -50 6 -58 20 C -65 25 -74 12 -69 -4 Z"
          fill={spotFill}
        />

        {/* Expressive Eyebrows */}
        <g transform="translate(0, -6)">{browsEl}</g>

        {/* Round Nerd Glasses & Expressive Eyes */}
        <g>
          {/* Left lens */}
          <circle cx="-27" cy="-37" r="23.5" fill={chalkMode ? "none" : "#FFFFFF"} stroke={stroke} strokeWidth="4.6" />
          {/* Right lens (translucent glass over dark eye-patch!) */}
          <circle
            cx="29"
            cy="-37"
            r="23.5"
            fill={chalkMode ? "none" : "rgba(235,238,242,0.22)"}
            stroke={stroke}
            strokeWidth="4.6"
          />
          {/* Curved glasses bridge & temples */}
          <path d="M -3 -37 Q 1 -43 5 -37" fill="none" stroke={stroke} strokeWidth="4.6" strokeLinecap="round" />
          <line x1="-50" y1="-38" x2="-74" y2="-40" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <line x1="52" y1="-38" x2="74" y2="-40" stroke={stroke} strokeWidth="4" strokeLinecap="round" />

          {/* Eyes inside glasses */}
          {isBlinking || mood === "confident" ? (
            <g fill="none" strokeWidth="4.4" strokeLinecap="round">
              <path d="M -38 -36 Q -27 -47 -16 -36" stroke={stroke} />
              <path d="M 18 -36 Q 29 -47 40 -36" stroke={chalkMode ? PALETTE.chalkStroke : "#FFFFFF"} />
            </g>
          ) : (
            <g>
              {/* Left eye: soft friendly nerd concentric ring + bright pupil */}
              <circle cx={-27 + gazeX} cy={-37 + gazeY} r="13.5" fill="none" stroke={stroke} strokeWidth="3.6" />
              <circle cx={-27 + gazeX} cy={-37 + gazeY} r="5.2" fill={stroke} />
              {!chalkMode && <circle cx={-25 + gazeX} cy={-39 + gazeY} r="1.8" fill="#FFFFFF" />}

              {/* Right eye on dark cow patch: warm white eyeball + dark pupil */}
              <circle cx={29 + gazeX} cy={-37 + gazeY} r="13" fill="#FFFFFF" stroke={stroke} strokeWidth="2.8" />
              <circle cx={29 + gazeX} cy={-37 + gazeY} r="5.4" fill={stroke} />
              {!chalkMode && <circle cx={31 + gazeX} cy={-39 + gazeY} r="1.9" fill="#FFFFFF" />}
            </g>
          )}
        </g>

        {/* Soft Rounded-Trapezoid Pink Snout (EXACT match to reference!) */}
        <g transform="translate(0, -1)">
          <path
            d="M -45 -8 C -46 -17 46 -17 45 -8 C 48 16 40 44 0 46 C -40 44 -48 16 -45 -8 Z"
            fill={snoutFill}
            stroke={stroke}
            strokeWidth="4.6"
            strokeLinejoin="round"
          />
          {/* Cute slightly slanted organic nostrils */}
          <ellipse cx="-18" cy="3" rx="5.2" ry="3.8" fill={stroke} transform="rotate(-16 -18 3)" />
          <ellipse cx="18" cy="3" rx="5.2" ry="3.8" fill={stroke} transform="rotate(16 18 3)" />
          {/* Lip-sync Mouth */}
          {mouthEl}
        </g>

        {/* Emotion Sticker */}
        {stickerEl}
      </g>
    </g>
  );

  // Closeup bust mode — EXACT match to user's uploaded reference crop!
  if (closeup) {
    return (
      <svg width={520} height={470} viewBox="-190 -185 380 345" style={{ overflow: "visible" }}>
        {/* Soft blush halo + dashed outline + golden sunburst ticks */}
        <circle
          cx="0"
          cy="-26"
          r="134"
          fill="#F5E1D6"
          stroke="#C2B8A9"
          strokeWidth="3.2"
          strokeDasharray="11 10"
        />
        <g stroke="#EBB12E" strokeWidth="5.2" strokeLinecap="round">
          {[-125, -90, -52, -16, 18, 55, 130, 165, 200].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={Math.cos(rad) * 142}
                y1={-26 + Math.sin(rad) * 142}
                x2={Math.cos(rad) * 168}
                y2={-26 + Math.sin(rad) * 168}
              />
            );
          })}
        </g>
        <clipPath id="closeup-clip">
          <rect x="-185" y="-185" width="370" height="282" />
        </clipPath>
        <g clipPath="url(#closeup-clip)" transform="scale(1.12) translate(0, 8)">
          {bullBodySvg}
        </g>
      </svg>
    );
  }

  // Native Cutaway PiP Badge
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
        <svg width={182} height={182} viewBox="-128 -142 256 244">
          {bullBodySvg}
        </svg>
      </div>
    );
  }

  return (
    <svg
      width={340 * scale}
      height={340 * scale}
      viewBox="-155 -158 310 342"
      style={{ overflow: "visible" }}
    >
      {bullBodySvg}
    </svg>
  );
};
