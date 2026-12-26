import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { V5_FONTS } from "../../fontsV5";

const notoSerifComic = loadNotoSerif("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});
loadNotoSerif("italic", {
  weights: ["600", "700"],
  subsets: ["latin", "vietnamese"],
});
const COMIC_SERIF = notoSerifComic.fontFamily;

export interface ComicCameraKey {
  /** Normalized focal point inside the source image (0..1) */
  cx: number;
  cy: number;
  /** Target screen anchor (0..1), defaults to (0.5, 0.47) so subtitles have generous room */
  targetX?: number;
  targetY?: number;
  scaleStart: number;
  scaleEnd: number;
  /** Fraction of beat duration (0..1) */
  startPct: number;
  endPct: number;
  tiltDeg?: number;
  panelTag?: string;
}

export interface ComicPanelV6Props {
  src?: string;
  durationFrames?: number;
  layout?: "3panel_horizontal" | "2panel_horizontal" | "single_full";
  panels?: ComicCameraKey[];
  eraBadge?: string;
  headline?: string;
  styleLabel?: string;
  panelQuote?: string;
  panelQuoteSpeaker?: string;
  panelQuoteRange?: [number, number];
  paperStyle?: "dotgrid" | "sketchbook";
  paperBg?: string;
  lineBoil?: boolean;
  compact?: boolean;
}

const DEFAULT_3PANEL_LONG: ComicCameraKey[] = [
  {
    cx: 0.185,
    cy: 0.50,
    targetX: 0.37,
    targetY: 0.47,
    scaleStart: 1.88,
    scaleEnd: 2.02,
    startPct: 0.0,
    endPct: 0.33,
    tiltDeg: -0.3,
    panelTag: "KHUNG 1 / 3",
  },
  {
    cx: 0.50,
    cy: 0.47,
    targetX: 0.56,
    targetY: 0.48,
    scaleStart: 1.56,
    scaleEnd: 1.68,
    startPct: 0.33,
    endPct: 0.73,
    tiltDeg: 0.2,
    panelTag: "KHUNG 2 / 3",
  },
  {
    cx: 0.82,
    cy: 0.49,
    targetX: 0.52,
    targetY: 0.47,
    scaleStart: 1.78,
    scaleEnd: 1.92,
    startPct: 0.73,
    endPct: 0.90,
    tiltDeg: -0.25,
    panelTag: "KHUNG 3 / 3",
  },
  {
    cx: 0.50,
    cy: 0.50,
    targetX: 0.50,
    targetY: 0.455,
    scaleStart: 0.86,
    scaleEnd: 0.90,
    startPct: 0.90,
    endPct: 1.0,
    tiltDeg: 0,
    panelTag: "TOÀN TRANG",
  },
];

const DEFAULT_2PANEL_LONG: ComicCameraKey[] = [
  {
    cx: 0.27,
    cy: 0.50,
    targetX: 0.48,
    targetY: 0.47,
    scaleStart: 1.48,
    scaleEnd: 1.62,
    startPct: 0.0,
    endPct: 0.44,
    tiltDeg: -0.3,
    panelTag: "KHUNG 1 / 2",
  },
  {
    cx: 0.73,
    cy: 0.50,
    targetX: 0.47,
    targetY: 0.47,
    scaleStart: 1.48,
    scaleEnd: 1.62,
    startPct: 0.44,
    endPct: 0.84,
    tiltDeg: 0.25,
    panelTag: "KHUNG 2 / 2",
  },
  {
    cx: 0.50,
    cy: 0.50,
    targetX: 0.50,
    targetY: 0.455,
    scaleStart: 0.87,
    scaleEnd: 0.91,
    startPct: 0.84,
    endPct: 1.0,
    tiltDeg: 0,
    panelTag: "TOÀN TRANG",
  },
];

const DEFAULT_SINGLE_LONG: ComicCameraKey[] = [
  {
    cx: 0.50,
    cy: 0.48,
    targetX: 0.50,
    targetY: 0.46,
    scaleStart: 0.95,
    scaleEnd: 1.07,
    startPct: 0.0,
    endPct: 1.0,
    tiltDeg: 0,
    panelTag: "MINH HỌA",
  },
];

function computeCameraTransform(
  key: ComicCameraKey,
  localProgress: number
): { txPct: number; tyPct: number; scale: number; tiltDeg: number } {
  const s = interpolate(localProgress, [0, 1], [key.scaleStart, key.scaleEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const targetX = key.targetX ?? 0.5;
  const targetY = key.targetY ?? 0.47;
  // With CSS `transform: scale(s) translate(tx%, ty%)` and transformOrigin 50% 50%,
  // point (cx, cy) maps to 0.5 + s * (cx - 0.5 + tx/100) = targetX
  const txPct = ((targetX - 0.5) / s - (key.cx - 0.5)) * 100;
  const tyPct = ((targetY - 0.5) / s - (key.cy - 0.5)) * 100;
  return { txPct, tyPct, scale: s, tiltDeg: key.tiltDeg ?? 0 };
}

/**
 * Hand-Drawn Motion Comic Engine (v6 — Bò Học Lịch Sử Paper-Zine Edition).
 * Turns a single 2–3 panel hand-drawn comic sheet into a fluid, cinematic motion-comic sequence
 * with eased camera glides between panels, subtle 6fps Line-Boil ink life, hand-inked paper captions,
 * and a dramatic full-page spread pullback.
 */
export const ComicPanelV6: React.FC<ComicPanelV6Props> = ({
  src,
  durationFrames: beatDurationFrames,
  layout = "3panel_horizontal",
  panels,
  eraBadge,
  headline,
  styleLabel,
  panelQuote,
  panelQuoteSpeaker,
  panelQuoteRange = [0.45, 0.73],
  paperStyle = "dotgrid",
  paperBg,
  lineBoil = true,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compDurationFrames } = useVideoConfig();
  const totalF = Math.max(45, beatDurationFrames || compDurationFrames);
  const progress = Math.min(1, Math.max(0, frame / totalF));

  const keys =
    panels && panels.length > 0
      ? panels
      : layout === "2panel_horizontal"
      ? DEFAULT_2PANEL_LONG
      : layout === "single_full"
      ? DEFAULT_SINGLE_LONG
      : DEFAULT_3PANEL_LONG;

  // Find active keyframe segment
  let activeIdx = 0;
  for (let i = 0; i < keys.length; i++) {
    if (progress >= keys[i].startPct && (i === keys.length - 1 || progress < keys[i].endPct)) {
      activeIdx = i;
      break;
    }
  }

  const curKey = keys[activeIdx];
  const segSpan = Math.max(0.01, curKey.endPct - curKey.startPct);
  const segProgress = Math.min(1, Math.max(0, (progress - curKey.startPct) / segSpan));
  const curCam = computeCameraTransform(curKey, segProgress);

  // Smooth cubic-bezier camera glide from previous panel on entry (18 frames ~ 0.6s)
  const glideFrames = 18;
  const segStartFrame = Math.round(curKey.startPct * totalF);
  const framesSinceSwitch = frame - segStartFrame;
  let cam = curCam;
  if (activeIdx > 0 && framesSinceSwitch >= 0 && framesSinceSwitch < glideFrames) {
    const prevKey = keys[activeIdx - 1];
    const prevEndCam = computeCameraTransform(prevKey, 1);
    const t = Easing.inOut(Easing.cubic)(framesSinceSwitch / glideFrames);
    cam = {
      txPct: interpolate(t, [0, 1], [prevEndCam.txPct, curCam.txPct]),
      tyPct: interpolate(t, [0, 1], [prevEndCam.tyPct, curCam.tyPct]),
      scale: interpolate(t, [0, 1], [prevEndCam.scale, curCam.scale]),
      tiltDeg: interpolate(t, [0, 1], [prevEndCam.tiltDeg, curCam.tiltDeg]),
    };
  }

  // Organic 6fps Line-Boil seed (subtle breathing ink strokes, zero blur)
  const boilSeed = (Math.floor(frame / 5) % 4) + 1;
  const filterId = `comic-line-boil-${boilSeed}`;

  // Entrance fade + soft page-turn settle
  const pageEnter = spring({ frame, fps, config: { damping: 22, stiffness: 90 } });

  // Quote callout visibility during Panel 2
  const [qStart, qEnd] = panelQuoteRange;
  const qStartF = Math.round(qStart * totalF);
  const qEndF = Math.round(qEnd * totalF);
  const showQuote = Boolean(panelQuote) && frame >= qStartF && frame <= qEndF + 10;
  const quoteIn = spring({
    frame: Math.max(0, frame - qStartF),
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const quoteOut = interpolate(frame, [qEndF - 8, qEndF + 6], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const quoteOpacity = showQuote ? quoteIn * quoteOut : 0;

  const bgColor = paperBg || (paperStyle === "dotgrid" ? "#F7F3E8" : "#F3EBDC");
  const resolvedSrc = src ? (src.startsWith("http") ? src : staticFile(src)) : "";
  const isFullSpread = activeIdx === keys.length - 1 && keys.length > 1;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: bgColor,
      }}
    >
      {/* Subtle Paper Texture Backdrop (Dot-Grid Zine OR Warm Sketchbook Paper) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            paperStyle === "dotgrid"
              ? "radial-gradient(rgba(36, 31, 25, 0.14) 1.35px, transparent 1.35px)"
              : "radial-gradient(rgba(90, 72, 48, 0.08) 1px, transparent 1px), linear-gradient(135deg, rgba(255,250,240,0.45) 0%, rgba(226,210,182,0.28) 100%)",
          backgroundSize: paperStyle === "dotgrid" ? "26px 26px" : "18px 18px, 100% 100%",
          pointerEvents: "none",
        }}
      />

      {/* Hidden SVG Line-Boil Filter (6fps stepped micro-wobble for hand-drawn ink feel) */}
      {lineBoil && (
        <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
          <defs>
            <filter id={filterId} x="-2%" y="-2%" width="104%" height="104%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.016"
                numOctaves="2"
                seed={boilSeed}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={1.3}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Motion-Comic Camera Rig */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: pageEnter,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transformOrigin: "50% 50%",
            transform: `scale(${cam.scale.toFixed(4)}) translate(${cam.txPct.toFixed(3)}%, ${cam.tyPct.toFixed(3)}%) rotate(${cam.tiltDeg.toFixed(2)}deg)`,
            filter: lineBoil ? `url(#${filterId})` : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {resolvedSrc ? (
            <Img
              src={resolvedSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                boxShadow: isFullSpread
                  ? "0 20px 55px rgba(32, 24, 15, 0.22), 0 0 0 2px rgba(31, 26, 23, 0.14)"
                  : "none",
                borderRadius: isFullSpread ? 8 : 0,
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Ultra-soft Warm Paper Edge Vignette (keeps focus center without dark mud) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(45, 34, 20, 0.16) 100%)",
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
            maxWidth: compact ? 640 : 880,
            zIndex: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {eraBadge && (
              <div
                style={{
                  padding: "5px 14px",
                  borderRadius: 6,
                  backgroundColor: "#A3221A",
                  border: "2.5px solid #1F1A17",
                  boxShadow: "3px 3px 0 #1F1A17",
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
            {styleLabel && (
              <div
                style={{
                  padding: "5px 14px",
                  borderRadius: 6,
                  backgroundColor: "#2F6F73",
                  border: "2.5px solid #1F1A17",
                  boxShadow: "3px 3px 0 #1F1A17",
                  fontFamily: V5_FONTS.mono,
                  fontSize: compact ? 14 : 13.5,
                  fontWeight: 900,
                  letterSpacing: 1.1,
                  color: "#FFF9EC",
                  textTransform: "uppercase",
                }}
              >
                {styleLabel}
              </div>
            )}
          </div>

          {headline && (
            <div
              style={{
                padding: compact ? "8px 16px" : "8px 18px",
                borderRadius: 8,
                backgroundColor: "rgba(255, 251, 242, 0.94)",
                border: "2.5px solid #1F1A17",
                boxShadow: "4px 4px 0 #1F1A17",
                fontFamily: COMIC_SERIF,
                fontSize: compact ? 24 : 25,
                fontWeight: 800,
                lineHeight: 1.24,
                color: "#1F1A17",
              }}
            >
              {headline}
            </div>
          )}
        </div>
      )}

      {/* Top-Right Hand-Inked Brand Stamp + Live Panel Counter */}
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
            backgroundColor: "#1F1A17",
            border: "2px solid #1F1A17",
            boxShadow: "3px 3px 0 rgba(163, 34, 26, 0.78)",
            fontFamily: V5_FONTS.mono,
            fontSize: 13.5,
            fontWeight: 900,
            letterSpacing: 1.8,
            color: "#FAF2E1",
          }}
        >
          BÒ HỌC LỊCH SỬ
        </div>
        {curKey.panelTag && (
          <div
            style={{
              padding: "4px 12px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 251, 242, 0.92)",
              border: "2px solid #1F1A17",
              fontFamily: V5_FONTS.mono,
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: 1.1,
              color: "#2F6F73",
            }}
          >
            {curKey.panelTag}
          </div>
        )}
      </div>

      {/* Hand-Inked Dramatic Comic Quote Callout (Pops in beside Panel 2 during Dialogue!) */}
      {quoteOpacity > 0.01 && panelQuote && (
        <div
          style={{
            position: "absolute",
            left: compact ? 28 : 44,
            top: compact ? 220 : 196,
            maxWidth: compact ? 420 : 410,
            zIndex: 21,
            padding: "16px 20px",
            borderRadius: 12,
            backgroundColor: "rgba(255, 250, 238, 0.96)",
            border: "3px solid #1F1A17",
            boxShadow: "6px 6px 0 #1F1A17",
            opacity: quoteOpacity,
            transform: `translateY(${interpolate(quoteIn, [0, 1], [16, 0])}px) rotate(-1.2deg)`,
          }}
        >
          <div
            style={{
              fontFamily: COMIC_SERIF,
              fontSize: 42,
              lineHeight: 0.55,
              color: "#A3221A",
              fontWeight: 800,
              marginBottom: 8,
            }}
          >
            “
          </div>
          <div
            style={{
              fontFamily: COMIC_SERIF,
              fontStyle: "italic",
              fontSize: compact ? 22 : 24,
              fontWeight: 700,
              lineHeight: 1.38,
              color: "#1F1A17",
            }}
          >
            {panelQuote}”
          </div>
          {panelQuoteSpeaker && (
            <div
              style={{
                marginTop: 10,
                paddingTop: 8,
                borderTop: "1.5px dashed rgba(31, 26, 23, 0.35)",
                fontFamily: V5_FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: 0.8,
                color: "#A3221A",
                textTransform: "uppercase",
              }}
            >
              {panelQuoteSpeaker}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
