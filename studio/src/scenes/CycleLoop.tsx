import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

const NODE_TONE: Record<string, string> = {
  red: PALETTE.coral,
  coral: PALETTE.coral,
  gold: "#E09A20",
  teal: PALETTE.teal,
  mint: PALETTE.sage,
  sage: PALETTE.sage,
};

export const CycleLoop: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};
  const isPositive = props.variant === "positive";
  const ringColor = isPositive ? PALETTE.sage : PALETTE.coral;

  const rawNodes = Array.isArray(props.nodes)
    ? props.nodes
    : Array.isArray(props.steps)
      ? props.steps
      : [];
  const nodes: Array<{ label: string; sub?: string; tone?: string }> = rawNodes.slice(0, 4);

  const count = Math.max(3, nodes.length);
  const cx = 460;
  const cy = 320;
  const rx = 250;
  const ry = 205;

  // Orbiting ink particle moving smoothly around the cycle loop
  const orbitAngle = ((frame * 2.8) % 360) * (Math.PI / 180) - Math.PI / 2;
  const dotX = cx + Math.cos(orbitAngle) * rx;
  const dotY = cy + Math.sin(orbitAngle) * ry;

  // Compute node positions evenly around ellipse (starting at top)
  const positions = nodes.map((_, idx) => {
    const deg = count === 3 ? [-90, 32, 148][idx] : [-90, 0, 90, 180][idx];
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * rx,
      y: cy + Math.sin(rad) * ry,
    };
  });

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
      <SectionHeadline headline={beat.headline} accentColor={ringColor} textColor={ringColor} />

      <div style={{ marginTop: 42, width: 960 }}>
        <PaperNote
          topRuleColor={ringColor}
          pinStyle="pin"
          pinColor={ringColor}
          rotateDeg={-0.4}
          style={{
            padding: "18px 20px 22px 20px",
            position: "relative",
            height: 675,
            fontFamily: FONT_FAMILY,
          }}
        >
          {/* Orbiting Curved Ring + Animated Arrowheads + Moving Ink Bead */}
          <svg width="920" height="635" viewBox="0 0 920 635" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={ringColor}
              strokeWidth="6"
              strokeDasharray="16 12"
              strokeDashoffset={-frame * 1.4}
              opacity={0.78}
            />
            {/* Orbiting glowing bead */}
            <circle cx={dotX} cy={dotY} r="13" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="3.2" />

            {/* Center hub */}
            <circle
              cx={cx}
              cy={cy}
              r={96 + Math.sin(frame * 0.14) * 3}
              fill={isPositive ? "#EEF8F2" : "#FFF1EE"}
              stroke={PALETTE.ink}
              strokeWidth="4"
            />
            <foreignObject x={cx - 82} y={cy - 68} width="164" height="136">
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontFamily: FONT_FAMILY,
                  padding: "0 4px",
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 19, fontWeight: 800, color: ringColor, lineHeight: 1.15 }}>
                  {props.centerLabel || "VÒNG LẶP"}
                </div>
                {props.centerSub && (
                  <div style={{ fontSize: 14, fontWeight: 700, color: PALETTE.inkSoft, lineHeight: 1.18 }}>
                    {props.centerSub}
                  </div>
                )}
              </div>
            </foreignObject>
          </svg>

          {/* Positioned Cycle Nodes */}
          {nodes.map((n, idx) => {
            const pos = positions[idx];
            const sp = spring({
              frame: Math.max(0, frame - idx * 9),
              fps,
              config: { damping: 14, stiffness: 175 },
            });
            const bg = NODE_TONE[n.tone || (isPositive ? "sage" : "coral")] || ringColor;
            const w = count === 3 ? 340 : 300;
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: pos.x - w / 2,
                  top: pos.y - 68,
                  width: w,
                  backgroundColor: "#FCFBF7",
                  border: `3.2px solid ${PALETTE.ink}`,
                  borderTop: `8px solid ${bg}`,
                  borderRadius: 10,
                  padding: "14px 18px",
                  boxShadow: "5px 5px 0px rgba(30,29,27,0.16)",
                  transform: `scale(${0.86 + 0.14 * sp})`,
                  opacity: sp,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, color: bg, letterSpacing: "0.05em" }}>
                  BƯỚC 0{idx + 1}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: PALETTE.ink, lineHeight: 1.2, marginTop: 3 }}>
                  {n.label}
                </div>
                {n.sub && (
                  <div style={{ fontSize: 16, fontWeight: 600, color: PALETTE.inkSoft, marginTop: 5, lineHeight: 1.28 }}>
                    {n.sub}
                  </div>
                )}
              </div>
            );
          })}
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
