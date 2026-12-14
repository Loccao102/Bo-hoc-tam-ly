import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { TacticalBattleV5 } from "../engines/history/TacticalBattleV5";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
import { SplitCompareV5 } from "../engines/editorial/SplitCompareV5";
import { AnimatedBarChartV5 } from "../engines/editorial/AnimatedBarChartV5";
import { computeV5MouthOpen } from "../engines/editorial/lipSyncV5";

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
  vermilion: "#A3221A",
  crimson: "#DC2626",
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
        padding: compact ? "290px 56px 260px 56px" : "150px 100px 140px 100px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 20,
      }}
    >
      <div style={{ borderBottom: "2px solid rgba(229,152,36,0.4)", paddingBottom: 14 }}>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: HIST.gold }}>
          {subtitle}
        </div>
        <div style={{ fontFamily: V5_FONTS.serifHistory, fontSize: compact ? 32 : 30, fontWeight: 900, color: HIST.cream, marginTop: 4 }}>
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
          return <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="rgba(245, 222, 179, 0.14)" strokeWidth={1.2} />;
        })}
        {threshY !== null && (
          <g>
            <line x1={padX} y1={threshY} x2={W - padX} y2={threshY} stroke={HIST.crimson} strokeWidth={2.4} strokeDasharray="8 6" />
            {thresholdLabel && (
              <text x={padX + 8} y={threshY - 12} fill="#FCA5A5" fontSize={15} fontWeight={800}>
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
          strokeWidth={5.5}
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
              <circle cx={c.x} cy={c.y} r={9.5} fill="#17110C" stroke={color} strokeWidth={4} />
              <text x={c.x} y={c.y + 32} textAnchor="middle" fill={HIST.cream} fontSize={19} fontWeight={800}>
                {c.value}
                {unit}
              </text>
              <text x={c.x} y={H - 18} textAnchor="middle" fill={HIST.creamMuted} fontSize={18} fontWeight={700}>
                {c.label}
              </text>
              {c.callout && (
                <text x={c.x} y={c.y - 22} textAnchor="middle" fill={c.isDanger ? "#FCA5A5" : "#FDE68A"} fontSize={15} fontWeight={900}>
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

const renderHistoryV5Module = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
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
          credit={beat.source_credit || vp.credit}
          stylePreset="lacquer_history"
          fallbackCenter={vp.center || [106.7, 20.9]}
          fallbackIsoCodes={vp.highlightIsoCodes || ["704"]}
          compact={compact}
        />
      );
  }
};

const HistoryBeatScene: React.FC<{ bundle: ShowrunnerBundle; beat: ShowrunnerBeat; isLong: boolean }> = ({
  bundle,
  beat,
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = beat.cow_mood ? COW_MOOD_MAP[beat.cow_mood] : null;
  const mouthOpen = computeV5MouthOpen(bundle, beat, frame, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: HIST.lacquer, overflow: "hidden" }}>
      <AbsoluteFill>{renderHistoryV5Module(beat, !isLong)}</AbsoluteFill>

      {/* Deep Imperial Chiaroscuro Scrim & Subtle Engraved Chronicle Border */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(8, 5, 3, 0.58) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: isLong ? 250 : 450,
          background: "linear-gradient(180deg, rgba(10,6,3,0.94) 0%, rgba(12,7,4,0.54) 56%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isLong ? 220 : 360,
          background: "linear-gradient(180deg, transparent 0%, rgba(10,6,3,0.82) 55%, rgba(8,4,2,0.97) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Engraved Antique Gold Chronicle Frame Hairline */}
      <div
        style={{
          position: "absolute",
          inset: isLong ? 20 : 22,
          border: "1px solid rgba(216, 166, 66, 0.24)",
          pointerEvents: "none",
          zIndex: 15,
        }}
      >
        {/* 4 Imperial Corner Accents */}
        {[
          { top: -1, left: -1, borderTop: "2.5px solid #D8A642", borderLeft: "2.5px solid #D8A642" },
          { top: -1, right: -1, borderTop: "2.5px solid #D8A642", borderRight: "2.5px solid #D8A642" },
          { bottom: -1, left: -1, borderBottom: "2.5px solid #D8A642", borderLeft: "2.5px solid #D8A642" },
          { bottom: -1, right: -1, borderBottom: "2.5px solid #D8A642", borderRight: "2.5px solid #D8A642" },
        ].map((corner, ci) => (
          <div key={ci} style={{ position: "absolute", width: 22, height: 22, ...corner }} />
        ))}
      </div>

      <EditorialHeaderV6
        brand="BÒ HỌC LỊCH SỬ"
        kicker={beat.kicker}
        headline={beat.headline}
        accentColor="#D8A642"
        variant="imperial"
        isLong={isLong}
      />

      <div
        style={{
          position: "absolute",
          left: isLong ? 68 : 48,
          right: isLong ? 220 : 48,
          bottom: isLong ? 46 : 112,
          zIndex: 20,
        }}
      >
        <KineticCaptionV5
          text={beat.narration || beat.headline}
          wordTimings={beat.wordTimings}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          accentColor="#E5B852"
          textColor={HIST.cream}
          compact={!isLong}
        />
      </div>

      {/* Discreet Compact BullHost Mascot — Solemn & Reduced Scale for Historical Gravitas */}
      {mapping && (
        <div
          style={{
            position: "absolute",
            right: isLong ? 28 : 22,
            bottom: isLong ? 18 : 240,
            zIndex: 22,
            opacity: 0.9,
            filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.82)) sepia(0.08)",
          }}
        >
          <BullHost
            mood={mapping.mood === "shocked" || mapping.mood === "excited" ? "confident" : mapping.mood}
            pose={mapping.pose === "point_up" ? "present" : mapping.pose}
            prop={mapping.prop}
            outfit="explorer"
            lookAt={mapping.lookAt}
            mouthOpen={mouthOpen}
            chalkMode={false}
            scale={isLong ? 0.44 : 0.36}
          />
        </div>
      )}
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
              <HistoryBeatScene bundle={bundle} beat={beat} isLong={isLong} />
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

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, backgroundColor: "rgba(255,255,255,0.1)", zIndex: 40 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: HIST.gold }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
