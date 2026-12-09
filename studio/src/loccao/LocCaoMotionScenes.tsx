import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AlignedBeat } from "../types";
import { BaoMascot, normalizeBaoMood, normalizeBaoPose, normalizeBaoProp } from "./BaoMascot";
import { BAO_FONT, BAO_PALETTE, BAO_SAFE_ZONES, cleanDisplayText } from "./baoTheme";

export interface LocCaoSceneProps {
  beat: AlignedBeat;
  mouthOpen: number;
  isFirstBeat?: boolean;
}

function resolvePhoto(props: Record<string, any>): string {
  return String(props.photo || props.portrait || props.image || "").trim();
}

function resolveCredit(props: Record<string, any>): string {
  return cleanDisplayText(props.credit || props.photoCredit || props.sourceFooter || props.source || "");
}

function resolvePhotoCaption(props: Record<string, any>): string {
  return cleanDisplayText(props.photoCaption || props.caption || "");
}

function parseStatNumber(raw: unknown): {
  hasNumber: boolean;
  value: number;
  decimals: number;
  inlinePrefix: string;
  inlineSuffix: string;
  rawText: string;
} {
  const rawText = cleanDisplayText(String(raw ?? ""));
  const match = rawText.match(/^([^0-9.-]*)([0-9]+(?:[.,][0-9]+)?)(.*)$/);
  if (!match) {
    return { hasNumber: false, value: 0, decimals: 0, inlinePrefix: "", inlineSuffix: "", rawText };
  }
  const numStr = match[2].replace(",", ".");
  const value = Number(numStr);
  const decPart = numStr.split(".")[1];
  return {
    hasNumber: Number.isFinite(value),
    value: Number.isFinite(value) ? value : 0,
    decimals: decPart ? decPart.length : 0,
    inlinePrefix: match[1] || "",
    inlineSuffix: match[3] || "",
    rawText,
  };
}

/**
 * Self-drawing SVG checkmark using animated strokeDashoffset.
 */
const AnimatedCheckBadge: React.FC<{
  delay?: number;
  size?: number;
  color?: string;
}> = ({ delay = 8, size = 40, color = BAO_PALETTE.emerald }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 210 } });
  const draw = interpolate(frame, [delay + 4, delay + 16], [36, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${0.4 + 0.6 * pop})`,
        opacity: pop,
        flexShrink: 0,
        boxShadow: `0 6px 18px ${color}44`,
      }}
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24">
        <path
          d="M 4 12.5 L 9.5 18 L 20 6.5"
          fill="none"
          stroke="#0B1319"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="36"
          strokeDashoffset={draw}
        />
      </svg>
    </div>
  );
};

/**
 * Renders text with an animated amber highlighter pen sweep behind `highlight`.
 * Supports either an exact substring match OR `·`-separated multi-phrase highlights.
 */
const MarkerHighlightQuote: React.FC<{
  text: string;
  highlight?: string;
  delay?: number;
  darkBg?: boolean;
}> = ({ text, highlight, delay = 14 }) => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame, [delay, delay + 20], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (!highlight) {
    return <>{text}</>;
  }

  const phrases = [highlight, ...highlight.split(/[·,|]/).map((s) => s.trim())]
    .filter((s) => s.length >= 2)
    .filter((v, i, arr) => arr.indexOf(v) === i);

  // Find non-overlapping matches
  const lowerText = text.toLowerCase();
  const spans: Array<{ start: number; end: number }> = [];

  // Prefer exact full match first
  const fullIdx = lowerText.indexOf(highlight.toLowerCase());
  if (fullIdx >= 0) {
    spans.push({ start: fullIdx, end: fullIdx + highlight.length });
  } else {
    for (const p of phrases.slice(1)) {
      const idx = lowerText.indexOf(p.toLowerCase());
      if (idx >= 0) {
        const end = idx + p.length;
        const overlaps = spans.some((s) => !(end <= s.start || idx >= s.end));
        if (!overlaps) spans.push({ start: idx, end });
      }
    }
    spans.sort((a, b) => a.start - b.start);
  }

  if (spans.length === 0) {
    return <>{text}</>;
  }

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  spans.forEach((sp, i) => {
    if (sp.start > cursor) {
      nodes.push(<React.Fragment key={`t-${i}`}>{text.slice(cursor, sp.start)}</React.Fragment>);
    }
    nodes.push(
      <span
        key={`h-${i}`}
        style={{
          position: "relative",
          display: "inline",
          padding: "2px 8px",
          borderRadius: 6,
          color: BAO_PALETTE.inkDark,
          backgroundImage: `linear-gradient(90deg, ${BAO_PALETTE.amberBright} ${sweep}%, transparent ${sweep}%)`,
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
        }}
      >
        {text.slice(sp.start, sp.end)}
      </span>
    );
    cursor = sp.end;
  });
  if (cursor < text.length) {
    nodes.push(<React.Fragment key="t-end">{text.slice(cursor)}</React.Fragment>);
  }
  return <>{nodes}</>;
};

/**
 * Contextual animated widget for BaoStoryStage: ticking clock, office notification ping, or live waveform.
 */
const FloatingStageWidget: React.FC<{
  type: "clock" | "ping" | "wave" | "none";
  label?: string;
  frame: number;
  mouthOpen: number;
}> = ({ type, label, frame, mouthOpen }) => {
  if (type === "none") return null;
  const floatY = Math.sin(frame * 0.1) * 6;

  if (type === "clock") {
    const minDeg = (frame * 5.2) % 360;
    const hrDeg = (frame * 0.45) % 360;
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 20px",
          borderRadius: 16,
          backgroundColor: BAO_PALETTE.surfaceGlass,
          border: `1.5px solid ${BAO_PALETTE.amber}`,
          boxShadow: "0 12px 30px rgba(0,0,0,0.42)",
          transform: `translateY(${floatY}px)`,
        }}
      >
        <svg width="46" height="46" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" fill="#141C28" stroke={BAO_PALETTE.amber} strokeWidth="3.2" />
          <circle cx="24" cy="24" r="15" fill="none" stroke="rgba(245,166,35,0.25)" strokeWidth="2" strokeDasharray="3 4" />
          <g transform={`rotate(${hrDeg} 24 24)`}>
            <line x1="24" y1="24" x2="24" y2="14" stroke={BAO_PALETTE.ink} strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${minDeg} 24 24)`}>
            <line x1="24" y1="24" x2="24" y2="9" stroke={BAO_PALETTE.coral} strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <circle cx="24" cy="24" r="3.2" fill={BAO_PALETTE.amber} />
        </svg>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: BAO_PALETTE.amber, letterSpacing: "0.08em" }}>
            THỜI GIAN THỰC
          </div>
          <div style={{ fontSize: 23, fontWeight: 900, color: BAO_PALETTE.ink }}>
            {label || "60:00 HỌP"}
          </div>
        </div>
      </div>
    );
  }

  if (type === "ping") {
    const pingScale = 1 + 0.08 * Math.sin(frame * 0.25);
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "12px 20px",
          borderRadius: 16,
          backgroundColor: BAO_PALETTE.surfaceGlass,
          border: `1.5px solid ${BAO_PALETTE.coral}`,
          boxShadow: "0 12px 30px rgba(0,0,0,0.42)",
          transform: `translateY(${floatY}px) scale(${pingScale})`,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: BAO_PALETTE.coral,
            color: "#FFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: 900,
          }}
        >
          !
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: BAO_PALETTE.coral, letterSpacing: "0.08em" }}>
            LỊCH HỌP MỚI
          </div>
          <div style={{ fontSize: 21, fontWeight: 800, color: BAO_PALETTE.ink }}>
            {label || "+4 cuộc họp hôm nay"}
          </div>
        </div>
      </div>
    );
  }

  // "wave" live audio/voice waveform widget
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 20px",
        borderRadius: 16,
        backgroundColor: BAO_PALETTE.surfaceGlass,
        border: `1.5px solid ${BAO_PALETTE.cyan}`,
        boxShadow: "0 12px 30px rgba(0,0,0,0.42)",
        transform: `translateY(${floatY}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 4, height: 34 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const h = 8 + Math.abs(Math.sin(frame * 0.28 + i * 0.85)) * (14 + mouthOpen * 16);
          return (
            <div
              key={i}
              style={{
                width: 5,
                height: Math.round(h),
                borderRadius: 4,
                backgroundColor: i % 2 === 0 ? BAO_PALETTE.cyan : BAO_PALETTE.amber,
              }}
            />
          );
        })}
      </div>
      <div style={{ fontSize: 19, fontWeight: 800, color: BAO_PALETTE.ink }}>
        {label || "REC · VOICE"}
      </div>
    </div>
  );
};

/**
 * 1. BAO STORY STAGE
 * Animated editorial stage featuring large animated Bao + optional real archival/Wiki photo card
 * with smooth Ken Burns zoom, animated scan-highlight, source attribution badge, and floating widgets.
 */
export const BaoStoryStage: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen, isFirstBeat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = isFirstBeat ? 1 : spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const prog = frame / Math.max(1, beat.durationFrames);
  const photo = resolvePhoto(props);
  const photoCredit = resolveCredit(props);
  const photoCaption = resolvePhotoCaption(props);
  const headline = cleanDisplayText(props.headline || beat.headline);
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "TÔI LÀ BAO");
  const subline = cleanDisplayText(props.subline || props.callout || "");
  const badge = cleanDisplayText(props.badge || "");
  const widgetType = (props.widget || (photo ? "clock" : "wave")) as "clock" | "ping" | "wave" | "none";
  const widgetLabel = cleanDisplayText(props.widgetLabel || badge || "");

  const scanPos = interpolate(frame % 75, [0, 75], [-15, 115]);
  const ringRot = (frame * 0.7) % 360;
  const ringPulse = 1 + mouthOpen * 0.08 + Math.sin(frame * 0.12) * 0.025;

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 20,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Top Editorial Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 12,
          transform: `translateY(${(1 - enter) * 20}px)`,
          opacity: enter,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 19,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          {badge && (
            <div
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                backgroundColor: BAO_PALETTE.cyanSoft,
                border: `1.5px solid ${BAO_PALETTE.cyan}`,
                color: BAO_PALETTE.cyan,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {badge}
            </div>
          )}
        </div>

        <div
          style={{
            fontSize: headline.length > 42 ? 44 : 52,
            fontWeight: 900,
            lineHeight: 1.14,
            color: BAO_PALETTE.ink,
            letterSpacing: "-0.015em",
          }}
        >
          {headline}
        </div>

        {subline && (
          <div
            style={{
              fontSize: 25,
              fontWeight: 600,
              lineHeight: 1.35,
              color: BAO_PALETTE.inkSecondary,
            }}
          >
            {subline}
          </div>
        )}
      </div>

      {/* Optional Real Archival Photo Card with Ken Burns + Animated Scan Highlight */}
      {photo && (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 410,
            borderRadius: 22,
            overflow: "hidden",
            border: `2px solid ${BAO_PALETTE.borderStrong}`,
            backgroundColor: BAO_PALETTE.bgElevated,
            boxShadow: "0 18px 46px rgba(0,0,0,0.45)",
            transform: `scale(${0.95 + 0.05 * enter})`,
            opacity: enter,
          }}
        >
          <Img
            src={staticFile(photo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: props.photoPos || "center 30%",
              transform: `scale(${1.03 + 0.07 * prog}) translateX(${interpolate(prog, [0, 1], [-8, 8])}px)`,
            }}
          />
          {/* Subtle animated scanner sweep */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${scanPos}%`,
              height: 4,
              background: `linear-gradient(90deg, transparent, ${BAO_PALETTE.cyan}, ${BAO_PALETTE.amberBright}, transparent)`,
              boxShadow: `0 0 18px ${BAO_PALETTE.cyan}`,
              opacity: 0.72,
            }}
          />
          {/* Scrim + Caption & Source Attribution */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(8,11,16,0.12) 0%, rgba(8,11,16,0.05) 55%, rgba(8,11,16,0.88) 100%)",
            }}
          />
          {/* Clean top-right credit badge */}
          {photoCredit && (
            <div
              style={{
                position: "absolute",
                top: 14,
                right: 16,
                padding: "5px 12px",
                borderRadius: 8,
                backgroundColor: "rgba(13,17,23,0.82)",
                border: `1px solid ${BAO_PALETTE.borderStrong}`,
                fontSize: 14,
                fontWeight: 700,
                color: BAO_PALETTE.inkSecondary,
                maxWidth: 480,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {photoCredit}
            </div>
          )}
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              bottom: 14,
              fontSize: 19,
              fontWeight: 800,
              color: "#FFF",
              lineHeight: 1.28,
            }}
          >
            {photoCaption || "Tư liệu thực tế"}
          </div>
        </div>
      )}

      {/* Animated Bao Orbital Stage + Contextual Floating Widget */}
      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: photo ? 420 : 620,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Rotating Editorial Geometric Orbit */}
        <svg
          width={photo ? 480 : 640}
          height={photo ? 480 : 640}
          viewBox="-260 -260 520 520"
          style={{ position: "absolute", pointerEvents: "none" }}
        >
          <circle cx="0" cy="0" r={168 * ringPulse} fill={BAO_PALETTE.amberSoft} opacity="0.55" />
          <g transform={`rotate(${ringRot})`}>
            <circle
              cx="0"
              cy="0"
              r="204"
              fill="none"
              stroke={BAO_PALETTE.cyan}
              strokeWidth="2.4"
              strokeDasharray="16 14"
              opacity="0.45"
            />
            <circle cx="204" cy="0" r="7" fill={BAO_PALETTE.cyan} />
            <circle cx="-204" cy="0" r="6" fill={BAO_PALETTE.amber} />
          </g>
          <g transform={`rotate(${-ringRot * 0.6})`}>
            <circle
              cx="0"
              cy="0"
              r="236"
              fill="none"
              stroke={BAO_PALETTE.amber}
              strokeWidth="1.8"
              strokeDasharray="6 14"
              opacity="0.3"
            />
          </g>
        </svg>

        {/* Flagship Animated Bao */}
        <div style={{ position: "relative", zIndex: 4 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood)}
            pose={normalizeBaoPose(props.pose || beat.pose)}
            prop={normalizeBaoProp(props.prop || beat.prop)}
            lookAt={beat.lookAt || "audience"}
            mouthOpen={mouthOpen}
            scale={photo ? 1.46 : 1.92}
          />
        </div>

        {/* Floating Contextual Animated Widget */}
        {widgetType !== "none" && (
          <div
            style={{
              position: "absolute",
              right: 8,
              top: photo ? 18 : 42,
              zIndex: 6,
            }}
          >
            <FloatingStageWidget
              type={widgetType}
              label={widgetLabel}
              frame={frame}
              mouthOpen={mouthOpen}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 2. WIKI EVIDENCE BOARD
 * Tactile warm-cream documentary fact card with Wikipedia/Verified badge, slow Ken Burns archival photo,
 * animated highlighter sweep on key claim, self-drawing verification checkmark, and reacting PiP Bao.
 */
export const WikiEvidenceBoard: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 165 } });
  const prog = frame / Math.max(1, beat.durationFrames);

  const sourceBadge = cleanDisplayText(props.sourceBadge || beat.kicker || "WIKIPEDIA · TƯ LIỆU XÁC THỰC");
  const title = cleanDisplayText(props.title || beat.headline);
  const quote = cleanDisplayText(props.quote || props.subline || props.callout || "");
  const highlightText = cleanDisplayText(props.highlightText || "");
  const photo = resolvePhoto(props);
  const photoCredit = resolveCredit(props);
  const year = cleanDisplayText(props.year ? String(props.year) : "");
  const verifiedLabel = cleanDisplayText(props.verifiedLabel || "ĐÃ KIỂM CHỨNG");
  const sourceFooter = cleanDisplayText(props.sourceFooter || props.source || photoCredit || "Wikipedia / Nguồn công khai");

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: BAO_FONT,
      }}
    >
      {/* Tactile Warm-Cream Archival Documentary Card */}
      <div
        style={{
          position: "relative",
          backgroundColor: BAO_PALETTE.cream,
          color: BAO_PALETTE.inkDark,
          borderRadius: 26,
          border: `3px solid ${BAO_PALETTE.amber}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.52)",
          padding: "28px 30px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          transform: `translateY(${(1 - enter) * 32}px) scale(${0.96 + 0.04 * enter})`,
          opacity: enter,
        }}
      >
        {/* Top Verification Header */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            paddingBottom: 14,
            borderBottom: "2px solid rgba(20,25,35,0.12)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  backgroundColor: BAO_PALETTE.inkDark,
                  color: BAO_PALETTE.cream,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                W
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: "0.05em",
                  color: BAO_PALETTE.inkDark,
                  textTransform: "uppercase",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {sourceBadge}
              </div>
            </div>

            {year && (
              <div
                style={{
                  padding: "5px 14px",
                  borderRadius: 8,
                  backgroundColor: BAO_PALETTE.inkDark,
                  color: BAO_PALETTE.amberBright,
                  fontSize: 18,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {year}
              </div>
            )}
          </div>

          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              alignItems: "center",
              gap: 8,
              padding: "4px 14px 4px 6px",
              borderRadius: 999,
              backgroundColor: "rgba(16,185,129,0.16)",
              border: `1.5px solid ${BAO_PALETTE.emerald}`,
              fontSize: 15,
              fontWeight: 900,
              color: "#065F46",
            }}
          >
            <AnimatedCheckBadge delay={8} size={24} color={BAO_PALETTE.emerald} />
            {verifiedLabel}
          </div>
        </div>

        {/* Real Archival Photo Frame */}
        {photo && (
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 410,
              borderRadius: 16,
              overflow: "hidden",
              border: "2.5px solid #1E293B",
              backgroundColor: "#141923",
            }}
          >
            <Img
              src={staticFile(photo)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: props.photoPos || "center 24%",
                transform: `scale(${1.02 + 0.08 * prog})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, transparent 62%, rgba(10,14,20,0.82) 100%)",
              }}
            />
            {/* Editorial crop marks */}
            <div style={{ position: "absolute", top: 14, left: 14, width: 22, height: 22, borderTop: `3.5px solid ${BAO_PALETTE.amberBright}`, borderLeft: `3.5px solid ${BAO_PALETTE.amberBright}`, pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: 14, right: 14, width: 22, height: 22, borderTop: `3.5px solid ${BAO_PALETTE.amberBright}`, borderRight: `3.5px solid ${BAO_PALETTE.amberBright}`, pointerEvents: "none" }} />
            {photoCredit && (
              <div
                style={{
                  position: "absolute",
                  top: 14,
                  right: 44,
                  padding: "4px 11px",
                  borderRadius: 8,
                  backgroundColor: "rgba(13,17,23,0.80)",
                  border: `1px solid ${BAO_PALETTE.borderStrong}`,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#E2E8F0",
                  maxWidth: 480,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {photoCredit}
              </div>
            )}
            {resolvePhotoCaption(props) && (
              <div
                style={{
                  position: "absolute",
                  left: 18,
                  right: 18,
                  bottom: 12,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#FFF",
                  lineHeight: 1.28,
                }}
              >
                {resolvePhotoCaption(props)}
              </div>
            )}
          </div>
        )}

        {/* Headline & Marker-Highlighted Quote */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingRight: 12 }}>
          <div
            style={{
              fontSize: title.length > 44 ? 36 : 42,
              fontWeight: 900,
              lineHeight: 1.16,
              color: BAO_PALETTE.inkDark,
            }}
          >
            {title}
          </div>
          {quote && (
            <div
              style={{
                borderLeft: `6px solid ${BAO_PALETTE.amber}`,
                paddingLeft: 20,
                fontSize: 28,
                fontWeight: 700,
                lineHeight: 1.4,
                color: "#222B38",
              }}
            >
              “
              <MarkerHighlightQuote text={quote} highlight={highlightText} delay={12} />
              ”
            </div>
          )}
        </div>

        {/* Citation Footer (leaves right space clean for PiP Bao) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 14,
            paddingRight: 180,
            borderTop: "2px dashed rgba(20,25,35,0.16)",
            fontSize: 18,
            fontWeight: 700,
            color: BAO_PALETTE.inkDarkSoft,
          }}
        >
          <span>Nguồn: {sourceFooter}</span>
        </div>
      </div>

      {/* Reacting PiP Bao neatly anchored at bottom-right */}
      <div
        style={{
          position: "absolute",
          right: -12,
          bottom: 4,
          zIndex: 12,
          filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.45))",
        }}
      >
        <BaoMascot
          mood={normalizeBaoMood(props.mood || beat.mood || "curious")}
          pose={normalizeBaoPose(props.pose || beat.pose || "point_up")}
          prop={normalizeBaoProp(props.prop || beat.prop || "clipboard")}
          lookAt="left"
          mouthOpen={mouthOpen}
          pip
          scale={0.72}
        />
      </div>
    </div>
  );
};

/**
 * 3. KINETIC STAT MOTION
 * Heavy-motion data visualization: animated counting hero stat, spring-popped delta badge,
 * comparative animated bars OR radial SVG ring gauge, source line, and reacting PiP Bao.
 */
export const KineticStatMotion: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  const countProg = interpolate(frame, [4, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const easedCount = 1 - Math.pow(1 - countProg, 3);

  const kicker = cleanDisplayText(props.kicker || beat.kicker || "DỮ LIỆU THỰC TẾ");
  const headline = cleanDisplayText(beat.headline);
  const parsed = parseStatNumber(props.statValue ?? props.heroStat ?? "68");
  const statPrefix = cleanDisplayText(props.statPrefix || parsed.inlinePrefix);
  const statUnit = cleanDisplayText(props.statUnit || parsed.inlineSuffix);
  const statLabel = cleanDisplayText(props.statLabel || props.heroLabel || props.subline || "");
  const deltaBadge = cleanDisplayText(props.deltaBadge || "");
  const source = cleanDisplayText(props.source || props.credit || "");

  const displayNum = parsed.hasNumber
    ? (parsed.value * easedCount).toFixed(parsed.decimals)
    : parsed.rawText;

  const bars: Array<{ label: string; value: number; max?: number; accent?: boolean | string; valueText?: string }> =
    Array.isArray(props.bars) ? props.bars : [];
  const radialRaw = props.radialPercent !== undefined ? Number(props.radialPercent) : undefined;
  const hasRadial = Number.isFinite(radialRaw);
  const radialTarget = hasRadial ? Math.max(0, Math.min(100, Number(radialRaw))) : 0;
  const radialCurrent = radialTarget * easedCount;
  const photo = resolvePhoto(props);

  const deltaPop = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 12, stiffness: 220 } });

  const resolveBarColor = (accent: boolean | string | undefined, idx: number): string => {
    if (accent === "coral" || accent === "red") return BAO_PALETTE.coral;
    if (accent === "cyan" || accent === "teal") return BAO_PALETTE.cyan;
    if (accent === "emerald" || accent === "green") return BAO_PALETTE.emerald;
    if (accent === "amber" || accent === "gold" || accent === true) return BAO_PALETTE.amber;
    return idx === 0 ? BAO_PALETTE.amber : idx === 1 ? BAO_PALETTE.cyan : BAO_PALETTE.emerald;
  };

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Top Header + Optional Archival Thumbnail */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, opacity: enter }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.cyanSoft,
              border: `1.5px solid ${BAO_PALETTE.cyan}`,
              color: BAO_PALETTE.cyan,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontSize: headline.length > 42 ? 38 : 44,
              fontWeight: 900,
              lineHeight: 1.15,
              color: BAO_PALETTE.ink,
            }}
          >
            {headline}
          </div>
        </div>
        {photo && (
          <div
            style={{
              width: 122,
              height: 122,
              borderRadius: 18,
              overflow: "hidden",
              border: `2.5px solid ${BAO_PALETTE.amber}`,
              flexShrink: 0,
              boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
            }}
          >
            <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </div>

      {/* Hero Counting Stat Card */}
      <div
        style={{
          position: "relative",
          borderRadius: 24,
          backgroundColor: BAO_PALETTE.bgElevated,
          border: `2px solid ${BAO_PALETTE.borderStrong}`,
          padding: "24px 30px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          overflow: "hidden",
          transform: `scale(${0.94 + 0.06 * enter})`,
          opacity: enter,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: `linear-gradient(90deg, ${BAO_PALETTE.amber}, ${BAO_PALETTE.cyan})`,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
          <div
            style={{
              fontSize: 112,
              fontWeight: 900,
              lineHeight: 0.96,
              color: BAO_PALETTE.amberBright,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {statPrefix}
            {displayNum}
            <span style={{ fontSize: 56, color: BAO_PALETTE.cyan, marginLeft: 4 }}>{statUnit}</span>
          </div>

          {deltaBadge && (
            <div
              style={{
                padding: "9px 16px",
                borderRadius: 12,
                backgroundColor: BAO_PALETTE.emeraldSoft,
                border: `2px solid ${BAO_PALETTE.emerald}`,
                color: BAO_PALETTE.emeraldBright,
                fontSize: deltaBadge.length > 22 ? 20 : 23,
                fontWeight: 900,
                transform: `scale(${0.7 + 0.3 * deltaPop})`,
                opacity: deltaPop,
              }}
            >
              {deltaBadge}
            </div>
          )}
        </div>

        {statLabel && (
          <div style={{ fontSize: 25, fontWeight: 700, color: BAO_PALETTE.inkSecondary, lineHeight: 1.32 }}>
            {statLabel}
          </div>
        )}
      </div>

      {/* Motion Data Visualization Panel (Bars + Optional Side Radial Ring) */}
      <div
        style={{
          flex: 1,
          borderRadius: 24,
          backgroundColor: BAO_PALETTE.surface,
          border: `1.5px solid ${BAO_PALETTE.border}`,
          padding: "24px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {hasRadial && (
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <svg width={bars.length > 0 ? 196 : 250} height={bars.length > 0 ? 196 : 250} viewBox="0 0 220 220">
              <circle cx="110" cy="110" r="86" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="20" />
              <circle
                cx="110"
                cy="110"
                r="86"
                fill="none"
                stroke={BAO_PALETTE.coral}
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 86}`}
                strokeDashoffset={`${2 * Math.PI * 86 * (1 - radialCurrent / 100)}`}
                transform="rotate(-90 110 110)"
              />
              <text
                x="110"
                y="122"
                textAnchor="middle"
                fontFamily={BAO_FONT}
                fontSize="48"
                fontWeight="900"
                fill={BAO_PALETTE.ink}
              >
                {Math.round(radialCurrent)}%
              </text>
            </svg>
          </div>
        )}

        {bars.length > 0 ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
            {bars.slice(0, 4).map((bar, idx) => {
              const barSp = spring({
                frame: Math.max(0, frame - 10 - idx * 7),
                fps,
                config: { damping: 16, stiffness: 145 },
              });
              const maxVal = Number(bar.max || Math.max(...bars.map((b) => Number(b.value) || 1), 100));
              const pct = Math.max(8, Math.min(100, (Number(bar.value) / maxVal) * 100));
              const barColor = resolveBarColor(bar.accent, idx);
              const valUnit = maxVal === 100 ? "%" : "";
              return (
                <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                    <span style={{ fontSize: 22, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.25 }}>
                      {cleanDisplayText(bar.label)}
                    </span>
                    <span style={{ fontSize: 25, fontWeight: 900, color: barColor, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                      {bar.valueText || `${Math.round(Number(bar.value) * barSp)}${valUnit}`}
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 28,
                      borderRadius: 10,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      overflow: "hidden",
                      padding: 3,
                    }}
                  >
                    <div
                      style={{
                        width: `${pct * barSp}%`,
                        height: "100%",
                        borderRadius: 7,
                        backgroundColor: barColor,
                        boxShadow: `0 0 14px ${barColor}55`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : hasRadial ? (
          <div style={{ flex: 1, fontSize: 26, fontWeight: 700, color: BAO_PALETTE.inkSecondary, lineHeight: 1.4 }}>
            {statLabel || headline}
          </div>
        ) : (
          /* Auto kinetic meter fallback when only hero stat is provided */
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: BAO_PALETTE.inkMuted, letterSpacing: "0.08em" }}>
              CHỈ SỐ ĐO LƯỜNG TRỰC QUAN
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 190 }}>
              {[0.32, 0.48, 0.62, 0.78, 0.94, 0.85, 1.0].map((ratio, i) => {
                const sp = spring({ frame: Math.max(0, frame - 8 - i * 4), fps, config: { damping: 14, stiffness: 170 } });
                const isPeak = i === 6;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${Math.round(ratio * 100 * sp)}%`,
                      borderRadius: "10px 10px 4px 4px",
                      background: isPeak
                        ? `linear-gradient(180deg, ${BAO_PALETTE.amberBright}, ${BAO_PALETTE.amber})`
                        : `linear-gradient(180deg, ${BAO_PALETTE.cyan}, rgba(34,211,238,0.28))`,
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Source + Reacting PiP Bao */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, minHeight: 168 }}>
        <div
          style={{
            flex: 1,
            padding: "16px 22px",
            borderRadius: 16,
            backgroundColor: BAO_PALETTE.bgElevated,
            border: `1.5px solid ${BAO_PALETTE.border}`,
            fontSize: 19,
            fontWeight: 700,
            color: BAO_PALETTE.inkSecondary,
            lineHeight: 1.35,
          }}
        >
          <span style={{ color: BAO_PALETTE.amber, fontWeight: 900 }}>NGUỒN KIỂM CHỨNG · </span>
          {source || "Báo cáo nghiên cứu công khai"}
        </div>
        <div style={{ flexShrink: 0, marginRight: -10 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "shocked")}
            pose={normalizeBaoPose(props.pose || beat.pose || "point_up")}
            prop={normalizeBaoProp(props.prop || beat.prop || "stopwatch")}
            lookAt="left"
            mouthOpen={mouthOpen}
            pip
            scale={0.76}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 4. WORKFLOW TRANSFORM SCENE
 * Signature animated before/after or 3-step live AI workflow diagram:
 * Messy old timeline collapsing via streaming animated particles into a crisp AI checklist/email UI.
 */
export const WorkflowTransformScene: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const afterEnter = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 165 } });
  const collapseProg = interpolate(frame, [16, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const kicker = cleanDisplayText(props.kicker || beat.kicker || "AI WORKFLOW");
  const title = cleanDisplayText(props.title || beat.headline);
  const beforeLabel = cleanDisplayText(props.beforeLabel || "CÁCH CŨ · RỐI RẮM");
  const beforeTime = cleanDisplayText(props.beforeTime || "60 PHÚT");
  const beforeItems: string[] = Array.isArray(props.beforeItems)
    ? props.beforeItems.map((x: unknown) => cleanDisplayText(String(x)))
    : ["Ghi chép tay rời rạc", "Quên đầu việc sau họp", "Mất thêm 30p viết biên bản"];

  const afterLabel = cleanDisplayText(props.afterLabel || "SAU KHI DÙNG AI");
  const afterTime = cleanDisplayText(props.afterTime || "2 PHÚT");
  const steps: Array<{ num?: string; title: string; desc?: string; badge?: string }> = Array.isArray(props.steps)
    ? props.steps
    : [];
  const afterItems: string[] = Array.isArray(props.afterItems)
    ? props.afterItems.map((x: unknown) => cleanDisplayText(String(x)))
    : Array.isArray(props.resultPreview)
    ? props.resultPreview.map((x: unknown) => cleanDisplayText(String(x)))
    : [];
  const resultTitle = cleanDisplayText(props.resultTitle || "Checklist + Email Tóm Tắt");
  const source = cleanDisplayText(props.source || props.credit || "");
  const photo = resolvePhoto(props);

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 14,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Header + Optional Real Tool Photo Accent */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, opacity: enter }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "5px 15px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          <div style={{ fontSize: title.length > 42 ? 38 : 44, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>
            {title}
          </div>
        </div>
        {photo && (
          <div
            style={{
              width: 118,
              height: 118,
              borderRadius: 18,
              overflow: "hidden",
              border: `2.5px solid ${BAO_PALETTE.cyan}`,
              flexShrink: 0,
              boxShadow: "0 10px 24px rgba(0,0,0,0.4)",
            }}
          >
            <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </div>

      {/* BEFORE: Chaotic / Slow Workflow Card */}
      <div
        style={{
          borderRadius: 22,
          backgroundColor: "rgba(239, 83, 80, 0.11)",
          border: `2px solid rgba(239, 83, 80, 0.55)`,
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: interpolate(collapseProg, [0, 1], [1, 0.78]),
          transform: `scale(${interpolate(collapseProg, [0, 1], [1, 0.97])})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: "#FCA5A5", letterSpacing: "0.05em" }}>
            ✕ {beforeLabel}
          </span>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: 10,
              backgroundColor: BAO_PALETTE.coral,
              color: "#FFF",
              fontSize: 21,
              fontWeight: 900,
            }}
          >
            {beforeTime}
          </span>
        </div>

        {/* Messy animated timeline chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {beforeItems.slice(0, 4).map((item, i) => {
            const jitter = Math.sin(frame * 0.25 + i * 1.9) * (1 - collapseProg) * 3;
            return (
              <div
                key={i}
                style={{
                  padding: "10px 16px",
                  borderRadius: 12,
                  backgroundColor: "rgba(15,20,28,0.72)",
                  border: "1.5px solid rgba(239,83,80,0.45)",
                  color: "#FECACA",
                  fontSize: 21,
                  fontWeight: 700,
                  transform: `translateY(${jitter}px)`,
                  textDecoration: collapseProg > 0.65 ? "line-through" : "none",
                }}
              >
                {item}
              </div>
            );
          })}
        </div>
      </div>

      {/* ANIMATED TRANSFORM CONDUIT (Particles + Flow Chevrons) */}
      <div
        style={{
          position: "relative",
          height: 98,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="360" height="98" viewBox="0 0 360 98" style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="loccao-flow-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BAO_PALETTE.coral} />
              <stop offset="50%" stopColor={BAO_PALETTE.cyan} />
              <stop offset="100%" stopColor={BAO_PALETTE.emerald} />
            </linearGradient>
          </defs>
          {/* Animated flowing particle tracks */}
          {[110, 180, 250].map((x, idx) => {
            const py = ((frame * 4.5 + idx * 31) % 86) + 6;
            return (
              <g key={x}>
                <line x1={x} y1="4" x2={x} y2="94" stroke="url(#loccao-flow-grad)" strokeWidth="3.2" strokeDasharray="6 6" opacity="0.65" />
                <circle cx={x} cy={py} r="6.5" fill={idx === 1 ? BAO_PALETTE.amberBright : BAO_PALETTE.cyan} />
              </g>
            );
          })}
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "9px 22px",
            borderRadius: 999,
            backgroundColor: BAO_PALETTE.bg,
            border: `2.5px solid ${BAO_PALETTE.cyan}`,
            color: BAO_PALETTE.cyan,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: "0.06em",
            boxShadow: `0 0 24px ${BAO_PALETTE.cyanSoft}`,
          }}
        >
          ⚡ NÉN QUY TRÌNH · AI ENGINE
        </div>
      </div>

      {/* AFTER: Crisp Live AI Output Mockup */}
      <div
        style={{
          flex: 1,
          borderRadius: 24,
          backgroundColor: BAO_PALETTE.bgElevated,
          border: `2.5px solid ${BAO_PALETTE.emerald}`,
          boxShadow: "0 18px 46px rgba(16,185,129,0.16)",
          padding: "22px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          transform: `translateY(${(1 - afterEnter) * 28}px)`,
          opacity: afterEnter,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 900, color: BAO_PALETTE.emeraldBright, letterSpacing: "0.06em" }}>
              ✓ {afterLabel}
            </div>
            <div style={{ fontSize: 27, fontWeight: 900, color: BAO_PALETTE.ink, marginTop: 2 }}>
              {resultTitle}
            </div>
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 12,
              backgroundColor: BAO_PALETTE.emerald,
              color: BAO_PALETTE.inkDark,
              fontSize: 24,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {afterTime}
          </div>
        </div>

        {/* Either 3-step pipeline cards OR animated checklist preview rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, justifyContent: "center" }}>
          {steps.length > 0
            ? steps.slice(0, 3).map((st, idx) => {
                const sp = spring({
                  frame: Math.max(0, frame - 22 - idx * 9),
                  fps,
                  config: { damping: 16, stiffness: 175 },
                });
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "14px 18px",
                      borderRadius: 14,
                      backgroundColor: BAO_PALETTE.surface,
                      border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
                      transform: `translateX(${(1 - sp) * 24}px)`,
                      opacity: sp,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: idx === 2 ? BAO_PALETTE.emerald : BAO_PALETTE.amber,
                        color: BAO_PALETTE.inkDark,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 21,
                        fontWeight: 900,
                        flexShrink: 0,
                      }}
                    >
                      {st.num || `0${idx + 1}`}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 23, fontWeight: 800, color: BAO_PALETTE.ink }}>
                        {cleanDisplayText(st.title)}
                      </div>
                      {st.desc && (
                        <div style={{ fontSize: 18, fontWeight: 600, color: BAO_PALETTE.inkSecondary, marginTop: 2 }}>
                          {cleanDisplayText(st.desc)}
                        </div>
                      )}
                    </div>
                    {st.badge && (
                      <div
                        style={{
                          padding: "5px 12px",
                          borderRadius: 8,
                          backgroundColor: BAO_PALETTE.cyanSoft,
                          color: BAO_PALETTE.cyan,
                          fontSize: 16,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {cleanDisplayText(st.badge)}
                      </div>
                    )}
                  </div>
                );
              })
            : (afterItems.length > 0
                ? afterItems
                : ["Tóm tắt 3 quyết định chính", "Checklist việc + người phụ trách", "Bản nháp Email gửi team ngay"]
              )
                .slice(0, 4)
                .map((row, idx) => {
                  const sp = spring({
                    frame: Math.max(0, frame - 22 - idx * 8),
                    fps,
                    config: { damping: 15, stiffness: 180 },
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        padding: "13px 18px",
                        borderRadius: 14,
                        backgroundColor: BAO_PALETTE.surface,
                        border: `1.5px solid rgba(16,185,129,0.32)`,
                        transform: `translateX(${(1 - sp) * 20}px)`,
                        opacity: sp,
                      }}
                    >
                      <AnimatedCheckBadge delay={24 + idx * 8} size={32} color={BAO_PALETTE.emerald} />
                      <span style={{ fontSize: 23, fontWeight: 800, color: BAO_PALETTE.ink }}>{row}</span>
                    </div>
                  );
                })}
        </div>

        {/* Footer inside card + Mini Reacting Bao */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 4 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: BAO_PALETTE.inkMuted }}>
            {source ? `Công cụ thực tế: ${source}` : "Tối ưu thời gian · Không bỏ sót đầu việc"}
          </div>
          <div style={{ marginTop: -36, marginBottom: -20, marginRight: -12 }}>
            <BaoMascot
              mood={normalizeBaoMood(props.mood || beat.mood || "excited")}
              pose={normalizeBaoPose(props.pose || beat.pose || "present")}
              prop={normalizeBaoProp(props.prop || beat.prop || "laptop")}
              lookAt="left"
              mouthOpen={mouthOpen}
              pip
              scale={0.62}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. SPLIT VS MOTION
 * Animated Old Way vs New Way / Myth vs Reality comparison with kinetic red cross-outs
 * and sequential emerald checkmark reveals.
 */
export const SplitVsMotion: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const leftEnter = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });
  const rightEnter = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 15, stiffness: 165 } });
  const vsPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 11, stiffness: 220 } });

  const kicker = cleanDisplayText(props.kicker || beat.kicker || "SO SÁNH THỰC TẾ");
  const title = cleanDisplayText(props.title || beat.headline);
  const leftLabel = cleanDisplayText(props.leftLabel || props.leftBadge || "CÁCH CŨ");
  const rightLabel = cleanDisplayText(props.rightLabel || props.rightBadge || "CÁCH MỚI");
  const leftItems: string[] = Array.isArray(props.leftItems)
    ? props.leftItems.map((x: unknown) => cleanDisplayText(String(x)))
    : [cleanDisplayText(props.leftSub || "Làm thủ công tốn hàng giờ")];
  const rightItems: string[] = Array.isArray(props.rightItems)
    ? props.rightItems.map((x: unknown) => cleanDisplayText(String(x)))
    : [cleanDisplayText(props.rightSub || "Tự động hóa gọn gàng trong vài phút")];
  const verdict = cleanDisplayText(props.verdict || "");

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            padding: "5px 15px",
            borderRadius: 8,
            backgroundColor: BAO_PALETTE.amberSoft,
            border: `1.5px solid ${BAO_PALETTE.amber}`,
            color: BAO_PALETTE.amberBright,
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {kicker}
        </div>
        <div style={{ fontSize: title.length > 42 ? 38 : 44, fontWeight: 900, lineHeight: 1.15, color: BAO_PALETTE.ink }}>
          {title}
        </div>
      </div>

      {/* Top Panel: OLD WAY / MYTH (with kinetic red cross-out animation) */}
      <div
        style={{
          flex: 1,
          borderRadius: 22,
          backgroundColor: "rgba(127, 29, 29, 0.24)",
          border: `2px solid rgba(239, 83, 80, 0.65)`,
          padding: "22px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
          transform: `translateX(${(1 - leftEnter) * -36}px)`,
          opacity: leftEnter,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px",
            borderRadius: 10,
            backgroundColor: BAO_PALETTE.coral,
            color: "#FFF",
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: "0.05em",
          }}
        >
          ✕ {leftLabel}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {leftItems.slice(0, 3).map((item, idx) => {
            const strikeW = interpolate(frame, [16 + idx * 7, 30 + idx * 7], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 24, fontWeight: 900, color: BAO_PALETTE.coral }}>✕</span>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <span style={{ fontSize: 27, fontWeight: 700, color: "#FEE2E2", lineHeight: 1.3 }}>
                    {item}
                  </span>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "52%",
                      height: 4,
                      width: `${strikeW}%`,
                      backgroundColor: BAO_PALETTE.coral,
                      borderRadius: 2,
                      opacity: 0.9,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Center Animated VS Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "-4px 0" }}>
        <div style={{ flex: 1, height: 3, background: `linear-gradient(90deg, transparent, ${BAO_PALETTE.amber})` }} />
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            backgroundColor: BAO_PALETTE.amber,
            color: BAO_PALETTE.inkDark,
            border: `4px solid ${BAO_PALETTE.bg}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            fontWeight: 900,
            boxShadow: `0 0 26px ${BAO_PALETTE.amberSoft}`,
            transform: `scale(${0.6 + 0.4 * vsPop})`,
          }}
        >
          VS
        </div>
        <div style={{ flex: 1, height: 3, background: `linear-gradient(90deg, ${BAO_PALETTE.amber}, transparent)` }} />
      </div>

      {/* Bottom Panel: NEW WAY / REALITY (with sequential emerald checkmarks) */}
      <div
        style={{
          flex: 1.1,
          position: "relative",
          borderRadius: 22,
          backgroundColor: "rgba(6, 78, 59, 0.28)",
          border: `2.5px solid ${BAO_PALETTE.emerald}`,
          padding: "22px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
          transform: `translateX(${(1 - rightEnter) * 36}px)`,
          opacity: rightEnter,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px",
            borderRadius: 10,
            backgroundColor: BAO_PALETTE.emerald,
            color: BAO_PALETTE.inkDark,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: "0.05em",
          }}
        >
          ✓ {rightLabel}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingRight: 120 }}>
          {rightItems.slice(0, 3).map((item, idx) => {
            const itemSp = spring({
              frame: Math.max(0, frame - 16 - idx * 8),
              fps,
              config: { damping: 16, stiffness: 170 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  opacity: itemSp,
                  transform: `translateX(${(1 - itemSp) * 20}px)`,
                }}
              >
                <AnimatedCheckBadge delay={18 + idx * 8} size={32} color={BAO_PALETTE.emerald} />
                <span style={{ fontSize: 27, fontWeight: 800, color: "#ECFDF5", lineHeight: 1.3 }}>
                  {item}
                </span>
              </div>
            );
          })}
        </div>

        {/* Reacting Bao neatly positioned on right */}
        <div style={{ position: "absolute", right: -10, bottom: -14 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "confident")}
            pose={normalizeBaoPose(props.pose || beat.pose || "point_up")}
            prop={normalizeBaoProp(props.prop || beat.prop || "checklist")}
            lookAt="left"
            mouthOpen={mouthOpen}
            pip
            scale={0.74}
          />
        </div>
      </div>

      {verdict && (
        <div
          style={{
            padding: "12px 20px",
            borderRadius: 14,
            backgroundColor: BAO_PALETTE.bgElevated,
            border: `1.5px solid ${BAO_PALETTE.amber}`,
            fontSize: 21,
            fontWeight: 800,
            color: BAO_PALETTE.amberBright,
            textAlign: "center",
          }}
        >
          {verdict}
        </div>
      )}
    </div>
  );
};

/**
 * 6. BAO TWIST SCENE
 * Dramatic contrast shift with concentric expanding pulse rings, spotlight focus on hero Bao,
 * and punchy kinetic headline reveal (ideal for twistSilence & core insight pivots).
 */
export const BaoTwistScene: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const slam = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "SỰ THẬT CỐT LÕI");
  const headline = cleanDisplayText(props.headline || beat.headline);
  const highlightWord = cleanDisplayText(props.highlightWord || "");
  const subline = cleanDisplayText(props.subline || props.callout || "");
  const badge = cleanDisplayText(props.badge || "");
  const ringColor = props.pulseColor || (beat.twistSilence ? BAO_PALETTE.amber : BAO_PALETTE.cyan);

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        fontFamily: BAO_FONT,
        textAlign: "center",
      }}
    >
      {/* Dramatic Spotlight Hero Bao + Expanding Concentric Pulse Rings */}
      <div
        style={{
          position: "relative",
          width: 520,
          height: 490,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="560" height="560" viewBox="-280 -280 560 560" style={{ position: "absolute", pointerEvents: "none" }}>
          {[0, 1, 2].map((ringIdx) => {
            const phase = ((frame * 0.025 + ringIdx * 0.33) % 1);
            const r = 115 + phase * 155;
            const op = (1 - phase) * 0.55;
            return (
              <circle
                key={ringIdx}
                cx="0"
                cy="0"
                r={r}
                fill="none"
                stroke={ringColor}
                strokeWidth="3.5"
                opacity={op}
              />
            );
          })}
          <circle cx="0" cy="0" r="175" fill={ringColor} opacity="0.12" />
        </svg>

        <div style={{ position: "relative", zIndex: 4, transform: `scale(${0.84 + 0.16 * slam})` }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "shocked")}
            pose={normalizeBaoPose(props.pose || beat.pose || "point_up")}
            prop={normalizeBaoProp(props.prop || beat.prop || "lightbulb")}
            lookAt="audience"
            mouthOpen={mouthOpen}
            scale={1.72}
          />
        </div>
      </div>

      {/* High-Impact Punchline Typography */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `translateY(${(1 - slam) * 28}px)`,
          opacity: slam,
          maxWidth: 920,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              padding: "7px 20px",
              borderRadius: 999,
              backgroundColor: ringColor,
              color: BAO_PALETTE.inkDark,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          {badge && (
            <div
              style={{
                padding: "7px 16px",
                borderRadius: 999,
                backgroundColor: BAO_PALETTE.surface,
                border: `1.5px solid ${ringColor}`,
                color: ringColor,
                fontSize: 19,
                fontWeight: 800,
              }}
            >
              {badge}
            </div>
          )}
        </div>

        <div
          style={{
            fontSize: headline.length > 42 ? 48 : 58,
            fontWeight: 900,
            lineHeight: 1.15,
            color: BAO_PALETTE.ink,
            letterSpacing: "-0.02em",
          }}
        >
          <MarkerHighlightQuote text={headline} highlight={highlightWord} delay={10} darkBg />
        </div>

        {/* If highlightWord is a separate punch pill (not inside headline), display it boldly */}
        {highlightWord && !headline.toLowerCase().includes(highlightWord.toLowerCase()) && (
          <div
            style={{
              padding: "12px 30px",
              borderRadius: 16,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: "0.01em",
              boxShadow: `0 14px 36px ${BAO_PALETTE.amberSoft}`,
              transform: `rotate(-1.2deg) scale(${0.88 + 0.12 * slam})`,
            }}
          >
            {highlightWord}
          </div>
        )}

        {subline && (
          <div
            style={{
              padding: "16px 26px",
              borderRadius: 16,
              backgroundColor: BAO_PALETTE.surfaceGlass,
              border: `1.5px solid ${BAO_PALETTE.borderStrong}`,
              fontSize: 27,
              fontWeight: 700,
              lineHeight: 1.38,
              color: BAO_PALETTE.inkSecondary,
            }}
          >
            {subline}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 7. ACTION CHECKLIST MOTION
 * Sequential 3-step actionable card sequence with pop-in checkmarks, badges, optional photo accent,
 * and energetic cheering Bao.
 */
export const ActionChecklistMotion: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "LÀM NGAY HÔM NAY");
  const title = cleanDisplayText(props.title || beat.headline);
  const footerNote = cleanDisplayText(props.footerNote || props.subline || "Lưu lại & thử ngay ở cuộc họp kế tiếp!");
  const photo = resolvePhoto(props);

  const rawItems: Array<{ step?: string; title: string; detail?: string; badge?: string }> =
    Array.isArray(props.items)
      ? props.items
      : Array.isArray(props.steps)
      ? props.steps.map((s: any) => ({ step: s.num, title: s.title, detail: s.desc, badge: s.badge }))
      : [
          { step: "01", title: "Ghi âm cuộc họp (hoặc bật transcript)", detail: "Dùng Whisper / Google Meet / NotebookLM", badge: "30 GIÂY" },
          { step: "02", title: "Chạy 1 prompt tóm tắt 3 quyết định + chủ việc", detail: "Tách rõ Người làm · Deadline · Kết quả", badge: "1 PHÚT" },
          { step: "03", title: "Dán vào Email & gửi nhóm trước khi rời phòng", detail: "Không ai quên việc, không họp lại", badge: "30 GIÂY" },
        ];

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Top Header + Optional Compact Photo Badge */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, opacity: enter }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.emerald,
              color: BAO_PALETTE.inkDark,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
          <div style={{ fontSize: title.length > 40 ? 40 : 46, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>
            {title}
          </div>
        </div>

        {photo && (
          <div
            style={{
              width: 132,
              height: 132,
              borderRadius: 18,
              overflow: "hidden",
              border: `2.5px solid ${BAO_PALETTE.amber}`,
              flexShrink: 0,
              boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
            }}
          >
            <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </div>

      {/* Sequential Animated Action Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, justifyContent: "center" }}>
        {rawItems.slice(0, 4).map((item, idx) => {
          const cardDelay = 8 + idx * 11;
          const sp = spring({
            frame: Math.max(0, frame - cardDelay),
            fps,
            config: { damping: 14, stiffness: 175 },
          });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "22px 24px",
                borderRadius: 20,
                backgroundColor: BAO_PALETTE.bgElevated,
                border: `2px solid ${BAO_PALETTE.borderStrong}`,
                borderLeft: `7px solid ${idx === 0 ? BAO_PALETTE.amber : idx === 1 ? BAO_PALETTE.cyan : BAO_PALETTE.emerald}`,
                boxShadow: "0 12px 30px rgba(0,0,0,0.34)",
                transform: `translateY(${(1 - sp) * 28}px) scale(${0.95 + 0.05 * sp})`,
                opacity: sp,
              }}
            >
              <AnimatedCheckBadge
                delay={cardDelay + 4}
                size={46}
                color={idx === 0 ? BAO_PALETTE.amber : idx === 1 ? BAO_PALETTE.cyan : BAO_PALETTE.emerald}
              />

              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 17, fontWeight: 900, color: BAO_PALETTE.amberBright, letterSpacing: "0.06em" }}>
                    {item.step
                      ? /^(BƯỚC|STEP)/i.test(item.step.trim())
                        ? cleanDisplayText(item.step)
                        : `BƯỚC ${cleanDisplayText(item.step)}`
                      : `BƯỚC 0${idx + 1}`}
                  </span>
                  {item.badge && (
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 6,
                        backgroundColor: BAO_PALETTE.emeraldSoft,
                        color: BAO_PALETTE.emeraldBright,
                        fontSize: 15,
                        fontWeight: 800,
                      }}
                    >
                      {cleanDisplayText(item.badge)}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 27, fontWeight: 900, color: BAO_PALETTE.ink, lineHeight: 1.22 }}>
                  {cleanDisplayText(item.title)}
                </div>
                {item.detail && (
                  <div style={{ fontSize: 20, fontWeight: 600, color: BAO_PALETTE.inkSecondary, lineHeight: 1.32 }}>
                    {cleanDisplayText(item.detail)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Celebration Row: Footer Callout + Energetic Cheering Bao */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, minHeight: 210 }}>
        <div
          style={{
            flex: 1,
            padding: "20px 24px",
            borderRadius: 20,
            background: `linear-gradient(135deg, ${BAO_PALETTE.surface}, rgba(16,185,129,0.14))`,
            border: `2px solid ${BAO_PALETTE.emerald}`,
            fontSize: 24,
            fontWeight: 800,
            color: BAO_PALETTE.ink,
            lineHeight: 1.35,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 900, color: BAO_PALETTE.emeraldBright, letterSpacing: "0.08em", marginBottom: 6 }}>
            BAO CHỐT LẠI · LOC CAO
          </div>
          {footerNote}
        </div>
        <div style={{ flexShrink: 0, marginRight: -12 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "excited")}
            pose={normalizeBaoPose(props.pose || beat.pose || "cheer")}
            prop={normalizeBaoProp(props.prop || beat.prop || "checklist")}
            lookAt="left"
            mouthOpen={mouthOpen}
            scale={0.86}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 8. PROMPT TERMINAL SCENE (High-Save AI Builder Card)
 * Live animated dark editorial prompt terminal with [VARIABLE] highlights, blinking cyan caret,
 * AI output preview drawer, and reacting Bao.
 */
export const PromptTerminalScene: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "PROMPT THỰC CHIẾN · LƯU NGAY");
  const title = cleanDisplayText(props.title || beat.headline);
  const toolBadge = cleanDisplayText(props.toolBadge || props.badge || "CHATGPT · CLAUDE · NOTEBOOKLM");
  const promptLines: string[] = Array.isArray(props.promptLines)
    ? props.promptLines.map((x: unknown) => cleanDisplayText(String(x)))
    : [
        "Vai trò: [Trợ lý vận hành dự án cấp cao]",
        "Nhiệm vụ: Trích xuất đúng 3 cột từ [Tài liệu đính kèm]:",
        "1. Quyết định đã chốt · 2. Người phụ trách duy nhất · 3. Deadline",
        "Đầu ra: Kèm Email xác nhận <= 5 dòng, không suy diễn ngoài nguồn.",
      ];
  const outputTitle = cleanDisplayText(props.outputTitle || "KẾT QUẢ AI TRẢ VỀ (CHUẨN DÙNG NGAY)");
  const outputLines: string[] = Array.isArray(props.outputLines)
    ? props.outputLines.map((x: unknown) => cleanDisplayText(String(x)))
    : [
        "✓ Bảng 3 cột rõ chủ việc & hạn chót — 0 thông tin thừa",
        "✓ Email 5 dòng copy-paste gửi nhóm trong 30 giây",
      ];
  const source = cleanDisplayText(props.source || props.footerNote || "Lưu video này để dùng lại mẫu Prompt chuẩn");

  const renderPromptWithTokens = (line: string) => {
    const parts = line.split(/(\[[^\]]+\])/g);
    return parts.map((part, i) => {
      if (part.startsWith("[") && part.endsWith("]")) {
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              padding: "1px 10px",
              margin: "0 2px",
              borderRadius: 7,
              backgroundColor: BAO_PALETTE.amberSoft,
              border: `1.5px solid ${BAO_PALETTE.amber}`,
              color: BAO_PALETTE.amberBright,
              fontWeight: 800,
            }}
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const outDelay = 12 + promptLines.length * 4;
  const outSp = spring({ frame: Math.max(0, frame - outDelay), fps, config: { damping: 15, stiffness: 165 } });
  const caretOn = Math.floor(frame / 10) % 2 === 0;

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, opacity: enter }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </span>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.cyanSoft,
              border: `1.5px solid ${BAO_PALETTE.cyan}`,
              color: BAO_PALETTE.cyan,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: "0.05em",
            }}
          >
            {toolBadge}
          </span>
        </div>
        <div style={{ fontSize: title.length > 42 ? 38 : 44, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>
          {title}
        </div>
      </div>

      {/* Live Dark Prompt Terminal Card */}
      <div
        style={{
          borderRadius: 22,
          backgroundColor: "#0A0F18",
          border: `2px solid ${BAO_PALETTE.borderStrong}`,
          boxShadow: "0 18px 42px rgba(0,0,0,0.5)",
          overflow: "hidden",
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 22px",
            backgroundColor: "#121A27",
            borderBottom: `1.5px solid ${BAO_PALETTE.border}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: BAO_PALETTE.coral }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: BAO_PALETTE.amber }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: BAO_PALETTE.emerald }} />
            <span style={{ marginLeft: 10, fontSize: 16, fontWeight: 800, color: BAO_PALETTE.inkMuted, letterSpacing: "0.06em" }}>
              PROMPT_TEMPLATE.TXT
            </span>
          </div>
          <span
            style={{
              padding: "4px 12px",
              borderRadius: 6,
              backgroundColor: BAO_PALETTE.emeraldSoft,
              color: BAO_PALETTE.emeraldBright,
              fontSize: 15,
              fontWeight: 900,
            }}
          >
            COPY-PASTE READY
          </span>
        </div>

        <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          {promptLines.slice(0, 5).map((ln, idx) => {
            const lineDelay = 8 + idx * 8;
            const sp = spring({ frame: Math.max(0, frame - lineDelay), fps, config: { damping: 16, stiffness: 185 } });
            const isLast = idx === Math.min(promptLines.length, 5) - 1;
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: sp,
                  transform: `translateX(${(1 - sp) * 18}px)`,
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 900, color: BAO_PALETTE.cyan, minWidth: 28, marginTop: 2 }}>
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div style={{ flex: 1, fontSize: 24, fontWeight: 700, color: BAO_PALETTE.ink, lineHeight: 1.38 }}>
                  {renderPromptWithTokens(ln)}
                  {isLast && caretOn && (
                    <span
                      style={{
                        display: "inline-block",
                        width: 11,
                        height: 24,
                        marginLeft: 6,
                        verticalAlign: "middle",
                        backgroundColor: BAO_PALETTE.cyan,
                        borderRadius: 2,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Output Preview + Bao */}
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: outSp, transform: `translateY(${(1 - outSp) * 20}px)` }}>
        <div
          style={{
            flex: 1,
            padding: "20px 24px",
            borderRadius: 20,
            background: `linear-gradient(135deg, ${BAO_PALETTE.bgElevated}, rgba(16,185,129,0.14))`,
            border: `2px solid ${BAO_PALETTE.emerald}`,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 900, color: BAO_PALETTE.emeraldBright, letterSpacing: "0.08em" }}>
            {outputTitle}
          </div>
          {outputLines.slice(0, 3).map((ol, i) => (
            <div key={i} style={{ fontSize: 22, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.3 }}>
              {ol}
            </div>
          ))}
          {source && (
            <div style={{ fontSize: 16, fontWeight: 700, color: BAO_PALETTE.inkMuted, marginTop: 2 }}>
              {source}
            </div>
          )}
        </div>
        <div style={{ flexShrink: 0, marginRight: -10 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "confident")}
            pose={normalizeBaoPose(props.pose || beat.pose || "present")}
            prop={normalizeBaoProp(props.prop || beat.prop || "laptop")}
            lookAt="left"
            mouthOpen={mouthOpen}
            scale={0.86}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 9. DOC X-RAY SCENE (Red-Pen CV / Email / Document Audit)
 * Animated cyan scanline + coral red-pen strikethroughs paired with emerald green fixes.
 */
export const DocXrayScene: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "SOI LỖI THỰC TẾ · X-RAY");
  const title = cleanDisplayText(props.title || beat.headline);
  const docType = cleanDisplayText(props.docType || "HỒ SƠ CV / EMAIL THỰC TẾ");
  const scanMetric = cleanDisplayText(props.scanMetric || "7,4 GIÂY QUÉT MẮT");
  const verdict = cleanDisplayText(props.verdict || "Đổi đúng câu chữ → Tăng ngay tỷ lệ được giữ lại!");
  const source = cleanDisplayText(props.source || "");

  const pairs: Array<{ bad: string; good: string; tag?: string }> = Array.isArray(props.auditPairs)
    ? props.auditPairs
    : [
        {
          tag: "CÂU SÁO RỖNG",
          bad: "Chăm chỉ, ham học hỏi, chịu được áp lực cao",
          good: "Tự động hóa báo cáo tuần bằng Python → giảm 4h xuống 15p",
        },
        {
          tag: "KHÔNG SỐ LIỆU",
          bad: "Tham gia hỗ trợ quản lý fanpage công ty",
          good: "Tăng reach tự nhiên +62% trong 90 ngày với 0đ quảng cáo",
        },
      ];

  const scanY = ((frame * 5) % 100);

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, opacity: enter }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.coral,
              color: BAO_PALETTE.ink,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </span>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amberSoft,
              border: `1.5px solid ${BAO_PALETTE.amber}`,
              color: BAO_PALETTE.amberBright,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            {scanMetric}
          </span>
        </div>
        <div style={{ fontSize: title.length > 42 ? 38 : 44, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>
          {title}
        </div>
      </div>

      {/* Document Scanner Frame */}
      <div
        style={{
          position: "relative",
          flex: 1,
          borderRadius: 22,
          backgroundColor: BAO_PALETTE.bgElevated,
          border: `2px solid ${BAO_PALETTE.borderStrong}`,
          padding: "22px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
          overflow: "hidden",
        }}
      >
        {/* Subtle animated cyan X-ray sweep line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${scanY}%`,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${BAO_PALETTE.cyan}, transparent)`,
            opacity: 0.35,
            pointerEvents: "none",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1.5px solid ${BAO_PALETTE.border}`, paddingBottom: 10 }}>
          <span style={{ fontSize: 17, fontWeight: 900, color: BAO_PALETTE.cyan, letterSpacing: "0.08em" }}>
            {docType}
          </span>
          <span style={{ fontSize: 15, fontWeight: 800, color: BAO_PALETTE.inkMuted }}>
            BÚT ĐỎ SỬA LỖI → BẢN CHUẨN
          </span>
        </div>

        {pairs.slice(0, 3).map((pair, idx) => {
          const delay = 8 + idx * 14;
          const sp = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 175 } });
          const fixSp = spring({ frame: Math.max(0, frame - (delay + 8)), fps, config: { damping: 15, stiffness: 185 } });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                padding: "16px 18px",
                borderRadius: 16,
                backgroundColor: BAO_PALETTE.surface,
                border: `1.5px solid ${BAO_PALETTE.border}`,
                opacity: sp,
                transform: `translateY(${(1 - sp) * 20}px)`,
              }}
            >
              {pair.tag && (
                <span style={{ fontSize: 15, fontWeight: 900, color: BAO_PALETTE.amberBright, letterSpacing: "0.07em" }}>
                  LỖI 0{idx + 1} · {cleanDisplayText(pair.tag)}
                </span>
              )}
              {/* Bad line with coral strike */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 14px",
                  borderRadius: 12,
                  backgroundColor: BAO_PALETTE.coralSoft,
                  borderLeft: `5px solid ${BAO_PALETTE.coral}`,
                }}
              >
                <span style={{ fontSize: 22, fontWeight: 900, color: BAO_PALETTE.coral }}>✕</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: "#FCA5A5", textDecoration: "line-through", lineHeight: 1.28 }}>
                  {cleanDisplayText(pair.bad)}
                </span>
              </div>
              {/* Fixed line in emerald */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 14px",
                  borderRadius: 12,
                  backgroundColor: BAO_PALETTE.emeraldSoft,
                  borderLeft: `5px solid ${BAO_PALETTE.emerald}`,
                  opacity: fixSp,
                  transform: `translateX(${(1 - fixSp) * 16}px)`,
                }}
              >
                <span style={{ fontSize: 22, fontWeight: 900, color: BAO_PALETTE.emeraldBright }}>✓</span>
                <span style={{ fontSize: 23, fontWeight: 800, color: BAO_PALETTE.ink, lineHeight: 1.28 }}>
                  {cleanDisplayText(pair.good)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verdict + Bao */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            flex: 1,
            padding: "18px 22px",
            borderRadius: 18,
            backgroundColor: BAO_PALETTE.bgElevated,
            border: `2px solid ${BAO_PALETTE.cyan}`,
            fontSize: 23,
            fontWeight: 800,
            color: BAO_PALETTE.ink,
            lineHeight: 1.32,
          }}
        >
          <div>{verdict}</div>
          {source && <div style={{ fontSize: 16, fontWeight: 600, color: BAO_PALETTE.inkMuted, marginTop: 6 }}>{source}</div>}
        </div>
        <div style={{ flexShrink: 0, marginRight: -10 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "skeptical")}
            pose={normalizeBaoPose(props.pose || beat.pose || "point_up")}
            prop={normalizeBaoProp(props.prop || beat.prop || "clipboard")}
            lookAt="left"
            mouthOpen={mouthOpen}
            scale={0.84}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 10. APP PIPELINE SCENE (Connected Real-Tool Automation Flow)
 * Animated multi-app node flow with glowing travelling data packets between steps.
 */
export const AppPipelineScene: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const props = beat.sceneProps || {};

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const kicker = cleanDisplayText(props.kicker || beat.kicker || "HỆ THỐNG TỰ ĐỘNG HÓA");
  const title = cleanDisplayText(props.title || beat.headline);
  const totalTimeBadge = cleanDisplayText(props.totalTimeBadge || props.badge || "TIẾT KIỆM 90% THỜI GIAN");
  const outputSummary = cleanDisplayText(props.outputSummary || props.verdict || "Chạy tự động mỗi ngày — không cần gõ tay lặp lại!");
  const source = cleanDisplayText(props.source || "");

  const nodes: Array<{ app: string; action: string; tag?: string; accent?: string }> = Array.isArray(props.nodes)
    ? props.nodes
    : [
        { app: "Google Meet", action: "Bật ghi âm minh bạch 1 chạm", tag: "ĐẦU VÀO", accent: "amber" },
        { app: "OpenAI Whisper", action: "Tách giọng tiếng Việt thành văn bản chuẩn", tag: "60 GIÂY", accent: "cyan" },
        { app: "NotebookLM", action: "Khóa bảng 3 cột không suy diễn ngoài nguồn", tag: "MIỄN PHÍ", accent: "emerald" },
        { app: "Gmail", action: "Gửi Email 5 dòng chốt việc cho cả phòng", tag: "HOÀN TẤT", accent: "amber" },
      ];

  const accentHex = (a?: string) =>
    a === "cyan" ? BAO_PALETTE.cyan : a === "emerald" ? BAO_PALETTE.emerald : a === "coral" ? BAO_PALETTE.coral : BAO_PALETTE.amber;

  return (
    <div
      style={{
        position: "absolute",
        top: BAO_SAFE_ZONES.stageTop,
        bottom: BAO_SAFE_ZONES.height - BAO_SAFE_ZONES.stageBottom,
        left: BAO_SAFE_ZONES.sideMargin,
        right: BAO_SAFE_ZONES.sideMargin,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
        fontFamily: BAO_FONT,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, opacity: enter }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.cyan,
              color: BAO_PALETTE.inkDark,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </span>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              backgroundColor: BAO_PALETTE.amber,
              color: BAO_PALETTE.inkDark,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            {totalTimeBadge}
          </span>
        </div>
        <div style={{ fontSize: title.length > 42 ? 38 : 44, fontWeight: 900, lineHeight: 1.14, color: BAO_PALETTE.ink }}>
          {title}
        </div>
      </div>

      {/* Vertical Connected App Flow */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 0 }}>
        {nodes.slice(0, 4).map((nd, idx) => {
          const delay = 6 + idx * 10;
          const sp = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 180 } });
          const color = accentHex(nd.accent || (idx === 1 ? "cyan" : idx === 2 ? "emerald" : "amber"));
          const pulsePos = ((frame * 3.2 + idx * 17) % 34);
          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "18px 22px",
                  borderRadius: 18,
                  backgroundColor: BAO_PALETTE.bgElevated,
                  border: `2px solid ${color}`,
                  boxShadow: "0 10px 26px rgba(0,0,0,0.36)",
                  opacity: sp,
                  transform: `translateY(${(1 - sp) * 22}px) scale(${0.96 + 0.04 * sp})`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    backgroundColor: color,
                    color: BAO_PALETTE.inkDark,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  0{idx + 1}
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 27, fontWeight: 900, color: BAO_PALETTE.ink }}>
                      {cleanDisplayText(nd.app)}
                    </span>
                    {nd.tag && (
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: 6,
                          backgroundColor: "rgba(255,255,255,0.08)",
                          border: `1px solid ${color}`,
                          color,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        {cleanDisplayText(nd.tag)}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 600, color: BAO_PALETTE.inkSecondary, lineHeight: 1.3 }}>
                    {cleanDisplayText(nd.action)}
                  </div>
                </div>
              </div>

              {idx < Math.min(nodes.length, 4) - 1 && (
                <div style={{ position: "relative", height: 34, display: "flex", justifyContent: "center" }}>
                  <div style={{ width: 4, height: "100%", backgroundColor: BAO_PALETTE.borderStrong, borderRadius: 4 }} />
                  <div
                    style={{
                      position: "absolute",
                      top: pulsePos,
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: color,
                      boxShadow: `0 0 12px ${color}`,
                      transform: "translateY(-50%)",
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Bottom Summary + Bao */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            flex: 1,
            padding: "18px 22px",
            borderRadius: 18,
            background: `linear-gradient(135deg, ${BAO_PALETTE.surface}, rgba(34,211,238,0.12))`,
            border: `2px solid ${BAO_PALETTE.emerald}`,
            fontSize: 23,
            fontWeight: 800,
            color: BAO_PALETTE.ink,
            lineHeight: 1.32,
          }}
        >
          <div>{outputSummary}</div>
          {source && <div style={{ fontSize: 16, fontWeight: 600, color: BAO_PALETTE.inkMuted, marginTop: 5 }}>{source}</div>}
        </div>
        <div style={{ flexShrink: 0, marginRight: -10 }}>
          <BaoMascot
            mood={normalizeBaoMood(props.mood || beat.mood || "excited")}
            pose={normalizeBaoPose(props.pose || beat.pose || "hold_prop")}
            prop={normalizeBaoProp(props.prop || beat.prop || "laptop")}
            lookAt="left"
            mouthOpen={mouthOpen}
            scale={0.84}
          />
        </div>
      </div>
    </div>
  );
};

export const SUPPORTED_LOCCAO_SCENES = [
  "BaoStoryStage",
  "WikiEvidenceBoard",
  "KineticStatMotion",
  "WorkflowTransformScene",
  "SplitVsMotion",
  "BaoTwistScene",
  "ActionChecklistMotion",
  "PromptTerminalScene",
  "DocXrayScene",
  "AppPipelineScene",
] as const;

export type LocCaoSceneName = (typeof SUPPORTED_LOCCAO_SCENES)[number];

/**
 * Dispatches any beat to the matching Loc Cao Season 3 motion scene,
 * with graceful fallback if a script passes twistSilence or an older scene alias.
 */
export const LocCaoSceneRenderer: React.FC<LocCaoSceneProps> = ({ beat, mouthOpen, isFirstBeat }) => {
  const sceneName = String(beat.scene || "").trim();

  if (beat.twistSilence && sceneName !== "BaoTwistScene") {
    return <BaoTwistScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;
  }

  switch (sceneName) {
    case "BaoStoryStage":
    case "HostStage":
    case "StoryWorld":
      return <BaoStoryStage beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "WikiEvidenceBoard":
    case "EvidenceBoard":
    case "QuoteCard":
      return <WikiEvidenceBoard beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "KineticStatMotion":
    case "KineticStatHero":
    case "DataStory":
      return <KineticStatMotion beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "WorkflowTransformScene":
    case "TimelineJourney":
    case "ConceptDiagram":
    case "CycleLoop":
      return <WorkflowTransformScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "SplitVsMotion":
    case "SplitCompare":
    case "ScaleBalance":
      return <SplitVsMotion beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "BaoTwistScene":
    case "TwistMoment":
      return <BaoTwistScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "ActionChecklistMotion":
    case "SummaryBoardV3":
    case "EditorialCardV3":
      return <ActionChecklistMotion beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "PromptTerminalScene":
      return <PromptTerminalScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "DocXrayScene":
      return <DocXrayScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    case "AppPipelineScene":
      return <AppPipelineScene beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;

    default:
      return <BaoStoryStage beat={beat} mouthOpen={mouthOpen} isFirstBeat={isFirstBeat} />;
  }
};
