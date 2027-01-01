import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY, PALETTE, STAMP_COLORS, THEMES } from "../theme";
import { SurfaceContext } from "./DynamicBackdrop";
import { CaptionChunk, EpisodeMeta, StampTone, ThemeId } from "../types";
import { cleanViewerTitle } from "../v5/UnifiedBoOutroCard";

export const FontStyles: React.FC = () => {
  return (
    <style>
      {`
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-Regular.ttf")}') format('truetype');
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-SemiBold.ttf")}') format('truetype');
          font-weight: 600;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-Bold.ttf")}') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-ExtraBold.ttf")}') format('truetype');
          font-weight: 800;
          font-style: normal;
        }
        * { box-sizing: border-box; }
      `}
    </style>
  );
};

export const ScribbleDefs: React.FC = () => {
  const frame = useCurrentFrame();
  // 6fps authentic zine line-boil
  const seed = Math.floor(frame / 5) % 8;
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        <filter id="scribble-boil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.022"
            numOctaves="2"
            seed={seed + 1}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.1"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="scribble-soft" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018"
            numOctaves="2"
            seed={seed + 11}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
};

export const PaperBackground: React.FC<{
  theme: ThemeId;
  chalkMode?: boolean;
}> = ({ theme, chalkMode = false }) => {
  const th = THEMES[theme] || THEMES["mind-lab"];
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.02) * 5;

  if (chalkMode) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: PALETTE.chalkBg,
          overflow: "hidden",
        }}
      >
        {/* Subtle chalk dust radial */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 44%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.22) 78%)",
          }}
        />
        {/* Hand-drawn chalk border (pure crisp path — 5x faster than full-screen SVG feTurbulence!) */}
        <svg
          width="1080"
          height="1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <path
            d="M 18 20 Q 540 16 1062 19 Q 1064 960 1061 1901 Q 540 1904 19 1901 Q 16 960 18 20 Z"
            fill="none"
            stroke="rgba(220,224,232,0.52)"
            strokeWidth="2.6"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: "38px 38px",
        overflow: "hidden",
      }}
    >
      {/* Organic paper-cutout shapes in corners */}
      <svg
        width="1080"
        height="1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <path
          d="M 0 0 L 390 0 Q 250 220 0 365 Z"
          fill={th.blobTopLeft}
          opacity={0.85}
        />
        <circle
          cx={955}
          cy={305 + drift * 0.6}
          r={92}
          fill={th.blobTopRight}
          opacity={0.88}
        />
        <path
          d="M 1080 1435 Q 845 1625 665 1920 L 1080 1920 Z"
          fill={th.blobBottomRight}
          opacity={0.85}
        />

        {/* Delicate floating editorial margin doodles */}
        <g stroke="#B8AF9F" strokeWidth="2.2" fill="none" opacity={0.55}>
          <path d="M 125 340 L 143 340 M 134 331 L 134 349 M 128 334 L 140 346 M 140 334 L 128 346" />
          <circle cx="228" cy="292" r="8" strokeDasharray="3 3" />
          <circle cx="576" cy="292" r="8" strokeDasharray="3 3" />
          <path d="M 1002 448 Q 1010 438 1018 448 T 1034 448" />
          <path d="M 282 146 Q 290 138 296 146 T 308 146" />
          <path d="M 1005 1280 Q 1013 1272 1020 1280" />
          <path d="M 1012 1425 L 1026 1425 M 1019 1418 L 1019 1432" />
          <path d="M 332 1785 L 346 1785 M 339 1778 L 339 1792" />
          <path d="M 632 1875 L 646 1875 M 639 1868 L 639 1882" />
          <circle cx="80" cy="1405" r="8" strokeDasharray="3 3" />
        </g>

        {/* Outer editorial ink frame (crisp hand-wobbled path — zero 2MP feTurbulence lag!) */}
        <path
          d="M 18 19 Q 540 16 1062 19 Q 1064 960 1061 1901 Q 540 1904 19 1901 Q 16 960 18 19 Z"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="2.8"
        />
        <path
          d="M 22 22 Q 540 20 1058 22"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="1.0"
          opacity={0.35}
        />
      </svg>
    </div>
  );
};

export const TopHud: React.FC<{
  meta: EpisodeMeta;
  chalkMode?: boolean;
}> = ({ meta, chalkMode = false }) => {
  const leftLabel = cleanViewerTitle(meta.hudTitle);
  return (
    <div
      style={{
        position: "absolute",
        top: 84,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: leftLabel ? "space-between" : "flex-end",
        alignItems: "center",
        gap: 16,
        zIndex: 30,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Left Episode Name pill — optional (hidden cleanly when hudTitle is omitted!) */}
      {leftLabel && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            maxWidth: 650,
            backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
            border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.45)" : PALETTE.ink}`,
            borderRadius: 10,
            padding: "8px 18px",
            boxShadow: chalkMode
              ? "0 3px 10px rgba(0,0,0,0.35)"
              : "3px 4px 0px rgba(35,33,31,0.14)",
          }}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: PALETTE.coral,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 21,
              fontWeight: 800,
              color: chalkMode ? "#F2F4F8" : PALETTE.ink,
              letterSpacing: "0.015em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {leftLabel}
          </span>
        </div>
      )}

      {/* Right Brand pill — always pinned top-right */}
      <div
        style={{
          backgroundColor: chalkMode ? "#2A2D33" : PALETTE.card,
          border: `2.4px solid ${chalkMode ? "rgba(220,224,232,0.45)" : PALETTE.ink}`,
          borderRadius: 10,
          padding: "8px 20px",
          flexShrink: 0,
          boxShadow: chalkMode
            ? "0 3px 10px rgba(0,0,0,0.35)"
            : "3px 4px 0px rgba(35,33,31,0.14)",
        }}
      >
        <span
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: chalkMode ? "#F2F4F8" : PALETTE.ink,
          }}
        >
          {meta.brand}
        </span>
      </div>
    </div>
  );
};

export const SectionHeadline: React.FC<{
  headline: string;
  accentColor: string;
  textColor?: string;
}> = ({ headline, accentColor, textColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const surf = React.useContext(SurfaceContext);
  const resolvedColor = textColor || (surf?.isDark ? surf.ink : PALETTE.ink);
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const underlineW = interpolate(frame, [2, 16], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${(1 - enter) * -18}px)`,
        opacity: enter,
        padding: "0 44px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: headline.length > 34 ? 42 : 48,
          fontWeight: 800,
          color: resolvedColor,
          letterSpacing: "-0.015em",
          lineHeight: 1.18,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          marginTop: 10,
          height: 5,
          width: `${Math.min(82, Math.max(46, headline.length * 2.1)) * (underlineW / 100)}%`,
          backgroundColor: accentColor,
          borderRadius: 4,
        }}
      />
    </div>
  );
};

export const PaperNote: React.FC<{
  children: React.ReactNode;
  kraft?: boolean;
  topRuleColor?: string;
  pinStyle?: "tape" | "pin" | "none";
  pinColor?: string;
  rotateDeg?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  kraft = false,
  topRuleColor,
  pinStyle = "tape",
  pinColor = PALETTE.teal,
  rotateDeg = -0.8,
  style,
}) => {
  return (
    <div
      style={{
        position: "relative",
        backgroundColor: kraft ? PALETTE.kraft : PALETTE.card,
        border: `2.6px solid ${PALETTE.ink}`,
        borderRadius: 4,
        boxShadow: "6px 7px 0px rgba(35,33,31,0.16)",
        transform: `rotate(${rotateDeg}deg)`,
        ...style,
      }}
    >
      {topRuleColor && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 7,
            backgroundColor: topRuleColor,
            borderBottom: `1.5px solid ${PALETTE.ink}`,
          }}
        />
      )}
      {pinStyle === "tape" && (
        <div
          style={{
            position: "absolute",
            top: -14,
            left: "50%",
            transform: "translateX(-50%) rotate(-1.5deg)",
            width: 96,
            height: 28,
            backgroundColor: PALETTE.tape,
            border: "1px solid rgba(175,140,70,0.35)",
            zIndex: 6,
          }}
        />
      )}
      {pinStyle === "pin" && (
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            transform: "translateX(-50%)",
            width: 24,
            height: 24,
            borderRadius: "50%",
            backgroundColor: pinColor,
            border: `2.5px solid ${PALETTE.ink}`,
            boxShadow: "2px 3px 0 rgba(0,0,0,0.22)",
            zIndex: 6,
          }}
        />
      )}
      {children}
    </div>
  );
};

export const ArchivalPortrait: React.FC<{
  src: string;
  caption?: string;
  objectPosition?: string;
  width?: number;
  height?: number;
  rotateDeg?: number;
  pin?: "pin" | "tape";
}> = ({
  src,
  caption,
  objectPosition = "center 20%",
  width = 300,
  height = 330,
  rotateDeg = -1.6,
  pin = "pin",
}) => {
  const lines = (caption || "").split("\n");
  return (
    <div
      style={{
        position: "relative",
        width,
        backgroundColor: "#FFFFFF",
        border: `2.4px solid ${PALETTE.ink}`,
        padding: "12px 12px 14px 12px",
        boxShadow: "5px 6px 0px rgba(35,33,31,0.18)",
        transform: `rotate(${rotateDeg}deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {pin === "pin" ? (
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transform: "translateX(-50%)",
            width: 20,
            height: 20,
            borderRadius: "50%",
            backgroundColor: PALETTE.sketchRed,
            border: `2.2px solid ${PALETTE.ink}`,
            boxShadow: "1px 2px 0 rgba(0,0,0,0.25)",
            zIndex: 4,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            top: -11,
            left: "50%",
            transform: "translateX(-50%) rotate(1.5deg)",
            width: 72,
            height: 22,
            backgroundColor: PALETTE.tape,
            zIndex: 4,
          }}
        />
      )}
      <div
        style={{
          width: "100%",
          height: height - 68,
          overflow: "hidden",
          border: `1.6px solid ${PALETTE.ink}`,
          backgroundColor: "#EAE4D6",
        }}
      >
        <img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: src.includes("_ad_") || src.includes("experiment") ? "contain" : "cover",
            objectPosition,
            backgroundColor: "#FAF7F0",
            filter: "contrast(1.03) sepia(0.08)",
          }}
        />
      </div>
      {caption && (
        <div
          style={{
            marginTop: 10,
            fontFamily: FONT_FAMILY,
            fontSize: 16,
            fontWeight: 700,
            color: PALETTE.ink,
            textAlign: "center",
            lineHeight: 1.25,
          }}
        >
          {lines.map((ln, idx) => (
            <div key={idx}>{ln}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export const RubberStamp: React.FC<{
  label: string;
  tone?: StampTone;
  delayFrames: number;
}> = ({ label, tone = "red", delayFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delayFrames) return null;

  const localF = frame - delayFrames;
  const slam = spring({
    frame: localF,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });
  const scale = interpolate(slam, [0, 1], [2.1, 1.0]);
  const opacity = interpolate(localF, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const c = STAMP_COLORS[tone] ?? STAMP_COLORS.teal ?? STAMP_COLORS.red;

  return (
    <div
      style={{
        position: "absolute",
        top: 268,
        right: 54,
        zIndex: 35,
        transform: `rotate(-10deg) scale(${scale})`,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: c.bg,
          border: `4px solid ${c.border}`,
          borderRadius: 10,
          padding: "5px 7px",
          boxShadow: "3px 4px 0 rgba(0,0,0,0.12)",
        }}
      >
        <div
          style={{
            border: `2px dashed ${c.border}`,
            borderRadius: 6,
            padding: "6px 18px",
            fontFamily: FONT_FAMILY,
            fontSize: 27,
            fontWeight: 800,
            color: c.text,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export const ComicCaptionsAndMeter: React.FC<{
  chunks: CaptionChunk[];
  currentTimeSec: number;
  totalSec: number;
  mouthVal: number;
  theme: ThemeId;
  chalkMode?: boolean;
  captionFontSize?: number;
}> = ({ chunks, currentTimeSec, totalSec, mouthVal, theme, chalkMode = false, captionFontSize = 56 }) => {
  const th = THEMES[theme] || THEMES["mind-lab"];
  const frame = useCurrentFrame();

  // Find active chunk
  const activeChunk = chunks.find(
    (c) => currentTimeSec >= c.start - 0.06 && currentTimeSec <= c.end + 0.14
  );

  const progressPct = Math.min(100, Math.max(0, (currentTimeSec / Math.max(0.1, totalSec)) * 100));

  // 19 mini waveform bars
  const barCount = 19;

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        top: 1390,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      {/* 3-5 word comic pop phrase */}
      <div
        style={{
          minHeight: 112,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px 22px",
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        {!chalkMode &&
          activeChunk &&
          activeChunk.words.map((w, idx) => {
            const isActive =
              currentTimeSec >= w.start - 0.03 && currentTimeSec <= w.end + 0.08;
            return (
              <span
                key={`${w.word}-${idx}`}
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: captionFontSize,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: isActive ? PALETTE.goldPop : "#FFFFFF",
                  WebkitTextStroke: `9px ${PALETTE.ink}`,
                  paintOrder: "stroke fill",
                  textShadow: "0px 4px 0px rgba(35,33,31,0.38)",
                  transform: isActive ? "scale(1.09) translateY(-2px)" : "scale(1)",
                  display: "inline-block",
                  transition: "transform 40ms ease",
                }}
              >
                {w.word}
              </span>
            );
          })}
      </div>

      {/* Live audio waveform bars */}
      <div
        style={{
          marginTop: 28,
          height: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
        }}
      >
        {Array.from({ length: barCount }).map((_, i) => {
          const centerDist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
          const waveShape =
            0.35 +
            0.65 * Math.abs(Math.sin(frame * 0.42 + i * 0.85)) * (1 - centerDist * 0.45);
          const h = chalkMode
            ? 5 + Math.abs(Math.sin(frame * 0.12 + i)) * 5
            : Math.max(5, 5 + mouthVal * 26 * waveShape);
          const col = i % 2 === 0 ? th.waveA : th.waveB;
          return (
            <div
              key={i}
              style={{
                width: 4.5,
                height: h,
                borderRadius: 4,
                backgroundColor: chalkMode ? (i % 2 === 0 ? "#8B80F9" : "#D6D8E0") : col,
                opacity: chalkMode ? 0.8 : 0.92,
              }}
            />
          );
        })}
      </div>

      {/* Episode progress bar */}
      <div
        style={{
          marginTop: 10,
          width: 320,
          height: 5,
          borderRadius: 4,
          backgroundColor: chalkMode ? "rgba(255,255,255,0.16)" : "rgba(35,33,31,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progressPct}%`,
            backgroundColor: th.progress,
            borderRadius: 4,
          }}
        />
      </div>
    </div>
  );
};
