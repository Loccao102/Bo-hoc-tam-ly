import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { V5_FONTS } from "../../fontsV5";
import {
  DoodleActor,
  DoodleActorSpec,
  DoodleBackdrop,
  DoodleBackdropId,
  DoodleProp,
  DoodlePropSpec,
  VECTOR_BOIL_OFFSETS,
} from "./DoodleAssets";

const notoSerifDoodle = loadNotoSerif("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});
loadNotoSerif("italic", {
  weights: ["600", "700"],
  subsets: ["latin", "vietnamese"],
});
const DOODLE_SERIF = notoSerifDoodle.fontFamily;

export interface DoodlePanelSpec {
  backdrop: DoodleBackdropId;
  actors?: DoodleActorSpec[];
  props?: DoodlePropSpec[];
  /** Hand-inked comic speech bubble text (pops in when camera visits this panel) */
  speech?: string;
  /** Optional speaker tag inside bubble */
  speaker?: string;
  /** Speech bubble position inside 560x660 panel */
  speechPos?: "top_left" | "top_right" | "top_center";
  /** Short bottom narrative strip inside the panel */
  caption?: string;
}

export interface DoodleComicStageProps {
  panels: DoodlePanelSpec[];
  durationFrames?: number;
  channelTheme?: "history" | "lit";
  eraBadge?: string;
  headline?: string;
  lineBoil?: boolean;
  compact?: boolean;
}

const INK = "#1F1A17";

function wrapVietnamese(text: string, maxChars: number): string[] {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

interface CamPose {
  txPct: number;
  tyPct: number;
  scale: number;
  tiltDeg: number;
  tag: string;
  activePanelIdx: number;
}

function solveCam(cx: number, cy: number, targetX: number, targetY: number, scale: number): { txPct: number; tyPct: number } {
  const txPct = ((targetX - 0.5) / scale - (cx - 0.5)) * 100;
  const tyPct = ((targetY - 0.5) / scale - (cy - 0.5)) * 100;
  return { txPct, tyPct };
}

/**
 * Zero-Quota Composable Paper-Zine Motion Comic Engine (v6).
 * Generates unlimited animated 1/2/3-panel hand-drawn doodle comic scenes directly from JSON
 * with 6fps Line-Boil ink life, blinking/gesturing characters, animated props, speech bubbles,
 * and cubic-eased panel-to-panel camera choreography.
 */
export const DoodleComicStage: React.FC<DoodleComicStageProps> = ({
  panels = [],
  durationFrames: beatDurationFrames,
  channelTheme = "lit",
  eraBadge,
  headline,
  lineBoil = true,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compDur } = useVideoConfig();
  const totalF = Math.max(45, beatDurationFrames || compDur);
  const progress = Math.min(1, Math.max(0, frame / totalF));

  const isHistory = channelTheme === "history";
  const brandLabel = isHistory ? "BÒ HỌC LỊCH SỬ" : "BÒ HỌC VĂN";
  const accentPrimary = isHistory ? "#A3221A" : "#881337";
  const accentSecondary = isHistory ? "#2F6F73" : "#172554";
  const paperBg = "#F7F3E8";

  const safePanels: DoodlePanelSpec[] =
    panels.length > 0
      ? panels.slice(0, 3)
      : [{ backdrop: isHistory ? "mountain_pass" : "village_bamboo" }];

  const count = safePanels.length;

  // Build camera timeline segments based on panel count
  type Seg = {
    startPct: number;
    endPct: number;
    cx: number;
    cy: number;
    tx: number;
    ty: number;
    s0: number;
    s1: number;
    tilt: number;
    tag: string;
    activePanelIdx: number;
  };

  const segments: Seg[] =
    count === 3
      ? [
          { startPct: 0.0, endPct: 0.30, cx: 0.19, cy: 0.472, tx: 0.46, ty: 0.505, s0: 1.18, s1: 1.25, tilt: -0.25, tag: "KHUNG 1 / 3", activePanelIdx: 0 },
          { startPct: 0.30, endPct: 0.64, cx: 0.50, cy: 0.472, tx: 0.50, ty: 0.505, s0: 1.18, s1: 1.25, tilt: 0.2, tag: "KHUNG 2 / 3", activePanelIdx: 1 },
          { startPct: 0.64, endPct: 0.87, cx: 0.81, cy: 0.472, tx: 0.52, ty: 0.505, s0: 1.18, s1: 1.25, tilt: -0.2, tag: "KHUNG 3 / 3", activePanelIdx: 2 },
          { startPct: 0.87, endPct: 1.0, cx: 0.50, cy: 0.472, tx: 0.50, ty: 0.495, s0: 0.94, s1: 0.98, tilt: 0, tag: "TOÀN TRANG", activePanelIdx: -1 },
        ]
      : count === 2
      ? [
          { startPct: 0.0, endPct: 0.44, cx: 0.28, cy: 0.472, tx: 0.48, ty: 0.505, s0: 1.16, s1: 1.23, tilt: -0.2, tag: "KHUNG 1 / 2", activePanelIdx: 0 },
          { startPct: 0.44, endPct: 0.84, cx: 0.72, cy: 0.472, tx: 0.52, ty: 0.505, s0: 1.16, s1: 1.23, tilt: 0.2, tag: "KHUNG 2 / 2", activePanelIdx: 1 },
          { startPct: 0.84, endPct: 1.0, cx: 0.50, cy: 0.472, tx: 0.50, ty: 0.495, s0: 0.94, s1: 0.98, tilt: 0, tag: "TOÀN TRANG", activePanelIdx: -1 },
        ]
      : [
          { startPct: 0.0, endPct: 1.0, cx: 0.50, cy: 0.472, tx: 0.50, ty: 0.495, s0: 0.98, s1: 1.02, tilt: 0, tag: "HOẠT HỌA", activePanelIdx: 0 },
        ];

  let segIdx = 0;
  for (let i = 0; i < segments.length; i++) {
    if (progress >= segments[i].startPct && (i === segments.length - 1 || progress < segments[i].endPct)) {
      segIdx = i;
      break;
    }
  }
  const seg = segments[segIdx];
  const segLocalP = Math.min(1, Math.max(0, (progress - seg.startPct) / Math.max(0.01, seg.endPct - seg.startPct)));
  const curScale = interpolate(segLocalP, [0, 1], [seg.s0, seg.s1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curXY = solveCam(seg.cx, seg.cy, seg.tx, seg.ty, curScale);

  let cam: CamPose = {
    txPct: curXY.txPct,
    tyPct: curXY.tyPct,
    scale: curScale,
    tiltDeg: seg.tilt,
    tag: seg.tag,
    activePanelIdx: seg.activePanelIdx,
  };

  // Smooth 18-frame cubic glide between panels
  const glideF = 18;
  const segStartF = Math.round(seg.startPct * totalF);
  const sinceSwitch = frame - segStartF;
  if (segIdx > 0 && sinceSwitch >= 0 && sinceSwitch < glideF) {
    const prev = segments[segIdx - 1];
    const prevXY = solveCam(prev.cx, prev.cy, prev.tx, prev.ty, prev.s1);
    const t = Easing.inOut(Easing.cubic)(sinceSwitch / glideF);
    cam = {
      txPct: interpolate(t, [0, 1], [prevXY.txPct, curXY.txPct]),
      tyPct: interpolate(t, [0, 1], [prevXY.tyPct, curXY.tyPct]),
      scale: interpolate(t, [0, 1], [prev.s1, curScale]),
      tiltDeg: interpolate(t, [0, 1], [prev.tilt, seg.tilt]),
      tag: seg.tag,
      activePanelIdx: seg.activePanelIdx,
    };
  }

  // Razor-sharp 3-frame true vector 6fps Line-Boil micro-jitter (identical to BullHost.tsx — ZERO raster haze!)
  const boilStep = lineBoil ? VECTOR_BOIL_OFFSETS[Math.floor(frame / 5) % VECTOR_BOIL_OFFSETS.length] : { dx: 0, dy: 0, rot: 0 };
  const enterAnim = spring({ frame, fps, config: { damping: 22, stiffness: 95 } });

  // Panel canvas coordinates inside 1920x1080 SVG spread (UNIFORM 1:1 scaling — ZERO horizontal stretch!)
  const panelW = count === 3 ? 560 : count === 2 ? 780 : 1220;
  const panelH = 620;
  const uniformScale = panelH / 660;
  const innerW = panelW / uniformScale;
  const gap = 36;
  const totalSpreadW = count * panelW + (count - 1) * gap;
  const startX = (1920 - totalSpreadW) / 2;
  const startY = 200;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: paperBg,
      }}
    >
      {/* Signature Bo Hoc Dot-Grid Zine Paper Texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(36, 31, 25, 0.14) 1.35px, transparent 1.35px)",
          backgroundSize: "26px 26px",
          pointerEvents: "none",
        }}
      />

      {/* Camera Rig Wrapping Full Vector Comic Spread */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: enterAnim,
          transformOrigin: "50% 50%",
          transform: `scale(${cam.scale.toFixed(4)}) translate(${cam.txPct.toFixed(3)}%, ${cam.tyPct.toFixed(3)}%) rotate(${cam.tiltDeg.toFixed(2)}deg)`,
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ display: "block" }}>
          <defs>
            {safePanels.map((_, idx) => (
              <clipPath key={`clip-${idx}`} id={`doodle-panel-clip-${idx}`}>
                <rect x="0" y="0" width={innerW} height="660" rx="8" />
              </clipPath>
            ))}
          </defs>

          <g transform={`translate(${boilStep.dx}, ${boilStep.dy}) rotate(${boilStep.rot} 960 540)`}>
            {safePanels.map((panel, idx) => {
              const px = startX + idx * (panelW + gap);
              const py = startY;
              const panelSeg = segments.find((s) => s.activePanelIdx === idx);
              const visitFrame = panelSeg ? Math.round(panelSeg.startPct * totalF) : 0;
              const speechPop = spring({
                frame: Math.max(0, frame - (visitFrame + 8)),
                fps,
                config: { damping: 16, stiffness: 115 },
              });
              const maxLineChars = count === 1 ? 38 : count === 2 ? 28 : 22;
              const speechLines = panel.speech ? wrapVietnamese(panel.speech, maxLineChars) : [];
              const maxBubbleW = Math.min(innerW - 60, count === 1 ? 620 : count === 2 ? 460 : 360);
              const bubbleW = Math.min(maxBubbleW, Math.max(240, Math.max(...speechLines.map((l) => l.length), 12) * 13.2 + 44));
              const bubbleH = 30 + speechLines.length * 28 + (panel.speaker ? 24 : 0);
              const bx =
                panel.speechPos === "top_right"
                  ? innerW - 28 - bubbleW
                  : panel.speechPos === "top_center"
                  ? (innerW - bubbleW) / 2
                  : 28;
              const by = 24;
              const mapX = (rawX?: number) => ((rawX ?? 280) / 560) * innerW;
              const captionText = panel.caption || "";
              const captionBoxW = innerW - 40;
              const captionFontSize = captionText.length > 52 ? 17.5 : captionText.length > 42 ? 19 : 21;

              return (
                <g key={`panel-${idx}`} transform={`translate(${px}, ${py})`}>
                  {/* Hard hand-drawn zine offset shadow */}
                  <rect x="8" y="8" width={panelW} height={panelH} rx="6" fill="rgba(31, 26, 23, 0.16)" />

                  {/* Clipped Animated Comic Panel Interior — UNIFORM scale on X and Y (ZERO stretch, ZERO blur!) */}
                  <g transform={`scale(${uniformScale}, ${uniformScale})`} clipPath={`url(#doodle-panel-clip-${idx})`}>
                    {/* Backdrop spans panel width seamlessly */}
                    <g transform={`scale(${innerW / 560}, 1)`}>
                      <DoodleBackdrop id={panel.backdrop} frame={frame} accent={accentSecondary} />
                    </g>

                    {/* Midground Props at UNIFORM 1:1 proportions */}
                    {(panel.props || [])
                      .filter((pr) => pr.id !== "wooden_bars")
                      .map((pr, pi) => (
                        <DoodleProp key={`prop-${pi}`} spec={{ ...pr, x: mapX(pr.x) }} frame={frame} />
                      ))}

                    {/* Expressive Animated Actors at UNIFORM 1:1 proportions */}
                    {(panel.actors || []).map((act, ai) => (
                      <DoodleActor
                        key={`act-${ai}`}
                        spec={{ ...act, x: mapX(act.x) }}
                        frame={frame + ai * 17}
                      />
                    ))}

                    {/* Foreground Props (e.g. wooden prison bars in front of actor) */}
                    {(panel.props || [])
                      .filter((pr) => pr.id === "wooden_bars")
                      .map((pr, pi) => (
                        <DoodleProp key={`fgprop-${pi}`} spec={{ ...pr, x: mapX(pr.x) }} frame={frame} />
                      ))}

                    {/* Hand-Inked Comic Speech Bubble (UNIFORM crisp typography — ZERO stretch!) */}
                    {panel.speech && speechPop > 0.02 && (
                      <g
                        transform={`translate(${bx}, ${by}) scale(${0.88 + speechPop * 0.12})`}
                        opacity={speechPop}
                      >
                        <rect x="4" y="4" width={bubbleW} height={bubbleH} rx="14" fill="rgba(31,26,23,0.22)" />
                        <rect
                          x="0"
                          y="0"
                          width={bubbleW}
                          height={bubbleH}
                          rx="14"
                          fill="#FFFDF7"
                          stroke={INK}
                          strokeWidth="3.2"
                        />
                        <polygon
                          points={`${bubbleW * 0.44},${bubbleH - 1} ${bubbleW * 0.50},${bubbleH + 20} ${bubbleW * 0.56},${bubbleH - 1}`}
                          fill="#FFFDF7"
                          stroke={INK}
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                        <line
                          x1={bubbleW * 0.45}
                          y1={bubbleH - 1}
                          x2={bubbleW * 0.55}
                          y2={bubbleH - 1}
                          stroke="#FFFDF7"
                          strokeWidth="4"
                        />
                        {panel.speaker && (
                          <text
                            x="20"
                            y="26"
                            fill={accentPrimary}
                            fontFamily={V5_FONTS.mono}
                            fontSize="15"
                            fontWeight="900"
                          >
                            {panel.speaker.toUpperCase()}
                          </text>
                        )}
                        {speechLines.map((ln, li) => (
                          <text
                            key={li}
                            x="20"
                            y={(panel.speaker ? 52 : 32) + li * 28}
                            fill={INK}
                            fontFamily={DOODLE_SERIF}
                            fontStyle="italic"
                            fontSize="21"
                            fontWeight="700"
                          >
                            {li === 0 ? `“${ln}` : ln}
                            {li === speechLines.length - 1 ? "”" : ""}
                          </text>
                        ))}
                      </g>
                    )}

                    {/* Clean Undistorted Bottom Panel Caption Strip (Auto-fits panel width — ZERO overflow!) */}
                    {captionText && (
                      <g transform="translate(20, 600)">
                        <rect
                          x="0"
                          y="0"
                          width={captionBoxW}
                          height="42"
                          rx="8"
                          fill="rgba(255, 251, 242, 0.96)"
                          stroke={INK}
                          strokeWidth="2.6"
                        />
                        <text
                          x={captionBoxW / 2}
                          y="27"
                          textAnchor="middle"
                          fill={INK}
                          fontFamily={V5_FONTS.sans}
                          fontSize={captionFontSize}
                          fontWeight="800"
                        >
                          {captionText}
                        </text>
                      </g>
                    )}
                  </g>

                  {/* Thick Hand-Inked Comic Panel Border */}
                  <rect
                    x="0"
                    y="0"
                    width={panelW}
                    height={panelH}
                    rx="6"
                    fill="none"
                    stroke={INK}
                    strokeWidth="4.6"
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Soft Warm Paper Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 48%, transparent 58%, rgba(45, 34, 20, 0.14) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top-Left Hand-Inked Paper-Zine Header Ribbon */}
      {(eraBadge || headline) && (
        <div
          style={{
            position: "absolute",
            top: compact ? 38 : 26,
            left: compact ? 28 : 40,
            maxWidth: compact ? 640 : 920,
            zIndex: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          {eraBadge && (
            <div
              style={{
                padding: "5px 14px",
                borderRadius: 6,
                backgroundColor: accentPrimary,
                border: `2.5px solid ${INK}`,
                boxShadow: `3px 3px 0 ${INK}`,
                fontFamily: V5_FONTS.mono,
                fontSize: compact ? 15 : 14,
                fontWeight: 900,
                letterSpacing: 1.4,
                color: "#FFF9EC",
                textTransform: "uppercase",
              }}
            >
              {eraBadge}
            </div>
          )}

          {headline && (
            <div
              style={{
                padding: compact ? "8px 16px" : "8px 18px",
                borderRadius: 8,
                backgroundColor: "rgba(255, 251, 242, 0.95)",
                border: `2.5px solid ${INK}`,
                boxShadow: `4px 4px 0 ${INK}`,
                fontFamily: DOODLE_SERIF,
                fontSize: compact ? 24 : 25,
                fontWeight: 800,
                lineHeight: 1.24,
                color: INK,
              }}
            >
              {headline}
            </div>
          )}
        </div>
      )}

      {/* Top-Right Hand-Inked Channel Brand Stamp + Live Panel Counter */}
      <div
        style={{
          position: "absolute",
          top: compact ? 38 : 26,
          right: compact ? 28 : 40,
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 8,
        }}
      >
        <div
          style={{
            padding: "5px 14px",
            borderRadius: 6,
            backgroundColor: accentSecondary,
            border: `2px solid ${INK}`,
            boxShadow: `3px 3px 0 ${accentPrimary}`,
            fontFamily: V5_FONTS.mono,
            fontSize: 13.5,
            fontWeight: 900,
            letterSpacing: 1.8,
            color: "#FAF2E1",
          }}
        >
          {brandLabel}
        </div>
        <div
          style={{
            padding: "4px 12px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 251, 242, 0.94)",
            border: `2px solid ${INK}`,
            fontFamily: V5_FONTS.mono,
            fontSize: 12.5,
            fontWeight: 800,
            letterSpacing: 1.1,
            color: accentPrimary,
          }}
        >
          {cam.tag}
        </div>
      </div>
    </div>
  );
};
