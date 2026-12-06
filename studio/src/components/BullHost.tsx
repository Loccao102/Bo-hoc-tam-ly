import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { PALETTE } from "../theme";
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

// Shared cropped sprite canvas dimensions from scripts/rig_bull_1c.py
// Original 1024x1024 cropped at X0=150, Y0=100 -> 740x890
const RIG_W = 740;
const RIG_H = 890;

const renderFloatingProp = (prop: BullProp | undefined, chalkMode: boolean, bob: number) => {
  if (!prop || prop === "none") return null;
  const stroke = chalkMode ? PALETTE.chalkStroke : "#2D2A26";
  const tx = 612;
  const ty = 310 + bob * 1.1;

  switch (prop) {
    case "lightbulb":
      return (
        <g transform={`translate(${tx}, ${ty - 24}) scale(1.85)`} filter="url(#scribble-soft)">
          <path
            d="M 0 -24 C -15 -24 -19 -8 -11 3 C -8 7 -7 11 -7 15 L 7 15 C 7 11 8 7 11 3 C 19 -8 15 -24 0 -24 Z"
            fill={chalkMode ? "none" : "#F3C44E"}
            stroke={stroke}
            strokeWidth="3.2"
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
    case "magnifying_glass":
      return (
        <g transform={`translate(${tx + 8}, ${ty - 6}) rotate(14) scale(1.75)`} filter="url(#scribble-soft)">
          <circle
            cx="0"
            cy="-6"
            r="17"
            fill={chalkMode ? "none" : "rgba(182, 224, 228, 0.55)"}
            stroke={stroke}
            strokeWidth="3.6"
          />
          <path d="M -8 -12 Q -2 -17 5 -13" fill="none" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="12" y1="8" x2="27" y2="25" stroke={stroke} strokeWidth="5.2" strokeLinecap="round" />
        </g>
      );
    case "clipboard":
      return (
        <g transform={`translate(${tx + 12}, ${ty + 10}) rotate(-7) scale(1.7)`} filter="url(#scribble-soft)">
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
            fill={chalkMode ? "none" : "#EBB334"}
            stroke={stroke}
            strokeWidth="2.4"
          />
          <line x1="-10" y1="-8" x2="10" y2="-8" stroke={stroke} strokeWidth="2.4" />
          <line x1="-10" y1="2" x2="10" y2="2" stroke={stroke} strokeWidth="2.4" />
          <line x1="-10" y1="12" x2="5" y2="12" stroke={stroke} strokeWidth="2.4" />
        </g>
      );
    case "brain":
      return (
        <g transform={`translate(${tx + 10}, ${ty}) scale(1.75)`} filter="url(#scribble-soft)">
          <path
            d="M -14 4 C -22 4 -22 -12 -11 -13 C -9 -22 9 -22 11 -13 C 22 -12 22 4 14 4 C 14 14 -14 14 -14 4 Z"
            fill={chalkMode ? "none" : "#F1A7B1"}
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
    case "coffee":
      return (
        <g transform={`translate(${tx + 8}, ${ty + 18}) scale(1.7)`} filter="url(#scribble-soft)">
          <rect
            x="-14"
            y="-12"
            width="28"
            height="30"
            rx="5"
            fill={chalkMode ? "none" : "#EBB334"}
            stroke={stroke}
            strokeWidth="3.4"
          />
          <path d="M 14 -6 Q 25 -6 25 2 Q 25 10 14 10" fill="none" stroke={stroke} strokeWidth="3.4" />
          <path d="M -5 -22 Q -1 -30 -5 -36 M 5 -20 Q 9 -28 5 -35" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "stopwatch":
      return (
        <g transform={`translate(${tx + 10}, ${ty + 4}) scale(1.7)`} filter="url(#scribble-soft)">
          <circle cx="0" cy="0" r="18" fill={chalkMode ? "none" : "#FCFBF7"} stroke={stroke} strokeWidth="3.4" />
          <rect x="-5" y="-24" width="10" height="6" rx="2" fill={stroke} />
          <line x1="0" y1="0" x2="0" y2="-10" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="0" y1="0" x2="9" y2="5" stroke={PALETTE.coral} strokeWidth="3" strokeLinecap="round" />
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
  lookAt = "audience",
  mouthOpen = 0,
  chalkMode = false,
  scale = 1,
  closeup = false,
  pip = false,
}) => {
  const frame = useCurrentFrame();

  // Gentle organic breathing & voice-reactive micro motion
  const breathe = Math.sin(frame * 0.09);
  const talkBounce = mouthOpen * 6.5;
  const bodyY = breathe * 3.5 - talkBounce;
  const bodyScaleX = 1 + breathe * 0.008 + mouthOpen * 0.012;
  const bodyScaleY = 1 - breathe * 0.008 + mouthOpen * 0.014;

  // Tail wag around hip pivot (212, 694)
  const tailSpeed = mood === "excited" ? 0.28 : 0.14;
  const tailAmp = mood === "excited" ? 13 : 6.5;
  const tailRot = Math.sin(frame * tailSpeed) * tailAmp;

  // Waving/pointing right arm around shoulder pivot (515, 495)
  let armRot = Math.sin(frame * 0.15) * 4.5 - mouthOpen * 7;
  if (pose === "point_up") {
    armRot = -15 + Math.sin(frame * 0.22) * 5;
  } else if (pose === "present" || pose === "point_side") {
    armRot = 10 + Math.sin(frame * 0.18) * 5;
  } else if (pose === "shrug") {
    armRot = -8 + Math.sin(frame * 0.14) * 3;
  } else if (pose === "think_chin" || pose === "exhausted") {
    armRot = 22 + Math.sin(frame * 0.09) * 2.5;
  } else if (mood === "excited") {
    armRot = -10 + Math.sin(frame * 0.32) * 11;
  }

  // Head tilt & nod around neck pivot (378, 445)
  let headRot = Math.sin(frame * 0.08) * 2.1;
  let headDy = -mouthOpen * 4.5;
  if (mood === "curious") headRot = -4.5 + Math.sin(frame * 0.1) * 1.8;
  else if (mood === "thinking") headRot = -5.2 + Math.sin(frame * 0.07) * 1.4;
  else if (mood === "skeptical") headRot = 3.6 + Math.sin(frame * 0.08) * 1.2;
  else if (mood === "excited") headRot = Math.sin(frame * 0.24) * 4.2;
  else if (mood === "shocked") headRot = -2.2;
  else if (mood === "sad" || mood === "exhausted") {
    headRot = 4.2;
    headDy += 4;
  }

  // Gaze offset for pupils
  let gx = 0;
  let gy = 0;
  if (lookAt === "left") gx = -6.5;
  else if (lookAt === "right") gx = 6.5;
  else if (lookAt === "up") gy = -6.5;
  else if (lookAt === "down") gy = 6.5;
  else {
    gx = Math.sin(frame * 0.045) * 1.8;
  }

  // Natural blink every ~108 frames (~3.6s)
  const blinkCycle = frame % 108;
  const isBlinking =
    mood !== "shocked" && (blinkCycle === 96 || blinkCycle === 97 || blinkCycle === 98);

  const ink = "#2C2925";
  const mouthClamp = Math.max(0, Math.min(1, mouthOpen));

  // Hand-drawn charcoal eyes inside exact lens coordinates (304, 253) and (444, 245)
  const renderEyes = () => {
    const leftX = 304;
    const leftY = 253;
    const rightX = 444;
    const rightY = 245;

    if (isBlinking) {
      return (
        <g stroke={ink} strokeWidth="5.2" strokeLinecap="round" fill="none" filter="url(#scribble-soft)">
          <path d={`M ${leftX - 18} ${leftY + 2} Q ${leftX} ${leftY - 12} ${leftX + 18} ${leftY + 2}`} />
          <path d={`M ${rightX - 16} ${rightY + 2} Q ${rightX} ${rightY - 12} ${rightX + 16} ${rightY + 2}`} />
        </g>
      );
    }

    if (mood === "excited" && mouthClamp > 0.58) {
      return (
        <g stroke={ink} strokeWidth="5.5" strokeLinecap="round" fill="none" filter="url(#scribble-soft)">
          <path d={`M ${leftX - 17} ${leftY + 6} Q ${leftX} ${leftY - 14} ${leftX + 17} ${leftY + 6}`} />
          <path d={`M ${rightX - 15} ${rightY + 6} Q ${rightX} ${rightY - 14} ${rightX + 15} ${rightY + 6}`} />
        </g>
      );
    }

    const pupilR = mood === "shocked" ? 8.2 : 12.2;
    const halfLid = mood === "skeptical" || mood === "exhausted" || mood === "angry";

    return (
      <g filter="url(#scribble-soft)">
        {/* Subtle left iris arc matching 1C's original hand-sketched inner ring */}
        <path
          d={`M ${leftX - 16} ${leftY + 8} A 19 19 0 1 1 ${leftX + 15} ${leftY - 12}`}
          fill="none"
          stroke={ink}
          strokeWidth="2.6"
          opacity={0.7}
          strokeLinecap="round"
        />
        {/* Left pupil */}
        <circle cx={leftX + gx} cy={leftY + gy} r={pupilR} fill={ink} />
        <circle cx={leftX + gx - 3.6} cy={leftY + gy - 4.2} r={mood === "shocked" ? 3.0 : 4.2} fill="#FFFDF8" />

        {/* Right pupil inside dark patch */}
        <circle cx={rightX + gx} cy={rightY + gy} r={pupilR} fill={ink} />
        <circle cx={rightX + gx - 3.4} cy={rightY + gy - 4.0} r={mood === "shocked" ? 3.0 : 4.2} fill="#FFFDF8" />

        {/* Expressive half-lids for skeptical / exhausted / angry */}
        {halfLid && (
          <g>
            <path
              d={`M ${leftX - 24} ${leftY - 10} L ${leftX + 24} ${leftY - (mood === "angry" ? 3 : 10)}`}
              stroke={ink}
              strokeWidth="5.2"
              strokeLinecap="round"
            />
            <path
              d={`M ${rightX - 20} ${rightY - (mood === "angry" ? 3 : 10)} L ${rightX + 20} ${rightY - 10}`}
              stroke={ink}
              strokeWidth="5.2"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    );
  };

  // Hand-drawn charcoal lip-sync mouth centered on snout (380, 376)
  const renderMouth = () => {
    const mx = 380;
    const my = 374;

    if (mouthClamp < 0.14) {
      if (mood === "shocked") {
        return (
          <ellipse
            cx={mx}
            cy={my + 4}
            rx="15"
            ry="19"
            fill="#4B1F22"
            stroke={ink}
            strokeWidth="5.2"
            filter="url(#scribble-soft)"
          />
        );
      }
      if (mood === "worried" || mood === "sad" || mood === "exhausted") {
        return (
          <path
            d={`M ${mx - 28} ${my + 12} Q ${mx} ${my - 4} ${mx + 28} ${my + 12}`}
            fill="none"
            stroke={ink}
            strokeWidth="5.6"
            strokeLinecap="round"
            filter="url(#scribble-soft)"
          />
        );
      }
      if (mood === "skeptical" || mood === "thinking") {
        return (
          <path
            d={`M ${mx - 28} ${my + 4} Q ${mx + 2} ${my + 10} ${mx + 30} ${my - 1}`}
            fill="none"
            stroke={ink}
            strokeWidth="5.6"
            strokeLinecap="round"
            filter="url(#scribble-soft)"
          />
        );
      }
      // Classic warm 1C wax-pencil smile
      return (
        <path
          d={`M ${mx - 36} ${my - 4} Q ${mx} ${my + 26} ${mx + 38} ${my - 5}`}
          fill="none"
          stroke={ink}
          strokeWidth="5.8"
          strokeLinecap="round"
          filter="url(#scribble-soft)"
        />
      );
    }

    // Open talking mouth driven by ASR/RMS mouthOpen
    const openH = 12 + mouthClamp * 26;
    const openW = mood === "shocked" ? 18 + mouthClamp * 8 : 26 + mouthClamp * 13;

    if (mood === "shocked" || mood === "curious") {
      return (
        <g filter="url(#scribble-soft)">
          <ellipse
            cx={mx}
            cy={my + 5}
            rx={openW * 0.78}
            ry={openH * 0.72}
            fill="#4A1E22"
            stroke={ink}
            strokeWidth="5.4"
          />
          <ellipse cx={mx} cy={my + 5 + openH * 0.3} rx={openW * 0.42} ry={openH * 0.24} fill="#C96A6E" />
        </g>
      );
    }

    return (
      <g filter="url(#scribble-soft)">
        <path
          d={`M ${mx - openW} ${my - 2} Q ${mx} ${my + 3} ${mx + openW} ${my - 2} Q ${mx + openW * 0.75} ${my + openH} ${mx} ${my + openH + 3} Q ${mx - openW * 0.75} ${my + openH} ${mx - openW} ${my - 2} Z`}
          fill="#4A1E22"
          stroke={ink}
          strokeWidth="5.4"
          strokeLinejoin="round"
        />
        {openH > 20 && (
          <ellipse cx={mx} cy={my + openH * 0.72} rx={openW * 0.46} ry={openH * 0.24} fill="#C96A6E" />
        )}
      </g>
    );
  };

  // Authentic tap08 floating hand-drawn emotion stickers
  const renderSticker = () => {
    const floatY = Math.sin(frame * 0.16) * 5;
    if (mood === "curious" || mood === "thinking") {
      return (
        <g transform={`translate(585, ${118 + floatY}) rotate(9)`} filter="url(#scribble-soft)">
          <path
            d="M -14 -24 C -14 -48 22 -48 22 -24 C 22 -8 4 -6 4 10"
            fill="none"
            stroke={ink}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M -14 -24 C -14 -48 22 -48 22 -24 C 22 -8 4 -6 4 10"
            fill="none"
            stroke="#EBB434"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <circle cx="4" cy="27" r="7.5" fill="#EBB434" stroke={ink} strokeWidth="3.6" />
        </g>
      );
    }
    if (mood === "shocked" || mood === "angry") {
      return (
        <g transform={`translate(586, ${114 + floatY}) rotate(8)`} filter="url(#scribble-soft)">
          <line x1="0" y1="-44" x2="0" y2="8" stroke={ink} strokeWidth="14" strokeLinecap="round" />
          <line x1="0" y1="-44" x2="0" y2="8" stroke={PALETTE.coral} strokeWidth="7.5" strokeLinecap="round" />
          <circle cx="0" cy="26" r="8" fill={PALETTE.coral} stroke={ink} strokeWidth="3.8" />
        </g>
      );
    }
    if (mood === "worried" || mood === "skeptical" || mood === "exhausted") {
      return (
        <g transform={`translate(546, ${204 + floatY * 0.7})`} filter="url(#scribble-soft)">
          <path
            d="M 0 -22 C 14 -2 18 14 0 22 C -18 14 -14 -2 0 -22 Z"
            fill="#88C8DC"
            stroke={ink}
            strokeWidth="4.2"
          />
          <circle cx="-4" cy="4" r="3.2" fill="#FFF" opacity={0.85} />
        </g>
      );
    }
    if (mood === "excited") {
      return (
        <g transform={`translate(588, ${122 + floatY})`} stroke="#EBB434" strokeWidth="5.5" strokeLinecap="round" filter="url(#scribble-soft)">
          <line x1="0" y1="-22" x2="0" y2="22" />
          <line x1="-22" y1="0" x2="22" y2="0" />
          <line x1="-13" y1="-13" x2="13" y2="13" />
          <line x1="13" y1="-13" x2="-13" y2="13" />
        </g>
      );
    }
    return null;
  };

  // Core layered 1C puppet stage (740 x 890 native space)
  const renderRigStage = () => {
    if (chalkMode) {
      return (
        <div
          style={{
            position: "relative",
            width: RIG_W,
            height: RIG_H,
            transform: `translateY(${bodyY * 0.8}px) scale(${bodyScaleX}, ${bodyScaleY})`,
            transformOrigin: "375px 815px",
            filter: "url(#scribble-soft)",
          }}
        >
          <Img
            src={staticFile("art/mascot/bull_1c/chalk_full.png")}
            style={{ position: "absolute", inset: 0, width: RIG_W, height: RIG_H }}
          />
        </div>
      );
    }

    return (
      <div
        style={{
          position: "relative",
          width: RIG_W,
          height: RIG_H,
        }}
      >
        {/* Ground pencil shadow stays planted while character bounces above */}
        <Img
          src={staticFile("art/mascot/bull_1c/shadow.png")}
          style={{
            position: "absolute",
            inset: 0,
            width: RIG_W,
            height: RIG_H,
            transform: `scaleX(${1 - mouthClamp * 0.04})`,
            transformOrigin: "375px 840px",
            opacity: 0.9,
          }}
        />

        {/* Animated character body group */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: RIG_W,
            height: RIG_H,
            transform: `translateY(${bodyY}px) scale(${bodyScaleX}, ${bodyScaleY})`,
            transformOrigin: "375px 825px",
            filter: "url(#scribble-soft)",
          }}
        >
          {/* 1. Wagging tail behind hip (hidden in closeup bust crop) */}
          {!closeup && (
            <Img
              src={staticFile("art/mascot/bull_1c/tail.png")}
              style={{
                position: "absolute",
                inset: 0,
                width: RIG_W,
                height: RIG_H,
                transform: `rotate(${tailRot}deg)`,
                transformOrigin: "212px 694px",
              }}
            />
          )}

          {/* 2. Waving / pointing right arm behind vest seam */}
          <Img
            src={staticFile("art/mascot/bull_1c/arm_right.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: RIG_W,
              height: RIG_H,
              transform: `rotate(${armRot}deg)`,
              transformOrigin: "515px 495px",
            }}
          />

          {/* 3. Torso + teal wax-pencil vest + pencil-holding left arm + legs */}
          <Img
            src={staticFile("art/mascot/bull_1c/body.png")}
            style={{ position: "absolute", inset: 0, width: RIG_W, height: RIG_H }}
          />

          {/* 4. Head + animated eyes + lip-sync mouth + emotion stickers */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: RIG_W,
              height: RIG_H,
              transform: `translateY(${headDy}px) rotate(${headRot}deg)`,
              transformOrigin: "378px 445px",
            }}
          >
            <Img
              src={staticFile("art/mascot/bull_1c/head_nopupils.png")}
              style={{ position: "absolute", inset: 0, width: RIG_W, height: RIG_H }}
            />
            <svg
              width={RIG_W}
              height={RIG_H}
              viewBox={`0 0 ${RIG_W} ${RIG_H}`}
              style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
            >
              {renderEyes()}
              {renderMouth()}
              {renderSticker()}
            </svg>
          </div>

          {/* 5. Mustard bow tie neatly masking neck joint */}
          <Img
            src={staticFile("art/mascot/bull_1c/bowtie.png")}
            style={{ position: "absolute", inset: 0, width: RIG_W, height: RIG_H }}
          />

          {/* 6. Optional hand-drawn floating prop */}
          <svg
            width={RIG_W}
            height={RIG_H}
            viewBox={`0 0 ${RIG_W} ${RIG_H}`}
            style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
          >
            {renderFloatingProp(prop, chalkMode, breathe * 5)}
          </svg>
        </div>
      </div>
    );
  };

  // Closeup bust mode — matching tap08 signature blush halo + dashed circle + golden rays!
  if (closeup) {
    const bustScale = 0.68;
    return (
      <div
        style={{
          position: "relative",
          width: 520,
          height: 470,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={520}
          height={470}
          viewBox="-190 -185 380 345"
          style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
        >
          <circle
            cx="0"
            cy="-20"
            r="138"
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
                  x1={Math.cos(rad) * 146}
                  y1={-20 + Math.sin(rad) * 146}
                  x2={Math.cos(rad) * 172}
                  y2={-20 + Math.sin(rad) * 172}
                />
              );
            })}
          </g>
        </svg>
        {/* Clipped upper bust of 1C */}
        <div
          style={{
            position: "relative",
            width: 490,
            height: 405,
            overflow: "hidden",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            marginTop: 10,
          }}
        >
          <div
            style={{
              width: RIG_W,
              height: RIG_H,
              transform: `translateY(10px) scale(${bustScale})`,
              transformOrigin: "top center",
            }}
          >
            {renderRigStage()}
          </div>
        </div>
      </div>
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
          alignItems: "flex-start",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            width: RIG_W,
            height: RIG_H,
            transform: "translateY(8px) scale(0.305)",
            transformOrigin: "top center",
          }}
        >
          {renderRigStage()}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 7,
            borderRadius: "50%",
            border: "2px dashed rgba(212,82,67,0.55)",
            pointerEvents: "none",
          }}
        />
      </div>
    );
  }

  // Standard full-body standing 1C mascot (compact exact footprint so hooves never clip!)
  const outW = Math.round(318 * scale);
  const outH = Math.round(382 * scale);
  const rigScale = outW / RIG_W;

  return (
    <div
      style={{
        position: "relative",
        width: outW,
        height: outH,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        overflow: "visible",
      }}
    >
      <div
        style={{
          width: RIG_W,
          height: RIG_H,
          transform: `scale(${rigScale})`,
          transformOrigin: "top center",
        }}
      >
        {renderRigStage()}
      </div>
    </div>
  );
};
