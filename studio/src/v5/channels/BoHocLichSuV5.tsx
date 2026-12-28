import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { TacticalBattleV5 } from "../engines/history/TacticalBattleV5";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { ComicPanelV6 } from "../engines/history/ComicPanelV6";
import { DoodleComicStage } from "../engines/comic/DoodleComicStage";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
import { SplitCompareV5 } from "../engines/editorial/SplitCompareV5";
import { AnimatedBarChartV5 } from "../engines/editorial/AnimatedBarChartV5";
import { computeV5MouthOpen } from "../engines/editorial/lipSyncV5";

const notoSerifNormal = loadNotoSerif("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});
loadNotoSerif("italic", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});
const QUOTE_SERIF_FONT = notoSerifNormal.fontFamily;

export type BoHocLichSuV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const HIST = {
  lacquer: "#15100B",
  cream: "#FAF2E1",
  creamMuted: "#D6C5A3",
  gold: "#E59824",
  goldLight: "#FCD34D",
  vermilion: "#A3221A",
  crimson: "#DC2626",
};

function isHistoricalQuoteBeat(beat: ShowrunnerBeat, beatIndex: number): boolean {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (String(beat.visual_module || "") === "HistoricalQuote") return true;
  const hasQuote =
    (typeof vp.quote === "string" && vp.quote.trim().length > 0) ||
    (typeof vp.quoteText === "string" && vp.quoteText.trim().length > 0) ||
    (Array.isArray(vp.quoteLines) && vp.quoteLines.length > 0);
  return hasQuote && (beatIndex === 0 || vp.sceneType === "historical_quote" || Boolean(vp.quote || vp.quoteText));
}

function splitQuoteToLines(raw: string, explicitLines?: unknown): string[] {
  if (Array.isArray(explicitLines)) {
    const cleaned = explicitLines.map((l) => String(l || "").trim()).filter(Boolean);
    if (cleaned.length > 0) return cleaned;
  }
  const text = (raw || "").trim().replace(/^[“"«]+|[”"»]+$/g, "").trim();
  if (!text) return [];
  if (text.includes("\n")) {
    return text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  }
  if (text.includes(" — ")) {
    return text.split(/\s+—\s+/).map((l) => l.trim()).filter(Boolean);
  }
  if (text.includes(" / ")) {
    return text.split(/\s+\/\s+/).map((l) => l.trim()).filter(Boolean);
  }
  return [text];
}

const EMBER_SEEDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  xPct: ((i * 37 + 11) % 88) + 6,
  baseY: ((i * 53 + 17) % 84) + 10,
  size: 2.2 + (i % 4) * 1.15,
  speed: 0.35 + (i % 5) * 0.14,
  phase: i * 1.13,
  sway: 10 + (i % 3) * 9,
  tint: i % 3 === 0 ? "#FDE68A" : i % 3 === 1 ? "#F59E0B" : "#FCA5A5",
}));

/**
 * Epic Cinematic Opening Beat — Immortal Historical Quote / Poem / Folk Verse.
 * Full-bleed dark lacquer + real archival texture/painting with slow Ken Burns drift,
 * warm golden torchlight sweep, delicate floating embers, bold Vietnamese Noto Serif
 * staggered reveal, subtle vermilion imperial seal ("SỬ VIỆT"), and chronicle attribution.
 */
const HistoricalQuoteIntro: React.FC<{
  beat: ShowrunnerBeat;
  compact: boolean;
}> = ({ beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const vp = (beat.visualProps || {}) as Record<string, any>;

  const rawQuote = String(vp.quote || vp.quoteText || beat.headline || "").trim();
  const lines = splitQuoteToLines(rawQuote, vp.quoteLines);
  const authorLine = String(
    vp.quoteAuthor || vp.author || vp.source || beat.source_credit || "Đại Việt Sử Ký Toàn Thư"
  ).trim();
  const sealText = String(vp.sealText || "SỬ VIỆT").trim();
  const sealWords = sealText.split(/\s+/).filter(Boolean);
  const eraTag = String(vp.eraTag || beat.kicker || "BIÊN NIÊN SỬ VIỆT").trim();
  const kickerShort = (beat.kicker || "").split("·")[0].trim();

  const imgRel = (typeof vp.backdropSrc === "string" && vp.backdropSrc) ||
    (typeof vp.src === "string" && vp.src) ||
    beat.asset_path ||
    "";

  const zoomScale = interpolate(frame, [0, Math.max(120, durationInFrames)], [1.04, 1.13], {
    extrapolateRight: "clamp",
  });
  const driftY = interpolate(frame, [0, Math.max(120, durationInFrames)], [8, -12], {
    extrapolateRight: "clamp",
  });
  const sweepX = interpolate(frame, [0, Math.max(150, durationInFrames)], [-45, 115], {
    extrapolateRight: "clamp",
  });

  const headerEnter = spring({ frame, fps, config: { damping: 24, stiffness: 62 } });
  const sealEnter = spring({
    frame: Math.max(0, frame - (12 + lines.length * 10)),
    fps,
    config: { damping: 20, stiffness: 75 },
  });
  const authorEnter = spring({
    frame: Math.max(0, frame - (16 + lines.length * 10)),
    fps,
    config: { damping: 22, stiffness: 70 },
  });

  const totalChars = lines.reduce((acc, l) => acc + l.length, 0);
  const longestLine = lines.reduce((acc, l) => Math.max(acc, l.length), 0);
  const quoteFontSize = compact
    ? longestLine > 52 || totalChars > 130
      ? 44
      : longestLine > 40
      ? 48
      : 54
    : longestLine > 56
    ? 44
    : 52;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        backgroundColor: "#0E0906",
        overflow: "hidden",
      }}
    >
      {/* Full-Bleed Dark Lacquer Archival Texture / Traditional Scroll Painting */}
      {imgRel ? (
        <div
          style={{
            position: "absolute",
            inset: -24,
            transform: `scale(${zoomScale}) translateY(${driftY}px)`,
            transformOrigin: "50% 45%",
          }}
        >
          <Img
            src={staticFile(imgRel.replace(/^\/+/, ""))}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(0.42) contrast(1.18) sepia(0.32) saturate(0.72)",
            }}
          />
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 42%, #2B1A0E 0%, #160E08 55%, #0A0604 100%)",
          }}
        />
      )}

      {/* Subtle Paper-Ink Texture Grain */}
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.14, pointerEvents: "none" }}
        preserveAspectRatio="none"
      >
        <filter id="quote-lacquer-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="11" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#quote-lacquer-grain)" />
      </svg>

      {/* Atmospheric Dark Chiaroscuro + Warm Torchlight Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(217, 134, 34, 0.22) 0%, rgba(16, 10, 6, 0.56) 54%, rgba(6, 4, 2, 0.94) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Cinematic Warm Golden Light Sweep */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(116deg, transparent ${sweepX - 24}%, rgba(252, 211, 77, 0.13) ${sweepX}%, transparent ${sweepX + 24}%)`,
          pointerEvents: "none",
        }}
      />

      {/* Delicate Floating Embers & Gold Incense Dust */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {EMBER_SEEDS.map((e) => {
          const yPos = ((e.baseY - frame * e.speed * 0.22) % 100 + 100) % 100;
          const xOffset = Math.sin(frame * 0.045 + e.phase) * e.sway;
          const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.08 + e.phase));
          return (
            <div
              key={e.id}
              style={{
                position: "absolute",
                left: `calc(${e.xPct}% + ${xOffset}px)`,
                top: `${yPos}%`,
                width: e.size,
                height: e.size,
                borderRadius: "50%",
                backgroundColor: e.tint,
                opacity: alpha,
                boxShadow: `0 0 ${e.size * 3.5}px ${e.tint}`,
              }}
            />
          );
        })}
      </div>

      {/* Top Centered Imperial Chronicle Brand Dateline */}
      <div
        style={{
          position: "absolute",
          top: compact ? 104 : 52,
          left: compact ? 52 : 120,
          right: compact ? 52 : 120,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: headerEnter,
          transform: `translateY(${interpolate(headerEnter, [0, 1], [10, 0])}px)`,
          zIndex: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: V5_FONTS.mono,
            fontSize: compact ? 23 : 19,
            fontWeight: 700,
            letterSpacing: 3.2,
            color: "#E8C67A",
            textTransform: "uppercase",
            textShadow: "0 2px 14px rgba(0,0,0,0.95)",
          }}
        >
          <span style={{ color: "#D8A642", fontSize: 11 }}>◆</span>
          <span>BÒ HỌC LỊCH SỬ</span>
          {kickerShort && (
            <>
              <span style={{ width: 24, height: 1.5, backgroundColor: "#D8A642", opacity: 0.78 }} />
              <span style={{ color: "#FAF2E1" }}>{kickerShort}</span>
            </>
          )}
          <span style={{ color: "#D8A642", fontSize: 11 }}>◆</span>
        </div>

        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 14, opacity: 0.85 }}>
          <div style={{ width: 92, height: 1.2, background: "linear-gradient(90deg, transparent, #D8A642)" }} />
          <div style={{ width: 7, height: 7, backgroundColor: "#D8A642", transform: "rotate(45deg)" }} />
          <div style={{ width: 92, height: 1.2, background: "linear-gradient(90deg, #D8A642, transparent)" }} />
        </div>
      </div>

      {/* Center Hero Immortal Quote Stage (Zero Cluttered Boxes — Pure Cinematic Gravitas) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: compact ? "230px 76px 390px 76px" : "120px 180px 180px 180px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          zIndex: 16,
        }}
      >
        {/* Ornamental Antique-Gold Opening Quotation Mark */}
        <div
          style={{
            fontFamily: QUOTE_SERIF_FONT,
            fontSize: compact ? 132 : 108,
            lineHeight: 0.55,
            color: "#D8A642",
            opacity: headerEnter * 0.52,
            marginBottom: compact ? 22 : 14,
            userSelect: "none",
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          “
        </div>

        {/* Staggered Vietnamese Noto Serif Quote Lines */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: compact ? 26 : 18,
            maxWidth: compact ? 920 : 1440,
          }}
        >
          {lines.map((line, idx) => {
            const lineStart = 4 + idx * 10;
            const lineAnim = spring({
              frame: Math.max(0, frame - lineStart),
              fps,
              config: { damping: 22, stiffness: 66 },
            });
            const isLastAccent = lines.length >= 2 && idx === lines.length - 1;
            const prefix = idx === 0 ? "“" : "";
            const suffix = idx === lines.length - 1 ? "”" : "";
            return (
              <div
                key={`qline-${idx}`}
                style={{
                  fontFamily: QUOTE_SERIF_FONT,
                  fontSize: quoteFontSize,
                  fontWeight: 700,
                  fontStyle: isLastAccent ? "italic" : "normal",
                  lineHeight: 1.36,
                  letterSpacing: -0.3,
                  color: isLastAccent ? "#F7D98C" : "#FAF2E1",
                  textShadow:
                    "0 8px 34px rgba(0, 0, 0, 0.96), 0 2px 10px rgba(0, 0, 0, 0.92), 0 0 42px rgba(217, 134, 34, 0.24)",
                  opacity: lineAnim,
                  transform: `translateY(${interpolate(lineAnim, [0, 1], [22, 0])}px)`,
                }}
              >
                {prefix}
                {line}
                {suffix}
              </div>
            );
          })}
        </div>

        {/* Engraved Gold Rule + Subtle Vermilion Imperial Seal ("SỬ VIỆT") + Attribution */}
        <div
          style={{
            marginTop: compact ? 52 : 34,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: compact ? 24 : 16,
          }}
        >
          {/* Thin Gold Divider with Vermilion Imperial Chop Seal */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              opacity: sealEnter,
              transform: `scale(${interpolate(sealEnter, [0, 1], [0.88, 1])})`,
            }}
          >
            <div style={{ width: compact ? 112 : 140, height: 1.5, background: "linear-gradient(90deg, transparent, rgba(216,166,66,0.75))" }} />

            {/* Subtle Traditional Vermilion Imperial Seal Stamp */}
            <div
              style={{
                width: compact ? 70 : 60,
                height: compact ? 70 : 60,
                borderRadius: 6,
                border: "2.5px solid rgba(196, 48, 38, 0.88)",
                backgroundColor: "rgba(138, 24, 18, 0.30)",
                boxShadow: "inset 0 0 0 2px rgba(196, 48, 38, 0.36), 0 6px 20px rgba(0,0,0,0.65)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(-3deg)",
                lineHeight: 1.08,
              }}
            >
              {sealWords.slice(0, 2).map((w, wi) => (
                <span
                  key={wi}
                  style={{
                    fontFamily: QUOTE_SERIF_FONT,
                    fontSize: compact ? 19 : 16,
                    fontWeight: 800,
                    letterSpacing: 1.8,
                    color: "#F2796E",
                    textShadow: "0 1px 4px rgba(0,0,0,0.7)",
                  }}
                >
                  {w}
                </span>
              ))}
            </div>

            <div style={{ width: compact ? 112 : 140, height: 1.5, background: "linear-gradient(90deg, rgba(216,166,66,0.75), transparent)" }} />
          </div>

          {/* Author & Chronicle Year Attribution */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              opacity: authorEnter,
              transform: `translateY(${interpolate(authorEnter, [0, 1], [12, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: QUOTE_SERIF_FONT,
                fontSize: compact ? 31 : 27,
                fontWeight: 600,
                fontStyle: "italic",
                color: "#E8C67A",
                letterSpacing: 0.3,
                textShadow: "0 4px 18px rgba(0,0,0,0.95)",
              }}
            >
              — {authorLine}
            </div>
            <div
              style={{
                fontFamily: V5_FONTS.mono,
                fontSize: compact ? 18 : 16,
                fontWeight: 600,
                letterSpacing: 2.6,
                color: "rgba(250, 242, 225, 0.68)",
                textTransform: "uppercase",
                textShadow: "0 2px 12px rgba(0,0,0,0.95)",
              }}
            >
              {eraTag}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Illustrated Lacquer-Ink Mountain Ambush Hook (Bò Học Lịch Sử Signature Scene).
 * 100% Mute-Readable: viewers instantly see the narrow mountain gorge trap,
 * Ming red column marching in, Lam Sơn golden ambushers on both cliff ridges,
 * and the dramatic 10-to-1 odds — zero meaningless stock photos or random circles!
 */
const ChiLangGorgeHookScene: React.FC<{
  vp: Record<string, any>;
  compact: boolean;
}> = ({ vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 82 } });
  const march = interpolate(frame, [6, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flagWave = Math.sin(frame * 0.14) * 5;
  const enemyY = interpolate(march, [0, 1], [305, 585]);

  const leftName = String(vp.leftForceName || "LAM SƠN (PHỤC BINH)");
  const leftVal = String(vp.leftForceValue || "10.000");
  const rightName = String(vp.rightForceName || "QUÂN MINH (LIỄU THĂNG)");
  const rightVal = String(vp.rightForceValue || "100.000");
  const ratioText = String(vp.ratioBadge || "1 CHỌI 10");

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: "#140E09", overflow: "hidden" }}>
      {/* Warm Ink-Scroll Dawn Sky & Limestone Gorge Illustration */}
      <svg
        viewBox={compact ? "0 0 1080 1920" : "0 0 1920 1080"}
        preserveAspectRatio="xMidYMid slice"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <linearGradient id="gorge-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1A110B" />
            <stop offset="38%" stopColor="#3B2314" />
            <stop offset="68%" stopColor="#6E3B1E" />
            <stop offset="100%" stopColor="#140D08" />
          </linearGradient>
          <radialGradient id="gorge-sun" cx="50%" cy="40%" r="36%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#D97706" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#140D08" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x={0} y={0} width={compact ? 1080 : 1920} height={compact ? 1920 : 1080} fill="url(#gorge-sky)" />
        <rect x={0} y={0} width={compact ? 1080 : 1920} height={compact ? 1920 : 1080} fill="url(#gorge-sun)" />

        {/* Centered Dramatic Gorge Scene mapped into clean middle safe area */}
        <g transform={compact ? "translate(0, 380)" : "translate(420, 40) scale(1.0)"}>
          {/* Distant Misty Karst Peaks */}
          <path d="M 80 420 L 240 200 L 380 330 L 540 165 L 690 320 L 840 190 L 1000 420 Z" fill="#2A190E" opacity={0.68} />
          {/* Narrow Winding Gorge Floor (Death Funnel!) */}
          <path d="M 470 280 L 610 280 L 720 1080 L 360 1080 Z" fill="#2A1E15" stroke="#B45309" strokeOpacity={0.35} strokeWidth={3} />
          <path d="M 540 290 Q 565 580 530 990" fill="none" stroke="#FDE68A" strokeOpacity={0.38} strokeWidth={10} strokeDasharray="18 14" />

          {/* Towering West Limestone Cliff (Left) */}
          <path
            d="M -20 170 L 295 250 L 395 450 L 420 710 L 330 1080 L -20 1080 Z"
            fill="#1D140D"
            stroke="#D97706"
            strokeWidth={4}
            strokeOpacity={0.75}
          />
          <path
            d="M -20 260 L 240 335 L 330 510 L 355 740 L 260 1080 L -20 1080 Z"
            fill="#2B1D12"
            stroke="rgba(253, 230, 138, 0.25)"
            strokeWidth={2.5}
          />

          {/* Towering East Limestone Cliff (Right) */}
          <path
            d="M 1100 170 L 785 250 L 685 450 L 660 710 L 750 1080 L 1100 1080 Z"
            fill="#1D140D"
            stroke="#D97706"
            strokeWidth={4}
            strokeOpacity={0.75}
          />
          <path
            d="M 1100 260 L 840 335 L 750 510 L 725 740 L 820 1080 L 1100 1080 Z"
            fill="#2B1D12"
            stroke="rgba(253, 230, 138, 0.25)"
            strokeWidth={2.5}
          />

          {/* Left Cliff Ambush Flags & Silhouetted Spearmen (Lam Sơn — GOLD) */}
          {[
            { x: 240, y: 405 },
            { x: 300, y: 505 },
            { x: 325, y: 630 },
          ].map((pt, i) => (
            <g key={`lf-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
              <line x1={0} y1={10} x2={0} y2={-62} stroke="#FDE68A" strokeWidth={4.5} strokeLinecap="round" />
              <path
                d={`M 2 -60 L ${54 + flagWave} -46 L 2 -28 Z`}
                fill="#F59E0B"
                stroke="#FEF3C7"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <circle cx={-12} cy={4} r={10} fill="#F59E0B" stroke="#15100B" strokeWidth={3} />
            </g>
          ))}
          <g transform="translate(185, 760)">
            <rect x={-136} y={-28} width={272} height={54} rx={10} fill="rgba(180, 83, 9, 0.92)" stroke="#FDE68A" strokeWidth={2.5} />
            <text x={0} y={8} textAnchor="middle" fill="#FEF3C7" fontSize={24} fontWeight={900} fontFamily={V5_FONTS.sans}>
              PHỤC BINH TÂY
            </text>
          </g>

          {/* Right Cliff Ambush Flags (Lam Sơn — GOLD) */}
          {[
            { x: 840, y: 405 },
            { x: 780, y: 505 },
            { x: 755, y: 630 },
          ].map((pt, i) => (
            <g key={`rf-${i}`} transform={`translate(${pt.x}, ${pt.y})`}>
              <line x1={0} y1={10} x2={0} y2={-62} stroke="#FDE68A" strokeWidth={4.5} strokeLinecap="round" />
              <path
                d={`M -2 -60 L ${-54 - flagWave} -46 L -2 -28 Z`}
                fill="#F59E0B"
                stroke="#FEF3C7"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <circle cx={12} cy={4} r={10} fill="#F59E0B" stroke="#15100B" strokeWidth={3} />
            </g>
          ))}
          <g transform="translate(895, 760)">
            <rect x={-136} y={-28} width={272} height={54} rx={10} fill="rgba(180, 83, 9, 0.92)" stroke="#FDE68A" strokeWidth={2.5} />
            <text x={0} y={8} textAnchor="middle" fill="#FEF3C7" fontSize={24} fontWeight={900} fontFamily={V5_FONTS.sans}>
              PHỤC BINH ĐÔNG
            </text>
          </g>

          {/* Animated Ambush Converging Gold Arrows into the Trap */}
          <g opacity={interpolate(frame, [28, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <path d="M 335 555 L 470 615" stroke="#FBBF24" strokeWidth={8} strokeLinecap="round" />
            <polygon points="482,621 456,624 466,600" fill="#FBBF24" />
            <path d="M 745 555 L 610 615" stroke="#FBBF24" strokeWidth={8} strokeLinecap="round" />
            <polygon points="598,621 624,624 614,600" fill="#FBBF24" />
          </g>

          {/* Marching Ming Red Army Column Walking Straight Into The Narrow Gorge! */}
          <g transform={`translate(540, ${enemyY})`}>
            {/* Red Banner Column */}
            {[-95, -45, 0].map((dy, ci) => (
              <g key={`mc-${ci}`} transform={`translate(0, ${dy})`}>
                <rect x={-52} y={-18} width={104} height={36} rx={6} fill="#B91C1C" stroke="#FECACA" strokeWidth={3} />
                <line x1={-36} y1={-12} x2={36} y2={12} stroke="#FECACA" strokeWidth={2.6} />
                <line x1={-36} y1={12} x2={36} y2={-12} stroke="#FECACA" strokeWidth={2.6} />
              </g>
            ))}
            {/* Clear Label Pill */}
            <g transform="translate(0, 56)">
              <rect x={-148} y={-24} width={296} height={46} rx={8} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={2.5} />
              <text x={0} y={8} textAnchor="middle" fill="#FEF2F2" fontSize={23} fontWeight={900} fontFamily={V5_FONTS.sans}>
                10 VẠN QUÂN MINH
              </text>
            </g>
          </g>

          {/* Narrow Gorge Tag at Bottom */}
          <g transform="translate(540, 885)">
            <rect x={-232} y={-28} width={464} height={54} rx={10} fill="rgba(12, 8, 5, 0.92)" stroke="#E59824" strokeWidth={2.8} />
            <text x={0} y={8} textAnchor="middle" fill="#FCD34D" fontSize={23} fontWeight={900} fontFamily={V5_FONTS.mono}>
              HẺM NÚI CHI LĂNG (RỘNG 1–3 KM)
            </text>
          </g>
        </g>
      </svg>

      {/* Instant Mute-Readable 10:1 Force Showdown Strip right below EditorialHeaderV6 */}
      <div
        style={{
          position: "absolute",
          top: compact ? 316 : 162,
          left: compact ? 36 : 80,
          right: compact ? 36 : 80,
          padding: compact ? "16px 22px" : "14px 24px",
          borderRadius: 14,
          backgroundColor: "rgba(12, 8, 5, 0.90)",
          border: "2px solid rgba(229, 152, 36, 0.65)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.65)",
          opacity: enter,
          zIndex: 14,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 18 : 15, fontWeight: 900, color: HIST.goldLight }}>
              {leftName}
            </div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 40 : 32, fontWeight: 900, color: HIST.cream, lineHeight: 1.05 }}>
              {leftVal}
            </div>
          </div>

          <div
            style={{
              padding: "8px 18px",
              borderRadius: 10,
              backgroundColor: HIST.gold,
              color: "#15100B",
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 24 : 20,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {ratioText}
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 18 : 15, fontWeight: 900, color: "#FCA5A5" }}>
              {rightName}
            </div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: compact ? 40 : 32, fontWeight: 900, color: "#F87171", lineHeight: 1.05 }}>
              {rightVal}
            </div>
          </div>
        </div>

        {/* Visual 10% vs 90% Ratio Bar */}
        <div style={{ marginTop: 12, height: 14, borderRadius: 7, overflow: "hidden", display: "flex", backgroundColor: "#261B12" }}>
          <div style={{ width: `${12 * enter}%`, height: "100%", backgroundColor: HIST.gold }} />
          <div style={{ width: `${88 * enter}%`, height: "100%", backgroundColor: HIST.crimson, borderLeft: "3px solid #15100B" }} />
        </div>
      </div>
    </div>
  );
};

/** Full-Bleed Editorial Historical Line Chart (Zero Rounded Box!) */
const HistoricalLineChartV5: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  thresholdValue?: number;
  thresholdLabel?: string;
  points?: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }>;
  compact: boolean;
}> = ({
  title = "BIỂU ĐỒ DIỄN BIẾN LỊCH SỬ",
  subtitle = "DỮ LIỆU CHIẾN DỊCH",
  unit = "%",
  thresholdValue,
  thresholdLabel,
  points = [],
  compact,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = points.length > 1 ? points : [{ label: "Mốc 1", value: 100 }, { label: "Mốc 2", value: 20 }];

  const maxV = Math.max(...pts.map((p) => p.value), thresholdValue ?? 0, 1) * 1.18;
  const W = 920;
  const H = compact ? 760 : 500;
  const padX = 80;
  const padTop = 86;
  const padBottom = 72;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const coords = pts.map((p, i) => ({
    x: padX + (i / (pts.length - 1)) * plotW,
    y: padTop + plotH - (p.value / maxV) * plotH,
    ...p,
  }));

  const threshY = thresholdValue != null ? padTop + plotH - (thresholdValue / maxV) * plotH : null;
  const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#17110C",
        padding: compact ? "310px 44px 310px 44px" : "150px 100px 140px 100px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 20,
      }}
    >
      <div style={{ borderBottom: "2px solid rgba(229,152,36,0.45)", paddingBottom: 14 }}>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: HIST.gold }}>
          {subtitle}
        </div>
        <div style={{ fontFamily: V5_FONTS.serifHistory, fontSize: compact ? 36 : 32, fontWeight: 900, color: HIST.cream, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", flex: 1, overflow: "visible" }}>
        <defs>
          <linearGradient id="hist-area-v6-clean" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={HIST.gold} stopOpacity="0.34" />
            <stop offset="100%" stopColor={HIST.gold} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const gy = padTop + plotH * t;
          return <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="rgba(245, 222, 179, 0.16)" strokeWidth={1.4} />;
        })}
        {threshY !== null && (
          <g>
            <line x1={padX} y1={threshY} x2={W - padX} y2={threshY} stroke={HIST.crimson} strokeWidth={2.8} strokeDasharray="8 6" />
            {thresholdLabel && (
              <text x={padX + 8} y={threshY - 12} fill="#FCA5A5" fontSize={19} fontWeight={900}>
                {thresholdLabel}
              </text>
            )}
          </g>
        )}
        <path d={areaD} fill="url(#hist-area-v6-clean)" opacity={progress} />
        <path
          d={lineD}
          fill="none"
          stroke={HIST.gold}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - progress)}
        />
        {coords.map((c, idx) => {
          const visible = progress >= (idx / Math.max(1, coords.length - 1)) * 0.8;
          const color = c.isDanger ? HIST.crimson : HIST.gold;
          return (
            <g key={idx} opacity={visible ? 1 : 0}>
              <circle cx={c.x} cy={c.y} r={11} fill="#17110C" stroke={color} strokeWidth={4.5} />
              <text x={c.x} y={c.y + 36} textAnchor="middle" fill={HIST.cream} fontSize={24} fontWeight={900}>
                {c.value}
                {unit}
              </text>
              <text x={c.x} y={H - 18} textAnchor="middle" fill={HIST.creamMuted} fontSize={22} fontWeight={800}>
                {c.label}
              </text>
              {c.callout && (
                <text x={c.x} y={c.y - 24} textAnchor="middle" fill={c.isDanger ? "#FCA5A5" : "#FDE68A"} fontSize={19} fontWeight={900}>
                  {c.callout}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const ChapterCardV5: React.FC<{
  beat: ShowrunnerBeat;
  vp: Record<string, any>;
  compact: boolean;
}> = ({ beat, vp, compact }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 24, stiffness: 62 } });
  const zoomScale = interpolate(frame, [0, Math.max(120, durationInFrames)], [1.04, 1.11], { extrapolateRight: "clamp" });

  const chapterLabel = String(vp.chapterLabel || beat.kicker || "HỒI I").trim();
  const eraRange = String(vp.eraRange || vp.eraBadge || beat.statCallout || "").trim();
  const title = String(vp.title || beat.headline || "").trim();
  const subtitle = String(vp.subtitle || "").trim();
  const activeIdx = Number(vp.activeChapter ?? 0);
  const chapters: string[] = Array.isArray(vp.chapters) && vp.chapters.length > 0
    ? vp.chapters.map((c) => String(c))
    : ["I · Biên Ải", "II · Lam Sơn", "III · Triều Đường", "IV · Lệ Chi Viên", "V · Minh Oan"];
  const bgSrc =
    (typeof vp.backdropSrc === "string" && vp.backdropSrc) ||
    beat.asset_path ||
    (typeof vp.src === "string" ? vp.src : "");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#100B07",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? "120px 44px 310px 44px" : "80px 140px 215px 140px",
        textAlign: "center",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {bgSrc && (
        <Img
          src={bgSrc.startsWith("http") ? bgSrc : staticFile(bgSrc.replace(/^\//, ""))}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.22,
            filter: "sepia(0.55) contrast(1.12) brightness(0.65)",
            transform: `scale(${zoomScale})`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(216,166,66,0.12) 0%, rgba(16,11,7,0.88) 62%, rgba(10,6,3,0.98) 100%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 4, maxWidth: compact ? 920 : 1380, opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "8px 22px",
            borderRadius: 999,
            border: "1.5px solid rgba(243, 195, 90, 0.52)",
            backgroundColor: "rgba(216, 166, 66, 0.12)",
            fontFamily: V5_FONTS.mono,
            fontSize: compact ? 18 : 19,
            fontWeight: 800,
            letterSpacing: 2.6,
            color: "#F3C35A",
            textTransform: "uppercase",
          }}
        >
          <span>◆</span>
          <span>{chapterLabel}</span>
          {eraRange && (
            <>
              <span style={{ opacity: 0.5 }}>·</span>
              <span style={{ color: HIST.cream }}>{eraRange}</span>
            </>
          )}
          <span>◆</span>
        </div>

        <div
          style={{
            marginTop: compact ? 26 : 24,
            fontFamily: QUOTE_SERIF_FONT,
            fontSize: compact ? 54 : 68,
            fontWeight: 800,
            lineHeight: 1.18,
            color: HIST.cream,
            letterSpacing: -0.5,
            textShadow: "0 10px 36px rgba(0,0,0,0.92)",
          }}
        >
          {title}
        </div>

        <div style={{ margin: "24px auto 18px auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ width: 96, height: 1.5, background: "linear-gradient(90deg, transparent, #D8A642)" }} />
          <div style={{ width: 8, height: 8, backgroundColor: "#F3C35A", transform: "rotate(45deg)" }} />
          <div style={{ width: 96, height: 1.5, background: "linear-gradient(90deg, #D8A642, transparent)" }} />
        </div>

        {subtitle && (
          <div
            style={{
              fontFamily: V5_FONTS.sans,
              fontSize: compact ? 24 : 26,
              fontWeight: 600,
              color: HIST.creamMuted,
              lineHeight: 1.45,
              maxWidth: compact ? 840 : 1080,
              margin: "0 auto",
            }}
          >
            {subtitle}
          </div>
        )}

        {/* 5-Chapter Chronological Progress Strip */}
        <div
          style={{
            marginTop: compact ? 34 : 36,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: compact ? "wrap" : "nowrap",
            gap: 10,
          }}
        >
          {chapters.map((ch, i) => {
            const isActive = i === activeIdx;
            const isPast = i < activeIdx;
            return (
              <div
                key={i}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: `1.5px solid ${isActive ? "#F3C35A" : isPast ? "rgba(216,166,66,0.4)" : "rgba(214,197,163,0.18)"}`,
                  backgroundColor: isActive ? "rgba(243, 195, 90, 0.2)" : "rgba(20, 14, 9, 0.72)",
                  fontFamily: V5_FONTS.mono,
                  fontSize: compact ? 13 : 14,
                  fontWeight: isActive ? 900 : 700,
                  color: isActive ? "#FDE68A" : isPast ? "#D8A642" : "rgba(214,197,163,0.5)",
                }}
              >
                {ch}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface TimelineEventItem {
  date: string;
  title: string;
  detail?: string;
  isDanger?: boolean;
  highlight?: boolean;
}

const ChronicleTimelineV5: React.FC<{
  title?: string;
  subtitle?: string;
  events?: TimelineEventItem[];
  compact: boolean;
}> = ({
  title = "TRỤC THỜI GIAN CHÍNH SỬ",
  subtitle = "DIỄN BIẾN THEO NIÊN ĐẠI",
  events = [],
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const list = events.length > 0 ? events.slice(0, 6) : [{ date: "1442", title: "Biến cố" }];
  const lineGrow = interpolate(frame, [4, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#140F0A",
        color: HIST.cream,
        padding: compact ? "300px 44px 310px 44px" : "215px 86px 190px 86px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: compact ? 22 : 28,
        fontFamily: V5_FONTS.sans,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: "2px solid rgba(216,166,66,0.34)", paddingBottom: 14 }}>
        <div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: "#F3C35A", textTransform: "uppercase" }}>
            {subtitle}
          </div>
          <div style={{ fontFamily: QUOTE_SERIF_FONT, fontSize: compact ? 32 : 38, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
            {title}
          </div>
        </div>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
          {list.length} MỐC THỜI GIAN
        </div>
      </div>

      {/* Horizontal Chronicle Rail (16:9) or Compact 2-Column Rail (9:16) */}
      <div style={{ position: "relative", paddingTop: 14 }}>
        {!compact && (
          <div
            style={{
              position: "absolute",
              top: 34,
              left: 40,
              right: 40,
              height: 4,
              backgroundColor: "rgba(214,197,163,0.18)",
              borderRadius: 2,
            }}
          >
            <div style={{ width: `${lineGrow * 100}%`, height: "100%", background: "linear-gradient(90deg, #D8A642, #DC2626)", borderRadius: 2 }} />
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: compact ? "1fr 1fr" : `repeat(${list.length}, minmax(0, 1fr))`,
            gap: compact ? 14 : 18,
            position: "relative",
            zIndex: 2,
          }}
        >
          {list.map((ev, i) => {
            const s = spring({ frame: Math.max(0, frame - 6 - i * 6), fps, config: { damping: 18, stiffness: 86 } });
            const accentCol = ev.isDanger ? HIST.crimson : ev.highlight ? "#FCD34D" : "#D8A642";
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 10,
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: "#140F0A",
                      border: `4px solid ${accentCol}`,
                      boxShadow: `0 0 14px ${accentCol}66`,
                    }}
                  />
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 6,
                      backgroundColor: ev.isDanger ? "rgba(220,38,38,0.22)" : "rgba(216,166,66,0.18)",
                      border: `1px solid ${accentCol}`,
                      fontFamily: V5_FONTS.mono,
                      fontSize: compact ? 15 : 16,
                      fontWeight: 900,
                      color: ev.isDanger ? "#FCA5A5" : "#FDE68A",
                    }}
                  >
                    {ev.date || (ev as any).year}
                  </span>
                </div>

                <div
                  style={{
                    width: "100%",
                    flex: 1,
                    padding: compact ? "14px 14px" : "18px 18px",
                    borderRadius: 12,
                    backgroundColor: "rgba(255, 248, 232, 0.04)",
                    border: `1.5px solid ${ev.isDanger ? "rgba(220,38,38,0.45)" : "rgba(216,166,66,0.26)"}`,
                    borderTop: `4px solid ${accentCol}`,
                  }}
                >
                  <div style={{ fontSize: compact ? 20 : 21, fontWeight: 800, color: HIST.cream, lineHeight: 1.28 }}>
                    {ev.title}
                  </div>
                  {ev.detail && (
                    <div style={{ marginTop: 8, fontSize: compact ? 16 : 16.5, fontWeight: 500, color: HIST.creamMuted, lineHeight: 1.42 }}>
                      {ev.detail}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface FactionItem {
  name: string;
  role: string;
  members: string[];
  tone?: "gold" | "crimson" | "jade";
}

const PowerDiagramV5: React.FC<{
  title?: string;
  subtitle?: string;
  centerTitle?: string;
  centerSub?: string;
  factions?: FactionItem[];
  tensionNote?: string;
  compact: boolean;
}> = ({
  title = "CỤC DIỆN QUYỀN LỰC TRIỀU ĐÌNH",
  subtitle = "PHÂN TÍCH THẾ CỤC LỊCH SỬ",
  centerTitle = "NGAI VÀNG",
  centerSub = "",
  factions = [],
  tensionNote = "",
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 80 } });
  const cols = factions.length > 0 ? factions.slice(0, 3) : [];

  const toneStyle = (t?: string) => {
    if (t === "crimson") return { border: "#DC2626", bg: "rgba(220,38,38,0.12)", tag: "#FCA5A5" };
    if (t === "jade") return { border: "#10B981", bg: "rgba(16,185,129,0.12)", tag: "#6EE7B7" };
    return { border: "#D8A642", bg: "rgba(216,166,66,0.12)", tag: "#FDE68A" };
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#15100B",
        color: HIST.cream,
        padding: compact ? "290px 44px 310px 44px" : "210px 96px 190px 96px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: compact ? 18 : 22,
        fontFamily: V5_FONTS.sans,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, borderBottom: "2px solid rgba(216,166,66,0.34)", paddingBottom: 12 }}>
        <div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: "#F3C35A" }}>
            {subtitle}
          </div>
          <div style={{ fontFamily: QUOTE_SERIF_FONT, fontSize: compact ? 30 : 36, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
            {title}
          </div>
        </div>
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 10,
            backgroundColor: "rgba(216,166,66,0.16)",
            border: "2px solid #D8A642",
            textAlign: "right",
            flexShrink: 0,
          }}
        >
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 16, fontWeight: 900, color: "#FDE68A" }}>{centerTitle}</div>
          {centerSub && <div style={{ fontSize: 14, fontWeight: 700, color: HIST.creamMuted, marginTop: 2 }}>{centerSub}</div>}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: compact ? "1fr" : `repeat(${Math.max(1, cols.length)}, minmax(0, 1fr))`,
          gap: compact ? 14 : 24,
        }}
      >
        {cols.map((fac, idx) => {
          const st = toneStyle(fac.tone);
          const s = spring({ frame: Math.max(0, frame - 6 - idx * 7), fps, config: { damping: 18, stiffness: 88 } });
          return (
            <div
              key={idx}
              style={{
                padding: compact ? "18px 20px" : "24px 26px",
                borderRadius: 14,
                backgroundColor: st.bg,
                border: `2px solid ${st.border}`,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [14, 0])}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: V5_FONTS.mono, fontSize: 14, fontWeight: 900, letterSpacing: 1.5, color: st.tag, textTransform: "uppercase" }}>
                  {fac.role}
                </div>
                <div style={{ fontFamily: QUOTE_SERIF_FONT, fontSize: compact ? 26 : 28, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
                  {fac.name}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(fac.members || []).map((m, mi) => (
                  <div
                    key={mi}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      backgroundColor: "rgba(15, 10, 7, 0.68)",
                      borderLeft: `3.5px solid ${st.border}`,
                      fontSize: compact ? 18 : 19,
                      fontWeight: 600,
                      color: HIST.cream,
                      lineHeight: 1.35,
                    }}
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {tensionNote && (
        <div
          style={{
            padding: "12px 20px",
            borderRadius: 10,
            backgroundColor: "rgba(220, 38, 38, 0.16)",
            border: "1.5px solid rgba(220, 38, 38, 0.55)",
            textAlign: "center",
            fontSize: compact ? 18 : 20,
            fontWeight: 800,
            color: "#FECACA",
            opacity: enter,
          }}
        >
          ⚡ {tensionNote}
        </div>
      )}
    </div>
  );
};

const renderHistoryV5Module = (beat: ShowrunnerBeat, beatIndex: number, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (isHistoricalQuoteBeat(beat, beatIndex)) {
    return <HistoricalQuoteIntro beat={beat} compact={compact} />;
  }
  if (vp.sceneType === "chilang_gorge_hook") {
    return <ChiLangGorgeHookScene vp={vp} compact={compact} />;
  }

  switch (beat.visual_module) {
    case "ChapterCard":
      return <ChapterCardV5 beat={beat} vp={vp} compact={compact} />;
    case "DoodleComic":
      return (
        <DoodleComicStage
          panels={vp.panels || []}
          durationFrames={beat.durationFrames}
          channelTheme="history"
          eraBadge={vp.eraBadge || beat.kicker}
          headline={vp.hideHeadline ? undefined : (vp.headline || beat.headline)}
          lineBoil={vp.lineBoil !== false}
          compact={compact}
        />
      );
    case "ComicPanel":
      return (
        <ComicPanelV6
          src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
          durationFrames={beat.durationFrames}
          layout={vp.layout || "3panel_horizontal"}
          panels={vp.panels}
          eraBadge={vp.eraBadge || beat.kicker}
          headline={vp.hideHeadline ? undefined : (vp.headline || beat.headline)}
          styleLabel={vp.styleLabel}
          panelQuote={vp.panelQuote}
          panelQuoteSpeaker={vp.panelQuoteSpeaker}
          panelQuoteRange={vp.panelQuoteRange}
          paperStyle={vp.paperStyle || "dotgrid"}
          paperBg={vp.paperBg}
          lineBoil={vp.lineBoil !== false}
          compact={compact}
        />
      );
    case "ChronicleTimeline":
      return (
        <ChronicleTimelineV5
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          events={vp.events}
          compact={compact}
        />
      );
    case "PowerDiagram":
      return (
        <PowerDiagramV5
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          centerTitle={vp.centerTitle}
          centerSub={vp.centerSub}
          factions={vp.factions}
          tensionNote={vp.tensionNote}
          compact={compact}
        />
      );
    case "TacticalBattleV5":
    case "VietnamMap":
    case "TacticalMap":
    case "GeoMapV5":
      return (
        <TacticalBattleV5
          styleMode="vietnam_lacquer"
          projection={vp.projection || "vietnam"}
          center={vp.center}
          fromCenter={vp.fromCenter}
          scale={vp.scale}
          fromScale={vp.fromScale}
          highlightIsoCodes={vp.highlightIsoCodes || ["704"]}
          dangerIsoCodes={vp.dangerIsoCodes}
          pins={vp.pins}
          routes={vp.routes}
          zones={vp.zones}
          formations={vp.formations}
          clashes={vp.clashes}
          units={vp.units}
          phases={vp.phases}
          battlefield={vp.battlefield}
          reliefMap={vp.reliefMap}
          compact={compact}
        />
      );
    case "NewspaperZoom":
      return (
        <NewspaperZoomV5
          stylePreset="lacquer_history"
          masthead={vp.masthead}
          date={vp.date}
          docType={vp.docType}
          headline={vp.headline || beat.headline}
          excerptBefore={vp.excerptBefore}
          highlightedText={vp.highlightedText}
          excerptAfter={vp.excerptAfter}
          keypoints={beat.keypoints}
          compact={compact}
        />
      );
    case "SplitCompare":
      return (
        <SplitCompareV5
          stylePreset="lacquer_history"
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          left={vp.left}
          right={vp.right}
          leftTitle={vp.leftTitle}
          leftBadge={vp.leftBadge}
          leftValue={vp.leftValue}
          leftPoints={vp.leftPoints}
          rightTitle={vp.rightTitle}
          rightBadge={vp.rightBadge}
          rightValue={vp.rightValue}
          rightPoints={vp.rightPoints}
          compact={compact}
        />
      );
    case "BarChart":
      return (
        <AnimatedBarChartV5
          stylePreset="lacquer_history"
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          unit={vp.unit}
          bars={vp.bars}
          keypoints={beat.keypoints}
          compact={compact}
        />
      );
    case "LineChart":
      return (
        <HistoricalLineChartV5
          title={vp.title || beat.headline}
          subtitle={vp.subtitle}
          unit={vp.unit}
          thresholdValue={vp.thresholdValue}
          thresholdLabel={vp.thresholdLabel}
          points={vp.points}
          compact={compact}
        />
      );
    default:
      return (
        <ParallaxArchive25D
          src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
          cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
          depthText={vp.depthText}
          annotations={vp.annotations}
          headline={beat.headline}
          caption={vp.caption}
          credit={vp.storyTakeaway ? undefined : (beat.source_credit || vp.credit)}
          stylePreset="lacquer_history"
          fallbackCenter={vp.center || [106.7, 20.9]}
          fallbackIsoCodes={vp.highlightIsoCodes || ["704"]}
          portraitFrame={Boolean(vp.portraitFrame)}
          compact={compact}
        />
      );
  }
};

/** Signature Imperial Parchment-Gold BullHost Medallion (Unmistakable Bò Brand!) */
const BoSuGiaMedallion: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  isLong: boolean;
  paperZine?: boolean;
}> = ({ bundle, beat, isLong, paperZine = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = beat.cow_mood ? COW_MOOD_MAP[beat.cow_mood] : COW_MOOD_MAP.explaining;
  const mouthOpen = computeV5MouthOpen(bundle, beat, frame, fps);
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const size = isLong ? 168 : 186;

  return (
    <div
      style={{
        position: "absolute",
        right: isLong ? 34 : 26,
        bottom: isLong ? 28 : 322,
        zIndex: 24,
        transform: `scale(${pop})`,
        transformOrigin: "bottom right",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Warm Cream Parchment Medallion with Double Antique Gold or Hand-Inked Paper-Zine Rim */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: paperZine
            ? "radial-gradient(circle at 50% 42%, #FFFDF7 0%, #F4ECDC 100%)"
            : "radial-gradient(circle at 50% 42%, #FFF9EC 0%, #EFE2C6 100%)",
          border: paperZine ? "4px solid #1F1A17" : "5px solid #D8A642",
          boxShadow: paperZine
            ? "5px 5px 0 #1F1A17"
            : "0 0 0 3px #15100B, 0 14px 28px rgba(0,0,0,0.78)",
          overflow: "hidden",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ transform: "translateY(26px)" }}>
          <BullHost
            mood={mapping.mood === "shocked" || mapping.mood === "excited" ? "confident" : mapping.mood}
            pose={mapping.pose === "point_up" ? "present" : mapping.pose}
            prop={mapping.prop}
            outfit="explorer"
            lookAt={mapping.lookAt}
            mouthOpen={mouthOpen}
            chalkMode={false}
            scale={isLong ? 0.56 : 0.62}
          />
        </div>
      </div>

      {/* Brand Tag */}
      <div
        style={{
          marginTop: -18,
          zIndex: 2,
          padding: "4px 16px",
          borderRadius: 999,
          backgroundColor: paperZine ? "#1F1A17" : "#15100B",
          border: paperZine ? "2.5px solid #FAF2E1" : "2.5px solid #D8A642",
          fontFamily: V5_FONTS.mono,
          fontSize: isLong ? 14 : 16,
          fontWeight: 900,
          letterSpacing: 1.2,
          color: paperZine ? "#FAF2E1" : "#FCD34D",
          boxShadow: paperZine ? "3px 3px 0 rgba(31,26,23,0.45)" : "0 4px 12px rgba(0,0,0,0.7)",
        }}
      >
        BÒ SỬ GIA
      </div>
    </div>
  );
};

const HistoryBeatScene: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  beatIndex: number;
  isLong: boolean;
}> = ({
  bundle,
  beat,
  beatIndex,
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const vp = (beat.visualProps || {}) as Record<string, any>;
  const isQuoteIntro = isHistoricalQuoteBeat(beat, beatIndex);
  const isComic = beat.visual_module === "ComicPanel" || beat.visual_module === "DoodleComic";
  const hideTopHeader = isQuoteIntro || beat.visual_module === "ChapterCard" || isComic;
  const eraBadge = typeof vp.eraBadge === "string" ? vp.eraBadge.trim() : "";
  const storyTakeaway = !hideTopHeader && typeof vp.storyTakeaway === "string" ? vp.storyTakeaway.trim() : "";
  const takeawayAnim = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 95 } });
  const showBull = isQuoteIntro ? vp.showMascot === true && Boolean(beat.cow_mood) : Boolean(beat.cow_mood);

  // Per-beat golden-angle camera travel + unique subtle framing variant so no two beats animate identically!
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const angle = (beatIndex + 1) * 2.399963229728653;
  const panAmpX = isComic || isQuoteIntro ? 0 : Math.cos(angle) * 26;
  const panAmpY = isComic || isQuoteIntro ? 0 : Math.sin(angle) * 14;
  const zoomDir = beatIndex % 2 === 0 ? interpolate(prog, [0, 1], [1.02, 1.09]) : interpolate(prog, [0, 1], [1.09, 1.02]);
  const motionStyle: React.CSSProperties = isComic
    ? {}
    : {
        transform: `scale(${zoomDir.toFixed(4)}) translate(${((prog - 0.5) * panAmpX).toFixed(2)}px, ${((prog - 0.5) * panAmpY).toFixed(2)}px)`,
        transformOrigin: "50% 50%",
      };

  return (
    <AbsoluteFill style={{ backgroundColor: isComic ? "#F6EFE2" : HIST.lacquer, overflow: "hidden" }}>
      <AbsoluteFill style={motionStyle}>{renderHistoryV5Module(beat, beatIndex, !isLong)}</AbsoluteFill>

      {/* Deep Imperial Chiaroscuro Scrim (Skipped on bright Paper-Zine Comic pages!) */}
      {!isComic && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(8, 5, 3, 0.55) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      {!hideTopHeader && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: isLong ? 240 : 410,
            background: "linear-gradient(180deg, rgba(10,6,3,0.95) 0%, rgba(12,7,4,0.58) 58%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      {!isComic && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: isLong ? 220 : isQuoteIntro ? 360 : 420,
            background: "linear-gradient(180deg, transparent 0%, rgba(10,6,3,0.82) 48%, rgba(8,4,2,0.97) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Engraved Antique Gold Chronicle Frame Hairline (Skipped on Paper-Zine Comic pages!) */}
      {!isComic && (
        <div
          style={{
            position: "absolute",
            inset: isLong ? 20 : 20,
            border: "1px solid rgba(216, 166, 66, 0.28)",
            pointerEvents: "none",
            zIndex: 15,
          }}
        >
          {[
            { top: -1, left: -1, borderTop: "3px solid #D8A642", borderLeft: "3px solid #D8A642" },
            { top: -1, right: -1, borderTop: "3px solid #D8A642", borderRight: "3px solid #D8A642" },
            { bottom: -1, left: -1, borderBottom: "3px solid #D8A642", borderLeft: "3px solid #D8A642" },
            { bottom: -1, right: -1, borderBottom: "3px solid #D8A642", borderRight: "3px solid #D8A642" },
          ].map((corner, ci) => (
            <div key={ci} style={{ position: "absolute", width: 26, height: 26, ...corner }} />
          ))}
        </div>
      )}

      {!hideTopHeader && (
        <EditorialHeaderV6
          brand="BÒ HỌC LỊCH SỬ"
          kicker={beat.kicker}
          headline={beat.headline}
          accentColor="#D8A642"
          variant="imperial"
          isLong={isLong}
        />
      )}

      {isLong && eraBadge && !hideTopHeader && (
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 48,
            zIndex: 22,
            padding: "6px 14px",
            borderRadius: 6,
            backgroundColor: "rgba(16, 11, 7, 0.86)",
            border: "1px solid rgba(216, 166, 66, 0.45)",
            fontFamily: V5_FONTS.mono,
            fontSize: 13.5,
            fontWeight: 800,
            letterSpacing: 1.6,
            color: "#F3C35A",
          }}
        >
          {eraBadge}
        </div>
      )}

      {/* Mute-Readable Story Takeaway Pill (Shows Key Historical Point Even With Sound OFF!) */}
      {storyTakeaway && (
        <div
          style={{
            position: "absolute",
            left: isLong ? 68 : 34,
            right: isLong ? 250 : showBull ? 236 : 34,
            bottom: isLong ? 142 : 332,
            zIndex: 20,
            padding: isLong ? "12px 20px" : "14px 20px",
            borderRadius: 12,
            backgroundColor: "rgba(15, 10, 6, 0.90)",
            border: "1.8px solid rgba(229, 152, 36, 0.55)",
            borderLeft: "7px solid #E59824",
            boxShadow: "0 10px 26px rgba(0,0,0,0.68)",
            opacity: takeawayAnim,
            transform: `translateY(${interpolate(takeawayAnim, [0, 1], [12, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: V5_FONTS.sans,
              fontSize: isLong ? 22 : 27,
              fontWeight: 900,
              color: HIST.cream,
              lineHeight: 1.25,
            }}
          >
            {storyTakeaway}
          </div>
          {isLong && (beat.source_credit || vp.credit) && (
            <div
              style={{
                fontFamily: V5_FONTS.mono,
                fontSize: 13.5,
                fontWeight: 700,
                color: "rgba(244, 237, 222, 0.62)",
                marginTop: 4,
                letterSpacing: 0.4,
              }}
            >
              {beat.source_credit || vp.credit}
            </div>
          )}
        </div>
      )}

      {/* Big Safe-Zone Kinetic Subtitles (Lifted Cleanly Above Mobile Controls!) */}
      <div
        style={{
          position: "absolute",
          left: isLong ? 68 : 34,
          right: isLong ? 240 : 34,
          bottom: isLong ? 46 : 168,
          zIndex: 22,
        }}
      >
        <KineticCaptionV5
          text={beat.narration || beat.headline}
          wordTimings={beat.wordTimings}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          accentColor={isComic ? "#A3221A" : "#FCD34D"}
          textColor={isComic ? "#1F1A17" : HIST.cream}
          lightSurface={isComic}
          compact={!isLong}
        />
      </div>

      {/* Signature Bò Sử Gia Medallion Badge */}
      {showBull && <BoSuGiaMedallion bundle={bundle} beat={beat} isLong={isLong} paperZine={isComic} />}
    </AbsoluteFill>
  );
};

export const BoHocLichSuV5: React.FC<BoHocLichSuV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const TRANS_FRAMES = 3;

  return (
    <AbsoluteFill style={{ backgroundColor: HIST.lacquer, fontFamily: V5_FONTS.sans, color: HIST.cream, overflow: "hidden" }}>
      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <HistoryBeatScene bundle={bundle} beat={beat} beatIndex={idx} isLong={isLong} />
            </TransitionSeries.Sequence>
            {idx < bundle.beats.length - 1 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: TRANS_FRAMES })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, backgroundColor: "rgba(255,255,255,0.12)", zIndex: 40 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: HIST.gold }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
