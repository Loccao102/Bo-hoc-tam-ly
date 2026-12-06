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
  const stroke = chalkMode ? PALETTE.chalkStroke : PALETTE.ink;
  switch (prop) {
    case "coffee":
      return (
        <g transform="translate(86, 46)">
          <rect
            x="-15"
            y="-14"
            width="30"
            height="32"
            rx="4"
            fill={chalkMode ? "none" : "#EAB132"}
            stroke={stroke}
            strokeWidth="3.5"
          />
          <path
            d="M 15 -7 Q 26 -7 26 2 Q 26 11 15 11"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
          />
          <path
            d="M -6 -24 Q -2 -32 -6 -39 M 5 -22 Q 9 -30 5 -38"
            fill="none"
            stroke={chalkMode ? PALETTE.chalkStroke : "#7A746B"}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      );
    case "lightbulb":
      return (
        <g transform="translate(88, 34)">
          <path
            d="M 0 -22 C -14 -22 -18 -8 -11 2 C -8 6 -7 10 -7 14 L 7 14 C 7 10 8 6 11 2 C 18 -8 14 -22 0 -22 Z"
            fill={chalkMode ? "none" : "#F6C945"}
            stroke={stroke}
            strokeWidth="3.2"
          />
          <rect x="-6" y="14" width="12" height="7" rx="2" fill={stroke} />
          <g stroke={PALETTE.coral} strokeWidth="2.8" strokeLinecap="round">
            <line x1="0" y1="-34" x2="0" y2="-28" />
            <line x1="-22" y1="-22" x2="-17" y2="-18" />
            <line x1="22" y1="-22" x2="17" y2="-18" />
            <line x1="-26" y1="-4" x2="-20" y2="-4" />
            <line x1="26" y1="-4" x2="20" y2="-4" />
          </g>
        </g>
      );
    case "clipboard":
      return (
        <g transform="translate(84, 34) rotate(-6)">
          <rect
            x="-17"
            y="-22"
            width="34"
            height="44"
            rx="4"
            fill={chalkMode ? "none" : "#FCFBF7"}
            stroke={stroke}
            strokeWidth="3.2"
          />
          <rect
            x="-8"
            y="-26"
            width="16"
            height="8"
            rx="2"
            fill={chalkMode ? "none" : "#E8B130"}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <line x1="-10" y1="-8" x2="10" y2="-8" stroke={stroke} strokeWidth="2.5" />
          <line x1="-10" y1="2" x2="10" y2="2" stroke={stroke} strokeWidth="2.5" />
          <line x1="-10" y1="12" x2="5" y2="12" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    case "brain":
      return (
        <g transform="translate(86, 40)">
          <path
            d="M -14 4 C -22 4 -22 -12 -11 -13 C -9 -22 9 -22 11 -13 C 22 -12 22 4 14 4 C 14 14 -14 14 -14 4 Z"
            fill={chalkMode ? "none" : "#F3A3AE"}
            stroke={stroke}
            strokeWidth="3.2"
          />
          <path
            d="M 0 -18 L 0 9 M -10 -4 Q -4 -8 0 -3 M 10 -4 Q 4 -8 0 -3"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      );
    case "magnifying_glass":
      return (
        <g transform="translate(86, 36) rotate(12)">
          <circle
            cx="0"
            cy="-6"
            r="15"
            fill={chalkMode ? "none" : "#DDF0F4"}
            stroke={stroke}
            strokeWidth="3.5"
          />
          <line x1="10" y1="6" x2="22" y2="20" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "stopwatch":
      return (
        <g transform="translate(86, 42)">
          <circle
            cx="0"
            cy="0"
            r="16"
            fill={chalkMode ? "none" : "#FCFBF7"}
            stroke={stroke}
            strokeWidth="3.2"
          />
          <line x1="0" y1="-16" x2="0" y2="-22" stroke={stroke} strokeWidth="3.5" />
          <line x1="-5" y1="-22" x2="5" y2="-22" stroke={stroke} strokeWidth="3.5" />
          <line x1="0" y1="0" x2="0" y2="-9" stroke={PALETTE.coral} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="0" y1="0" x2="7" y2="3" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "mic":
      return (
        <g transform="translate(84, 42) rotate(-14)">
          <rect x="-8" y="-22" width="16" height="24" rx="8" fill={chalkMode ? "none" : "#444"} stroke={stroke} strokeWidth="3" />
          <line x1="0" y1="2" x2="0" y2="18" stroke={stroke} strokeWidth="4" />
        </g>
      );
    case "rocket":
      return (
        <g transform="translate(86, 36) rotate(24)">
          <path d="M 0 -22 C 10 -10 10 8 8 16 L -8 16 C -10 8 -10 -10 0 -22 Z" fill={chalkMode ? "none" : "#FCFBF7"} stroke={stroke} strokeWidth="3" />
          <circle cx="0" cy="-2" r="4" fill={PALETTE.teal} />
          <path d="M -8 8 L -16 18 L -6 16 Z M 8 8 L 16 18 L 6 16 Z" fill={PALETTE.coral} stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    default:
      return null;
  }
};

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
  const colors = OUTFITS[outfit];

  // Living micro-motion
  const breathe = Math.sin(frame * 0.11) * 2.2;
  const earWiggle = Math.sin(frame * 0.25) * (2.5 + mouthOpen * 6);
  const tailWag = Math.sin(frame * 0.17) * (8 + mouthOpen * 9);
  const isBlinking = frame % 115 >= 111 && mood !== "shocked" && mood !== "excited";

  // Eye gaze shift
  const gazeX = lookAt === "left" ? -3.5 : lookAt === "right" ? 3.5 : 0;
  const gazeY = lookAt === "up" ? -3 : lookAt === "down" ? 3 : 0;

  const stroke = chalkMode ? PALETTE.chalkStroke : PALETTE.ink;
  const headFill = chalkMode ? "rgba(255,255,255,0.04)" : "#FFFFFF";
  const snoutFill = chalkMode ? "rgba(248,184,184,0.22)" : "#F8B8B8";
  const hornFill = chalkMode ? "rgba(242,184,48,0.68)" : "#F2B830";
  const spotFill = chalkMode ? "rgba(200,205,215,0.28)" : "#2D2A28";
  const vestFill = chalkMode ? "rgba(71,111,149,0.42)" : colors.vest;

  // Mouth animation driven by 30fps RMS envelope
  const m = Math.max(0, Math.min(1, mouthOpen));
  const mouthEl = (() => {
    if (chalkMode || (m < 0.08 && (mood === "confident" || mood === "excited"))) {
      return (
        <path
          d="M -14 14 Q 0 26 14 14"
          fill="none"
          stroke={stroke}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      );
    }
    if (m < 0.08 && (mood === "sad" || mood === "worried" || mood === "exhausted")) {
      return (
        <path
          d="M -12 22 Q 0 14 12 22"
          fill="none"
          stroke={stroke}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      );
    }
    if (m < 0.08) {
      return (
        <path
          d="M -11 17 Q 0 23 11 17"
          fill="none"
          stroke={stroke}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      );
    }
    // Talking mouth (oval / D-shape proportional to m)
    const rx = 10 + m * 6;
    const ry = 6 + m * 11;
    return (
      <g>
        <ellipse
          cx="0"
          cy="17"
          rx={rx}
          ry={ry}
          fill={chalkMode ? "rgba(255,255,255,0.25)" : "#4A181B"}
          stroke={stroke}
          strokeWidth="3.2"
        />
        {m > 0.35 && !chalkMode && (
          <ellipse cx="0" cy={17 + ry * 0.45} rx={rx * 0.55} ry={ry * 0.32} fill="#E5727B" />
        )}
      </g>
    );
  })();

  // Emotion comic sticker near upper right/left of head
  const stickerEl = (() => {
    const bob = Math.sin(frame * 0.18) * 3;
    if (mood === "curious" || mood === "thinking" || mood === "skeptical") {
      return (
        <g transform={`translate(92, ${-98 + bob}) rotate(10)`}>
          <path
            d="M -8 -16 C -8 -28 14 -28 14 -14 C 14 -4 2 -2 2 6"
            fill="none"
            stroke="#DF9E23"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M -8 -16 C -8 -28 14 -28 14 -14 C 14 -4 2 -2 2 6"
            fill="none"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="2" cy="17" r="4.5" fill="#DF9E23" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    }
    if (mood === "shocked" || mood === "angry") {
      return (
        <g transform={`translate(-96, ${-92 + bob}) rotate(-18)`} stroke={PALETTE.coral} strokeWidth="6" strokeLinecap="round">
          <line x1="0" y1="-16" x2="0" y2="6" />
          <circle cx="0" cy="18" r="3.2" fill={PALETTE.coral} stroke="none" />
          <line x1="-18" y1="-6" x2="-12" y2="10" strokeWidth="4.2" />
          <line x1="16" y1="-10" x2="12" y2="8" strokeWidth="4.2" />
        </g>
      );
    }
    if (mood === "exhausted" || mood === "worried" || mood === "sad") {
      return (
        <g transform={`translate(-76, ${-102 + bob})`}>
          <path
            d="M 0 0 C 8 -8 18 2 10 12 C 0 22 -14 10 -8 -4 C -2 -16 18 -14 20 2"
            fill="none"
            stroke={PALETTE.coral}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 142 36 Q 150 48 144 56 Q 136 56 142 36 Z"
            fill="#88C8E8"
            stroke={stroke}
            strokeWidth="2.2"
          />
        </g>
      );
    }
    if (mood === "excited") {
      return (
        <g transform={`translate(94, ${-94 + bob})`}>
          <path
            d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z"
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

  // Arms based on pose
  const armsEl = (() => {
    if (pose === "shrug") {
      return (
        <g>
          {/* Left arm out */}
          <g transform="translate(-62, 58) rotate(-28)">
            <rect x="-46" y="-11" width="52" height="22" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
            <circle cx="-38" cy="0" r="8" fill={spotFill} />
          </g>
          {/* Right arm out */}
          <g transform="translate(62, 58) rotate(28)">
            <rect x="-6" y="-11" width="52" height="22" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
            <circle cx="38" cy="0" r="8" fill={spotFill} />
          </g>
        </g>
      );
    }
    if (pose === "think_chin") {
      return (
        <g>
          <g transform="translate(-58, 72) rotate(14)">
            <rect x="-12" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
          </g>
          {/* Right arm raised to chin */}
          <path
            d="M 56 76 Q 76 58 26 24"
            fill="none"
            stroke={stroke}
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M 56 76 Q 76 58 26 24"
            fill="none"
            stroke={chalkMode ? PALETTE.chalkBg : "#FFFFFF"}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>
      );
    }
    if (pose === "point_up" || pose === "hold_prop" || pose === "present") {
      return (
        <g>
          <g transform="translate(-60, 68) rotate(12)">
            <rect x="-10" y="0" width="22" height="42" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
          </g>
          {/* Right arm lifted holding prop or pointing */}
          <g transform="translate(56, 66) rotate(-38)">
            <rect x="-6" y="-11" width="56" height="22" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
            <circle cx="42" cy="0" r="8" fill={spotFill} />
          </g>
        </g>
      );
    }
    return (
      <g>
        <g transform="translate(-60, 66) rotate(16)">
          <rect x="-10" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
        </g>
        <g transform="translate(60, 66) rotate(-16)">
          <rect x="-12" y="0" width="22" height="44" rx="11" fill={headFill} stroke={stroke} strokeWidth="4" />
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
          cy="146"
          rx="68"
          ry="9"
          fill={chalkMode ? "rgba(0,0,0,0.28)" : "rgba(35,33,31,0.14)"}
        />
      )}

      {/* Wagging cow tail */}
      {!closeup && !pip && (
        <g transform={`translate(-66, 98) rotate(${tailWag})`}>
          <path
            d="M 0 0 Q -34 -8 -28 -40"
            fill="none"
            stroke={stroke}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <ellipse cx="-28" cy="-46" rx="7" ry="11" fill={spotFill} stroke={stroke} strokeWidth="3" />
        </g>
      )}

      {/* Legs & Hooves */}
      {!closeup && !pip && (
        <g>
          <rect x="-38" y="118" width="24" height="26" rx="4" fill={headFill} stroke={stroke} strokeWidth="4" />
          <rect x="-38" y="132" width="24" height="12" rx="2" fill={spotFill} />
          <rect x="14" y="118" width="24" height="26" rx="4" fill={headFill} stroke={stroke} strokeWidth="4" />
          <rect x="14" y="132" width="24" height="12" rx="2" fill={spotFill} />
        </g>
      )}

      {/* Chubby Sweater Vest Body (with slight zine off-register fill!) */}
      <g>
        <ellipse cx="4" cy="86" rx="68" ry="54" fill={vestFill} opacity={0.94} />
        <ellipse cx="0" cy="84" rx="68" ry="54" fill="none" stroke={stroke} strokeWidth="4.5" />
        {/* Dashed knitted hem */}
        <path
          d="M -54 114 Q 0 122 54 114"
          fill="none"
          stroke={chalkMode ? PALETTE.chalkStroke : colors.vestShadow}
          strokeWidth="3.2"
          strokeDasharray="8 6"
        />
        {/* White collar triangle + bowtie */}
        <polygon points="-18,34 18,34 0,58" fill={chalkMode ? "none" : "#FFFFFF"} stroke={stroke} strokeWidth="3.2" />
        <g transform="translate(0, 42)">
          <polygon points="0,0 -20,-10 -20,10" fill={colors.bowtie} stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <polygon points="0,0 20,-10 20,10" fill={colors.bowtie} stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="6" fill={colors.bowtie} stroke={stroke} strokeWidth="3.2" />
        </g>
      </g>

      {/* Arms */}
      {!pip && armsEl}
      {!pip && prop !== "none" && renderProp(prop, chalkMode)}

      {/* Ears */}
      <g transform={`translate(-76, -36) rotate(${-10 + earWiggle})`}>
        <ellipse cx="-16" cy="0" rx="22" ry="12" fill={spotFill} stroke={stroke} strokeWidth="4.2" />
      </g>
      <g transform={`translate(76, -36) rotate(${10 - earWiggle})`}>
        <ellipse cx="16" cy="0" rx="22" ry="12" fill={headFill} stroke={stroke} strokeWidth="4.2" />
        <ellipse cx="16" cy="2" rx="12" ry="6" fill={snoutFill} />
      </g>

      {/* Curved Golden Horns */}
      <path
        d="M -50 -78 Q -68 -108 -54 -128 Q -38 -116 -34 -88 Z"
        fill={hornFill}
        stroke={stroke}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M 50 -78 Q 68 -108 54 -128 Q 38 -116 34 -88 Z"
        fill={hornFill}
        stroke={stroke}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Fluffy Hair Tuft */}
      <path
        d="M -26 -90 C -26 -108 -10 -112 -4 -98 C 2 -114 20 -110 18 -96 C 28 -102 34 -90 22 -84 Z"
        fill={spotFill}
        stroke={stroke}
        strokeWidth="3.5"
      />

      {/* Big Round Dairy Bull Head */}
      <ellipse cx="0" cy="-32" rx="78" ry="68" fill={headFill} stroke={stroke} strokeWidth="4.8" />

      {/* Cow Spots on Head */}
      <path
        d="M 6 -74 C 34 -80 62 -60 56 -32 C 50 -10 20 -10 12 -26 C 4 -42 -4 -68 6 -74 Z"
        fill={spotFill}
      />
      <ellipse cx="-58" cy="-8" rx="11" ry="16" fill={spotFill} transform="rotate(-14 -58 -8)" />

      {/* Nerd Glasses & Eyes */}
      <g>
        {/* Left lens */}
        <circle cx="-26" cy="-36" r="22" fill={chalkMode ? "none" : "#FFFFFF"} stroke={stroke} strokeWidth="4.2" />
        {/* Right lens */}
        <circle cx="28" cy="-36" r="22" fill="none" stroke={stroke} strokeWidth="4.2" />
        {/* Bridge & temples */}
        <line x1="-4" y1="-36" x2="6" y2="-36" stroke={stroke} strokeWidth="4.2" />
        <line x1="-48" y1="-36" x2="-74" y2="-38" stroke={stroke} strokeWidth="3.5" />
        <line x1="50" y1="-36" x2="74" y2="-38" stroke={stroke} strokeWidth="3.5" />

        {/* Eyes inside glasses */}
        {isBlinking || mood === "confident" ? (
          <g stroke={stroke} strokeWidth="4" fill="none" strokeLinecap="round">
            <path d="M -37 -36 Q -26 -46 -15 -36" />
            <path d="M 17 -36 Q 28 -46 39 -36" stroke={chalkMode ? PALETTE.chalkStroke : "#FFFFFF"} />
          </g>
        ) : mood === "shocked" ? (
          <g>
            <circle cx={-26 + gazeX} cy={-36 + gazeY} r="13" fill="none" stroke={stroke} strokeWidth="3.2" />
            <circle cx={-26 + gazeX} cy={-36 + gazeY} r="5" fill={stroke} />
            <circle cx={28 + gazeX} cy={-36 + gazeY} r="13" fill="#FFFFFF" stroke={stroke} strokeWidth="3" />
            <circle cx={28 + gazeX} cy={-36 + gazeY} r="5" fill={stroke} />
          </g>
        ) : (
          <g>
            <circle cx={-26 + gazeX} cy={-36 + gazeY} r="12" fill="none" stroke={stroke} strokeWidth="3" />
            <circle cx={-26 + gazeX} cy={-36 + gazeY} r="4.5" fill={stroke} />
            <circle cx={28 + gazeX} cy={-36 + gazeY} r="11" fill="#FFFFFF" />
            <circle cx={28 + gazeX} cy={-36 + gazeY} r="4.8" fill={stroke} />
          </g>
        )}
      </g>

      {/* Big Pink Cow Snout */}
      <g transform="translate(0, -4)">
        <rect
          x="-46"
          y="-10"
          width="92"
          height="50"
          rx="22"
          fill={snoutFill}
          stroke={stroke}
          strokeWidth="4.2"
        />
        {/* Nostrils */}
        <circle cx="-18" cy="4" r="4.2" fill={stroke} />
        <circle cx="18" cy="4" r="4.2" fill={stroke} />
        {/* Lip-sync Mouth */}
        {mouthEl}
      </g>

      {/* Emotion Sticker */}
      {stickerEl}
    </g>
  );

  // Closeup bust mode (Beat 0 Hook & CTA)
  if (closeup) {
    return (
      <svg width={520} height={470} viewBox="-190 -185 380 345" style={{ overflow: "visible" }}>
        {/* Dashed blush halo + golden burst rays */}
        <circle
          cx="0"
          cy="-26"
          r="130"
          fill="#F5E1D6"
          stroke="#C2B8A9"
          strokeWidth="3.2"
          strokeDasharray="11 10"
        />
        <g stroke="#EBB12E" strokeWidth="5" strokeLinecap="round">
          {[-125, -90, -52, -16, 18, 55, 130, 165, 200].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={Math.cos(rad) * 138}
                y1={-26 + Math.sin(rad) * 138}
                x2={Math.cos(rad) * 162}
                y2={-26 + Math.sin(rad) * 162}
              />
            );
          })}
        </g>
        <clipPath id="closeup-clip">
          <rect x="-175" y="-175" width="350" height="248" />
        </clipPath>
        <g clipPath="url(#closeup-clip)" transform="scale(1.18) translate(0, 14)">
          {bullBodySvg}
        </g>
      </svg>
    );
  }

  // Cutaway corner PiP badge mode
  if (pip) {
    return (
      <div
        style={{
          width: 196,
          height: 196,
          borderRadius: "50%",
          backgroundColor: PALETTE.card,
          border: `3.2px solid ${PALETTE.ink}`,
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
        <svg width={180} height={180} viewBox="-125 -135 250 220">
          {bullBodySvg}
        </svg>
      </div>
    );
  }

  return (
    <svg
      width={340 * scale}
      height={340 * scale}
      viewBox="-150 -150 300 315"
      style={{ overflow: "visible" }}
    >
      {bullBodySvg}
    </svg>
  );
};
