import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, CowMood, ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { TacticalBattleV5 } from "../engines/history/TacticalBattleV5";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";

export type BoHocLichSuV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const HIST = {
  lacquer: "#17120E",
  lacquerCard: "#221A14",
  cream: "#FEF3C7",
  creamMuted: "#D6C5A3",
  gold: "#F59E0B",
  goldSoft: "rgba(217, 119, 6, 0.16)",
  vermilion: "#991B1B",
  crimson: "#DC2626",
  borderBronze: "rgba(217, 119, 6, 0.45)",
  borderBronzeDim: "rgba(217, 119, 6, 0.22)",
};

const HistoricalLineChartV5: React.FC<{
  title?: string;
  subtitle?: string;
  unit?: string;
  thresholdValue?: number;
  thresholdLabel?: string;
  points?: Array<{ label: string; value: number; callout?: string; isDanger?: boolean }>;
  compact: boolean;
}> = ({
  title = "BIỂU ĐỒ DỮ LIỆU LỊCH SỬ",
  subtitle = "PHÂN TÍCH ĐỊNH LƯỢNG",
  unit = "m",
  thresholdValue,
  thresholdLabel,
  points = [],
  compact,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = points.length > 1 ? points : [{ label: "Mốc 1", value: 1.2 }, { label: "Mốc 2", value: 0.6 }];

  const maxV = Math.max(...pts.map((p) => p.value), thresholdValue ?? 0, 1) * 1.18;
  const W = 840;
  const H = compact ? 640 : 460;
  const padX = 76;
  const padTop = 74;
  const padBottom = 64;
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
        backgroundColor: HIST.lacquerCard,
        borderRadius: 20,
        border: `2px solid ${HIST.borderBronze}`,
        padding: compact ? "22px 20px" : "24px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2, color: HIST.gold }}>{subtitle}</div>
        <div style={{ fontSize: compact ? 25 : 28, fontFamily: V5_FONTS.serifHistory, fontWeight: 800, color: HIST.cream, marginTop: 4 }}>
          {title}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", flex: 1, overflow: "visible" }}>
        <defs>
          <linearGradient id="hist-area-v6" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const gy = padTop + plotH * t;
          return <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke={HIST.borderBronzeDim} strokeWidth={1.2} />;
        })}

        {threshY !== null && (
          <g>
            <line x1={padX} y1={threshY} x2={W - padX} y2={threshY} stroke={HIST.crimson} strokeWidth={2.4} strokeDasharray="8 6" />
            {thresholdLabel && (
              <g transform={`translate(${padX + 8}, ${threshY - 12})`}>
                <rect x={0} y={-20} width={Math.max(190, thresholdLabel.length * 8.4)} height={24} rx={5} fill="rgba(153, 27, 27, 0.9)" />
                <text x={10} y={-4} fill="#FEF3C7" fontSize={12.5} fontWeight={800}>
                  {thresholdLabel}
                </text>
              </g>
            )}
          </g>
        )}

        <path d={areaD} fill="url(#hist-area-v6)" opacity={progress} />
        <path
          d={lineD}
          fill="none"
          stroke={HIST.gold}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - progress)}
        />

        {coords.map((c, idx) => {
          const visible = progress >= (idx / Math.max(1, coords.length - 1)) * 0.8;
          const color = c.isDanger ? HIST.crimson : HIST.gold;
          const nearThreshold = threshY !== null && Math.abs(c.y - threshY) < 34;
          const valOffsetY = nearThreshold ? -18 : 28;

          return (
            <g key={idx} opacity={visible ? 1 : 0}>
              <circle cx={c.x} cy={c.y} r={9.5} fill={HIST.lacquer} stroke={color} strokeWidth={4} />
              <text x={c.x} y={c.y + valOffsetY} textAnchor="middle" fill={HIST.cream} fontSize={15.5} fontWeight={800}>
                {c.value}
                {unit}
              </text>
              <text x={c.x} y={H - 18} textAnchor="middle" fill={HIST.creamMuted} fontSize={15} fontWeight={700}>
                {c.label}
              </text>
              {c.callout && (
                <g transform={`translate(${c.x}, ${c.y - 34})`}>
                  <rect x={-94} y={-24} width={188} height={28} rx={6} fill={color} />
                  <text x={0} y={-6} textAnchor="middle" fill="#FFFFFF" fontSize={12.5} fontWeight={900}>
                    {c.callout}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const BronzeBullMedallionV5: React.FC<{ cowMood: CowMood; compact: boolean }> = ({ cowMood, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = COW_MOOD_MAP[cowMood] || COW_MOOD_MAP.strategist;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 112 } });
  const mouthOpen = 0.25 + Math.abs(Math.sin(frame * 0.28)) * 0.55;
  const size = compact ? 156 : 178;

  return (
    <div
      style={{
        position: "absolute",
        right: compact ? 28 : 40,
        bottom: compact ? 215 : 36,
        zIndex: 25,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${pop})`,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "radial-gradient(circle at 45% 35%, #3A2A1E 0%, #1A130E 100%)",
          border: `4px solid ${HIST.gold}`,
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BullHost
          mood={mapping.mood}
          pose={mapping.pose}
          prop={mapping.prop}
          outfit="explorer"
          lookAt={mapping.lookAt}
          mouthOpen={mouthOpen}
          chalkMode={false}
          scale={compact ? 0.52 : 0.56}
          closeup
          pip
        />
      </div>
      <div
        style={{
          marginTop: -14,
          padding: "4px 12px",
          borderRadius: 6,
          backgroundColor: HIST.vermilion,
          color: HIST.cream,
          border: `1.5px solid ${HIST.gold}`,
          fontSize: 11.5,
          fontWeight: 900,
          letterSpacing: 1.2,
        }}
      >
        {mapping.label}
      </div>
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
          regionTitle={vp.regionTitle || beat.headline}
          subtitle={vp.subtitle || beat.kicker || "SA BÀN CHIẾN DỊCH"}
          center={vp.center}
          fromCenter={vp.fromCenter}
          scale={vp.scale}
          fromScale={vp.fromScale}
          highlightIsoCodes={vp.highlightIsoCodes || ["704"]}
          dangerIsoCodes={vp.dangerIsoCodes}
          pins={vp.pins}
          routes={vp.routes}
          units={vp.units}
          phases={vp.phases}
          legendLeft={vp.legendLeft}
          legendRight={vp.legendRight}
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
          headline={beat.headline}
          caption={vp.caption || beat.headline}
          credit={beat.source_credit || vp.credit || "CHÍNH SỬ ĐẠI VIỆT"}
          stylePreset="lacquer_history"
          fallbackCenter={vp.center || [106.7, 20.9]}
          fallbackIsoCodes={vp.highlightIsoCodes || ["704"]}
          compact={compact}
        />
      );
  }
};

const HistoryBeatScene: React.FC<{ beat: ShowrunnerBeat; isLong: boolean }> = ({ beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });

  return (
    <AbsoluteFill
      style={{
        padding: isLong ? "94px 52px 42px 52px" : "104px 36px 90px 36px",
        display: "flex",
        flexDirection: isLong ? "row" : "column",
        gap: isLong ? 30 : 16,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
      }}
    >
      {isLong ? (
        <>
          <div style={{ flex: "0 0 58%", height: "100%" }}>{renderHistoryV5Module(beat, false)}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5, color: HIST.gold }}>
              {beat.kicker || "HỒ SƠ SỬ VIỆT"}
            </div>
            <div style={{ fontSize: 42, fontFamily: V5_FONTS.serifHistory, fontWeight: 900, lineHeight: 1.18 }}>
              {beat.headline}
            </div>
            {beat.statCallout && (
              <div style={{ padding: "10px 16px", borderRadius: 10, backgroundColor: HIST.goldSoft, borderLeft: `5px solid ${HIST.gold}`, color: "#FDE68A", fontSize: 22, fontWeight: 800 }}>
                {beat.statCallout}
              </div>
            )}
            <div style={{ marginTop: "auto" }}>
              <KineticCaptionV5
                text={beat.narration || beat.headline}
                wordTimings={beat.wordTimings}
                highlightWords={beat.highlight_words}
                durationFrames={beat.durationFrames}
                accentColor={HIST.gold}
                bgColor="rgba(17, 12, 9, 0.94)"
                borderColor={HIST.borderBronze}
                textColor={HIST.cream}
                compact={false}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
              <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: HIST.goldSoft, border: `1px solid ${HIST.borderBronze}`, color: HIST.gold, fontSize: 13, fontWeight: 800 }}>
                {beat.kicker || "HỒ SƠ CHIẾN THUẬT"}
              </span>
              {beat.statCallout && (
                <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: HIST.vermilion, border: `1px solid ${HIST.gold}`, fontSize: 12.5, fontWeight: 800 }}>
                  {beat.statCallout}
                </span>
              )}
            </div>
            <div style={{ fontSize: 42, fontFamily: V5_FONTS.serifHistory, fontWeight: 900, lineHeight: 1.18 }}>
              {beat.headline}
            </div>
          </div>
          <div style={{ flex: 1, minHeight: 920 }}>{renderHistoryV5Module(beat, true)}</div>
          <KineticCaptionV5
            text={beat.narration || beat.headline}
            wordTimings={beat.wordTimings}
            highlightWords={beat.highlight_words}
            durationFrames={beat.durationFrames}
            accentColor={HIST.gold}
            bgColor="rgba(17, 12, 9, 0.94)"
            borderColor={HIST.borderBronze}
            textColor={HIST.cream}
            compact={true}
          />
        </>
      )}

      {beat.cow_mood && <BronzeBullMedallionV5 cowMood={beat.cow_mood} compact={!isLong} />}
    </AbsoluteFill>
  );
};

export const BoHocLichSuV5: React.FC<BoHocLichSuV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  const currentBeatIdx = Math.max(
    0,
    bundle.beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames)
  );
  const beatNumber = String(currentBeatIdx + 1).padStart(2, "0");
  const totalBeatsStr = String(Math.max(1, bundle.beats.length)).padStart(2, "0");
  const TRANS_FRAMES = 8;

  return (
    <AbsoluteFill style={{ backgroundColor: HIST.lacquer, fontFamily: V5_FONTS.sans, color: HIST.cream, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 42%, rgba(217, 119, 6, 0.14) 0%, rgba(23, 18, 14, 0.45) 55%, rgba(10, 7, 5, 0.94) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: isLong ? 20 : 30,
          left: isLong ? 52 : 36,
          right: isLong ? 52 : 36,
          zIndex: 35,
          height: 58,
          borderRadius: 12,
          backgroundColor: "rgba(23, 18, 14, 0.9)",
          border: `1.5px solid ${HIST.borderBronze}`,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 6,
              backgroundColor: HIST.vermilion,
              border: "2px solid #FCA5A5",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: V5_FONTS.serifHistory,
              fontWeight: 900,
              fontSize: 11,
              lineHeight: 1.05,
            }}
          >
            <span>SỬ</span>
            <span>VIỆT</span>
          </div>
          <div>
            <div style={{ fontSize: 15.5, fontFamily: V5_FONTS.serifHistory, fontWeight: 900, letterSpacing: 1.2 }}>
              BÒ HỌC LỊCH SỬ
            </div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: HIST.gold }}>
              HỒ SƠ CHIẾN THUẬT · SỬ KÝ ĐIỆN ẢNH
            </div>
          </div>
        </div>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 6,
            backgroundColor: HIST.goldSoft,
            border: `1px solid ${HIST.borderBronze}`,
            color: "#FDE68A",
            fontFamily: V5_FONTS.mono,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {bundle.episodeId} · {beatNumber}/{totalBeatsStr}
        </span>
      </div>

      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <HistoryBeatScene beat={beat} isLong={isLong} />
            </TransitionSeries.Sequence>
            {idx < bundle.beats.length - 1 && (
              <TransitionSeries.Transition
                presentation={idx % 2 === 0 ? fade() : slide({ direction: "from-right" })}
                timing={linearTiming({ durationInFrames: TRANS_FRAMES })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 7, backgroundColor: "rgba(255,255,255,0.08)", zIndex: 40 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${HIST.vermilion} 0%, ${HIST.gold} 100%)` }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
