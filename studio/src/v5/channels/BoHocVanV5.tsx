import React from "react";
import { AbsoluteFill, Audio, Img, Series, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, ShowrunnerBeat, ShowrunnerBundle, getChannelTheme } from "../../v4/channelThemes";
import { CostBreakdown } from "../../v4/CostBreakdown";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { ComicPanelV6 } from "../engines/history/ComicPanelV6";
import { DoodleComicStage } from "../engines/comic/DoodleComicStage";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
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
const LIT_SERIF = notoSerifNormal.fontFamily;

export type BoHocVanV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const LIT = {
  paper: "#F5EFE2",
  paperAlt: "#EAE0CC",
  deskDark: "#1A1512",
  navy: "#172554",
  burgundy: "#881337",
  brass: "#B45309",
  brassLight: "#F59E0B",
  cream: "#FAF6EE",
  creamMuted: "#D6CBB8",
};

function isLiteraryQuoteBeat(beat: ShowrunnerBeat, beatIndex: number): boolean {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (String(beat.visual_module || "") === "LiteraryQuote") return true;
  const hasQuote =
    (typeof vp.quote === "string" && vp.quote.trim().length > 0) ||
    (typeof vp.quoteText === "string" && vp.quoteText.trim().length > 0) ||
    (Array.isArray(vp.quoteLines) && vp.quoteLines.length > 0);
  return hasQuote && (beatIndex === 0 || vp.sceneType === "literary_quote");
}

function splitLitLines(raw: string, explicitLines?: unknown): string[] {
  if (Array.isArray(explicitLines)) {
    const cleaned = explicitLines.map((l) => String(l || "").trim()).filter(Boolean);
    if (cleaned.length > 0) return cleaned;
  }
  const text = (raw || "").trim().replace(/^[“"«]+|[”"»]+$/g, "").trim();
  if (!text) return [];
  if (text.includes("\n")) return text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (text.includes(" / ")) return text.split(/\s+\/\s+/).map((l) => l.trim()).filter(Boolean);
  return [text];
}

/** Beat 1: Aged Parchment Quote-Quiz Opener (Shared Active Recall DNA with Bò Học Lịch Sử) */
const LiteraryQuoteIntro: React.FC<{
  beat: ShowrunnerBeat;
  compact: boolean;
}> = ({ beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const vp = (beat.visualProps || {}) as Record<string, any>;

  const rawQuote = String(vp.quote || vp.quoteText || beat.headline || "").trim();
  const lines = splitLitLines(rawQuote, vp.quoteLines);
  const authorLine = String(
    vp.quoteAuthor || vp.author || "— ??? · BẠN CÓ ĐOÁN RA TRONG 3 GIÂY?"
  ).trim();
  const sealText = String(vp.sealText || "VĂN HỌC").trim();
  const sealWords = sealText.split(/\s+/).filter(Boolean);
  const eraTag = String(vp.eraTag || beat.kicker || "HỒ SƠ ĐỌC LẠI TUỔI 22+").trim();
  const imgRel =
    (typeof vp.backdropSrc === "string" && vp.backdropSrc) ||
    (typeof vp.src === "string" && vp.src) ||
    beat.asset_path ||
    "";

  const zoomScale = interpolate(frame, [0, Math.max(120, durationInFrames)], [1.03, 1.11], {
    extrapolateRight: "clamp",
  });
  const headerEnter = spring({ frame, fps, config: { damping: 24, stiffness: 65 } });
  const sealEnter = spring({
    frame: Math.max(0, frame - (10 + lines.length * 8)),
    fps,
    config: { damping: 20, stiffness: 78 },
  });
  const authorEnter = spring({
    frame: Math.max(0, frame - (14 + lines.length * 8)),
    fps,
    config: { damping: 22, stiffness: 72 },
  });

  const longestLine = lines.reduce((acc, l) => Math.max(acc, l.length), 0);
  const totalChars = lines.reduce((acc, l) => acc + l.length, 0);
  const quoteFontSize = compact
    ? longestLine > 52 || totalChars > 130
      ? 42
      : longestLine > 40
      ? 46
      : 52
    : 46;

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: LIT.paper, overflow: "hidden" }}>
      {imgRel && (
        <div style={{ position: "absolute", inset: -24, transform: `scale(${zoomScale})`, transformOrigin: "50% 45%" }}>
          <Img
            src={staticFile(imgRel.replace(/^\/+/, ""))}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.16,
              filter: "grayscale(0.65) sepia(0.45) contrast(1.12)",
            }}
          />
        </div>
      )}

      {/* Warm Book Folio Vignette & Subtle Ruled Paper Margin */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(245, 239, 226, 0.45) 0%, rgba(234, 224, 204, 0.85) 68%, rgba(212, 196, 168, 0.96) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 32,
          bottom: 32,
          left: compact ? 52 : 96,
          width: 2,
          backgroundColor: "rgba(136, 19, 55, 0.16)",
          pointerEvents: "none",
        }}
      />

      {/* Top Literary Dateline */}
      <div
        style={{
          position: "absolute",
          top: compact ? 100 : 48,
          left: compact ? 48 : 110,
          right: compact ? 48 : 110,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: headerEnter,
          zIndex: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: V5_FONTS.mono,
            fontSize: compact ? 21 : 18,
            fontWeight: 800,
            letterSpacing: 2.6,
            color: LIT.burgundy,
            textTransform: "uppercase",
          }}
        >
          <span>◆</span>
          <span>BÒ HỌC VĂN</span>
          <span>·</span>
          <span style={{ color: LIT.navy }}>{eraTag.split("·")[0].trim()}</span>
          <span>◆</span>
        </div>
      </div>

      {/* Center Hero Literary Quote */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: compact ? "210px 72px 380px 72px" : "110px 160px 170px 160px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          zIndex: 16,
        }}
      >
        <div
          style={{
            fontFamily: LIT_SERIF,
            fontSize: compact ? 116 : 96,
            lineHeight: 0.5,
            color: LIT.burgundy,
            opacity: headerEnter * 0.45,
            marginBottom: compact ? 22 : 12,
            userSelect: "none",
          }}
        >
          “
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: compact ? 16 : 12, maxWidth: compact ? 920 : 1420 }}>
          {lines.map((ln, idx) => {
            const delay = 6 + idx * 9;
            const s = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 24, stiffness: 68 } });
            return (
              <div
                key={idx}
                style={{
                  fontFamily: LIT_SERIF,
                  fontSize: quoteFontSize,
                  fontWeight: 700,
                  lineHeight: 1.38,
                  color: LIT.navy,
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
                }}
              >
                {ln}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: compact ? 32 : 22,
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: authorEnter,
            transform: `translateY(${interpolate(authorEnter, [0, 1], [10, 0])}px)`,
          }}
        >
          <div style={{ width: 42, height: 2, backgroundColor: LIT.burgundy }} />
          <div
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 22 : 18,
              fontWeight: 800,
              letterSpacing: 1.4,
              color: LIT.burgundy,
            }}
          >
            {authorLine}
          </div>
          <div style={{ width: 42, height: 2, backgroundColor: LIT.burgundy }} />
        </div>

        {/* Burgundy Wax Seal */}
        <div
          style={{
            marginTop: compact ? 28 : 20,
            opacity: sealEnter,
            transform: `scale(${interpolate(sealEnter, [0, 1], [0.75, 1])}) rotate(-4deg)`,
            width: compact ? 76 : 64,
            height: compact ? 76 : 64,
            borderRadius: 10,
            border: `2.5px solid ${LIT.burgundy}`,
            backgroundColor: "rgba(136, 19, 55, 0.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: LIT_SERIF,
            fontSize: compact ? 15 : 13,
            fontWeight: 800,
            color: LIT.burgundy,
            lineHeight: 1.15,
          }}
        >
          {sealWords.slice(0, 2).map((w, wi) => (
            <span key={wi}>{w}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

const LiteraryLineChartV5: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  points?: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }>;
  compact: boolean;
}> = ({
  title = "ĐƯỜNG CONG BIẾN CHẤT & XÃ HỘI",
  subtitle = "DỮ LIỆU PHÂN TÍCH TÁC PHẨM",
  unit = "",
  points = [],
  compact,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = points.length > 1 ? points : [{ label: "Đầu", value: 80 }, { label: "Cuối", value: 20 }];
  const maxV = Math.max(...pts.map((p) => p.value), 1) * 1.18;
  const W = 900;
  const H = compact ? 740 : 480;
  const padX = 80;
  const padTop = 82;
  const padBottom = 72;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const coords = pts.map((p, i) => ({
    x: padX + (i / (pts.length - 1)) * plotW,
    y: padTop + plotH - (p.value / maxV) * plotH,
    ...p,
  }));
  const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaD = `${lineD} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: LIT.paperAlt,
        padding: compact ? "300px 44px 310px 44px" : "150px 100px 140px 100px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 18,
      }}
    >
      <div style={{ borderBottom: `2px solid rgba(136,19,55,0.35)`, paddingBottom: 12 }}>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 17, fontWeight: 800, letterSpacing: 1.8, color: LIT.burgundy }}>
          {subtitle}
        </div>
        <div style={{ fontFamily: LIT_SERIF, fontSize: compact ? 34 : 30, fontWeight: 800, color: LIT.navy, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", flex: 1, overflow: "visible" }}>
        <defs>
          <linearGradient id="lit-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={LIT.burgundy} stopOpacity="0.28" />
            <stop offset="100%" stopColor={LIT.burgundy} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const gy = padTop + plotH * t;
          return <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="rgba(23,37,84,0.14)" strokeWidth={1.4} />;
        })}
        <path d={areaD} fill="url(#lit-area-grad)" opacity={progress} />
        <path
          d={lineD}
          fill="none"
          stroke={LIT.burgundy}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - progress)}
        />
        {coords.map((c, idx) => {
          const visible = progress >= (idx / Math.max(1, coords.length - 1)) * 0.8;
          return (
            <g key={idx} opacity={visible ? 1 : 0}>
              <circle cx={c.x} cy={c.y} r={10} fill={LIT.paper} stroke={c.isDanger ? "#DC2626" : LIT.navy} strokeWidth={4.5} />
              <text x={c.x} y={c.y + 34} textAnchor="middle" fill={LIT.navy} fontSize={23} fontWeight={900}>
                {c.value}
                {unit}
              </text>
              <text x={c.x} y={H - 18} textAnchor="middle" fill="#475569" fontSize={21} fontWeight={800}>
                {c.label}
              </text>
              {c.callout && (
                <text x={c.x} y={c.y - 22} textAnchor="middle" fill={LIT.burgundy} fontSize={19} fontWeight={900}>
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

const renderLiteraryModule = (beat: ShowrunnerBeat, beatIndex: number, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (isLiteraryQuoteBeat(beat, beatIndex)) {
    return <LiteraryQuoteIntro beat={beat} compact={compact} />;
  }
  switch (beat.visual_module) {
    case "NewspaperZoom":
      return (
        <NewspaperZoomV5
          stylePreset="parchment"
          masthead={vp.masthead || "TƯ LIỆU VĂN HỌC · BẢN IN ĐẦU TIÊN"}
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
    case "DoodleComic":
      return (
        <DoodleComicStage
          panels={vp.panels || []}
          durationFrames={beat.durationFrames}
          channelTheme="lit"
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
    case "ChapterCard":
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#F7F3E8",
            backgroundImage: "radial-gradient(rgba(23, 37, 84, 0.14) 1.35px, transparent 1.35px)",
            backgroundSize: "26px 26px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: compact ? "140px 56px 260px 56px" : "90px 180px 150px 180px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              padding: "7px 20px",
              borderRadius: 8,
              backgroundColor: LIT.burgundy,
              border: "2.5px solid #1F1A17",
              boxShadow: "4px 4px 0 #1F1A17",
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 18 : 16,
              fontWeight: 900,
              letterSpacing: 2,
              color: "#FAF6EE",
              textTransform: "uppercase",
              marginBottom: 24,
            }}
          >
            {vp.actLabel || beat.kicker || "BÒ HỌC VĂN"}
          </div>
          <div
            style={{
              fontFamily: LIT_SERIF,
              fontSize: compact ? 48 : 58,
              fontWeight: 800,
              lineHeight: 1.24,
              color: LIT.navy,
              maxWidth: 1320,
            }}
          >
            {vp.title || beat.headline}
          </div>
          {vp.summary && (
            <div
              style={{
                marginTop: 22,
                padding: "12px 24px",
                borderRadius: 10,
                backgroundColor: "rgba(255, 252, 245, 0.94)",
                border: "2.5px solid #1F1A17",
                boxShadow: "4px 4px 0 #1F1A17",
                fontFamily: V5_FONTS.sans,
                fontSize: compact ? 24 : 23,
                fontWeight: 700,
                color: "#2C2621",
                maxWidth: 960,
              }}
            >
              {vp.summary}
            </div>
          )}
        </div>
      );
    case "BarChart":
      return (
        <AnimatedBarChartV5
          stylePreset="parchment"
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
        <LiteraryLineChartV5
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          unit={vp.unit}
          points={vp.points}
          compact={compact}
        />
      );
    case "CostBreakdown":
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: LIT.paper,
            padding: compact ? "290px 44px 310px 44px" : "150px 100px 140px 100px",
          }}
        >
          <CostBreakdown
            theme={getChannelTheme("vn-lit")}
            title={vp.title || beat.headline}
            subtitle={vp.subtitle}
            currency={vp.currency || "VND"}
            retailPrice={vp.retailPrice}
            slices={vp.slices}
            compact={compact}
            unitLabel={vp.unitLabel}
            totalLabel={vp.totalLabel}
            badgeLabel={vp.badgeLabel}
            marginSuffix={vp.marginSuffix}
            primarySummaryLabel={vp.primarySummaryLabel}
            secondarySummaryLabel={vp.secondarySummaryLabel}
          />
        </div>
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
          credit={beat.source_credit || vp.credit}
          stylePreset="parchment"
          fallbackCenter={vp.center || [105.84, 21.03]}
          fallbackIsoCodes={vp.highlightIsoCodes || ["704"]}
          portraitFrame={Boolean(vp.portraitFrame)}
          compact={compact}
        />
      );
  }
};

const BoHocVanMedallion: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ bundle, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = beat.cow_mood ? COW_MOOD_MAP[beat.cow_mood] : COW_MOOD_MAP.explaining;
  const mouthOpen = computeV5MouthOpen(bundle, beat, frame, fps);
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const size = isLong ? 164 : 180;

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
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 42%, #FFFDF7 0%, #EFE5D1 100%)",
          border: `4.5px solid ${LIT.burgundy}`,
          boxShadow: "0 0 0 3px #172554, 0 12px 26px rgba(0,0,0,0.45)",
          overflow: "hidden",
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
            outfit="mind"
            lookAt={mapping.lookAt}
            mouthOpen={mouthOpen}
            chalkMode={false}
            scale={isLong ? 0.55 : 0.6}
          />
        </div>
      </div>
      <div
        style={{
          marginTop: -16,
          zIndex: 2,
          padding: "4px 16px",
          borderRadius: 999,
          backgroundColor: LIT.navy,
          border: `2px solid ${LIT.brassLight}`,
          fontFamily: V5_FONTS.mono,
          fontSize: isLong ? 14 : 16,
          fontWeight: 900,
          letterSpacing: 1.2,
          color: LIT.cream,
        }}
      >
        BÒ HỌC VĂN
      </div>
    </div>
  );
};

const LiteraryBeatScene: React.FC<{
  bundle: ShowrunnerBundle;
  beat: ShowrunnerBeat;
  beatIndex: number;
  isLong: boolean;
}> = ({ bundle, beat, beatIndex, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vp = (beat.visualProps || {}) as Record<string, any>;
  const isQuoteIntro = isLiteraryQuoteBeat(beat, beatIndex);
  const isComic = beat.visual_module === "DoodleComic" || beat.visual_module === "ComicPanel";
  const isChapter = beat.visual_module === "ChapterCard";
  const hideTopHeader = isQuoteIntro || isComic || isChapter;
  const isLightBeat = isQuoteIntro || isComic || isChapter || beat.visual_module === "BarChart" || beat.visual_module === "LineChart" || beat.visual_module === "CostBreakdown";
  const storyTakeaway = !hideTopHeader && typeof vp.storyTakeaway === "string" ? vp.storyTakeaway.trim() : "";
  const takeawayAnim = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 95 } });
  const showBull = isQuoteIntro ? false : Boolean(beat.cow_mood);

  return (
    <AbsoluteFill style={{ backgroundColor: isLightBeat ? LIT.paper : LIT.deskDark, overflow: "hidden" }}>
      <AbsoluteFill>{renderLiteraryModule(beat, beatIndex, !isLong)}</AbsoluteFill>

      {!isLightBeat && (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: isLong ? 230 : 390,
              background: "linear-gradient(180deg, rgba(16,12,10,0.92) 0%, rgba(16,12,10,0.52) 60%, transparent 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: isLong ? 210 : 400,
              background: "linear-gradient(180deg, transparent 0%, rgba(16,12,10,0.78) 45%, rgba(12,9,7,0.96) 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {!hideTopHeader && (
        <EditorialHeaderV6
          brand="BÒ HỌC VĂN"
          kicker={beat.kicker}
          headline={beat.headline}
          accentColor={isLightBeat ? LIT.burgundy : "#F3C35A"}
          lightSurface={isLightBeat}
          variant="editorial"
          isLong={isLong}
        />
      )}

      {storyTakeaway && (
        <div
          style={{
            position: "absolute",
            left: isLong ? 68 : 34,
            right: isLong ? 250 : showBull ? 232 : 34,
            bottom: isLong ? 142 : 332,
            zIndex: 20,
            padding: isLong ? "12px 20px" : "14px 20px",
            borderRadius: 12,
            backgroundColor: isLightBeat ? "rgba(23, 37, 84, 0.94)" : "rgba(18, 14, 12, 0.90)",
            border: `1.8px solid ${LIT.brass}`,
            borderLeft: `7px solid ${LIT.burgundy}`,
            opacity: takeawayAnim,
            transform: `translateY(${interpolate(takeawayAnim, [0, 1], [12, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: V5_FONTS.sans, fontSize: isLong ? 22 : 26, fontWeight: 900, color: LIT.cream, lineHeight: 1.25 }}>
            {storyTakeaway}
          </div>
        </div>
      )}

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
          accentColor={isLightBeat ? LIT.burgundy : "#FDE68A"}
          textColor={isLightBeat ? LIT.navy : LIT.cream}
          lightSurface={isLightBeat}
          compact={!isLong}
        />
      </div>

      {showBull && <BoHocVanMedallion bundle={bundle} beat={beat} isLong={isLong} />}
    </AbsoluteFill>
  );
};

export const BoHocVanV5: React.FC<BoHocVanV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  return (
    <AbsoluteFill style={{ backgroundColor: LIT.paper, fontFamily: V5_FONTS.sans, color: LIT.navy, overflow: "hidden" }}>
      <Series>
        {bundle.beats.map((beat, idx) => (
          <Series.Sequence key={beat.id} durationInFrames={beat.durationFrames}>
            <LiteraryBeatScene bundle={bundle} beat={beat} beatIndex={idx} isLong={isLong} />
          </Series.Sequence>
        ))}
      </Series>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, backgroundColor: "rgba(23,37,84,0.14)", zIndex: 40 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: LIT.burgundy }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
