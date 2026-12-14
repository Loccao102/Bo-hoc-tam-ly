import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { TacticalBattleV5 } from "../engines/history/TacticalBattleV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
import { SplitCompareV5 } from "../engines/editorial/SplitCompareV5";
import { AnimatedBarChartV5 } from "../engines/editorial/AnimatedBarChartV5";

export type ChronosAndCrownV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#0E0F12";
const GOLD = "#D4AF37";
const CRIMSON = "#B91C1C";
const TEXT = "#F5F0E6";

const renderGlobalHistoryVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (beat.visual_module === "MapLibre3DFlyover") {
    return (
      <MapLibre3DFlyover
        stylePreset="dark_intel"
        regionTitle={vp.regionTitle || beat.headline}
        subtitle={vp.subtitle || ""}
        center={vp.center || [12.5, 41.9]}
        fromCenter={vp.fromCenter}
        zoom={vp.zoom}
        pitch={vp.pitch}
        bearing={vp.bearing}
        pins={vp.pins}
        routes={vp.routes}
        reliefMap={vp.reliefMap}
        compact={compact}
      />
    );
  }
  if (beat.visual_module === "NewspaperZoom") {
    return (
      <NewspaperZoomV5
        stylePreset="dark_intel"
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
  }
  if (beat.visual_module === "SplitCompare") {
    return (
      <SplitCompareV5
        stylePreset="dark_intel"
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
  }
  if (beat.visual_module === "BarChart") {
    return (
      <AnimatedBarChartV5
        stylePreset="dark_intel"
        title={vp.title || beat.headline}
        subtitle={vp.subtitle || beat.kicker}
        unit={vp.unit}
        bars={vp.bars}
        keypoints={beat.keypoints}
        compact={compact}
      />
    );
  }
  if (beat.visual_module === "ParallaxArchive25D" || beat.visual_module === "KenBurnsPhoto") {
    return (
      <ParallaxArchive25D
        src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
        cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
        depthText={vp.depthText}
        annotations={vp.annotations}
        headline={beat.headline}
        caption={vp.caption}
        credit={beat.source_credit || vp.credit}
        stylePreset="dark_intel"
        fallbackCenter={vp.center || [12.5, 41.9]}
        fallbackIsoCodes={vp.highlightIsoCodes}
        compact={compact}
      />
    );
  }
  return (
    <TacticalBattleV5
      styleMode="global_obsidian"
      projection={vp.projection || "mercator"}
      center={vp.center || [12.5, 41.9]}
      fromCenter={vp.fromCenter}
      scale={vp.scale}
      fromScale={vp.fromScale}
      highlightIsoCodes={vp.highlightIsoCodes}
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
};

const ChronosBeatScene: React.FC<{ beat: ShowrunnerBeat; isLong: boolean }> = ({ beat, isLong }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <AbsoluteFill>{renderGlobalHistoryVisual(beat, !isLong)}</AbsoluteFill>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(6, 7, 10, 0.62) 100%)",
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
          background: "linear-gradient(180deg, rgba(8,9,12,0.94) 0%, rgba(8,9,12,0.54) 56%, transparent 100%)",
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
          background: "linear-gradient(180deg, transparent 0%, rgba(8,9,12,0.82) 55%, rgba(6,7,10,0.97) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Engraved Imperial Gold Chronicle Hairline */}
      <div
        style={{
          position: "absolute",
          inset: isLong ? 20 : 22,
          border: "1px solid rgba(212, 175, 55, 0.24)",
          pointerEvents: "none",
          zIndex: 15,
        }}
      >
        {[
          { top: -1, left: -1, borderTop: "2.5px solid #D4AF37", borderLeft: "2.5px solid #D4AF37" },
          { top: -1, right: -1, borderTop: "2.5px solid #D4AF37", borderRight: "2.5px solid #D4AF37" },
          { bottom: -1, left: -1, borderBottom: "2.5px solid #D4AF37", borderLeft: "2.5px solid #D4AF37" },
          { bottom: -1, right: -1, borderBottom: "2.5px solid #D4AF37", borderRight: "2.5px solid #D4AF37" },
        ].map((corner, ci) => (
          <div key={ci} style={{ position: "absolute", width: 22, height: 22, ...corner }} />
        ))}
      </div>

      <EditorialHeaderV6
        brand="CHRONOS & CROWN"
        kicker={beat.kicker}
        headline={beat.headline}
        accentColor="#D4AF37"
        variant="imperial"
        isLong={isLong}
      />

      <div
        style={{
          position: "absolute",
          left: isLong ? 68 : 34,
          right: isLong ? 68 : 34,
          bottom: isLong ? 44 : 168,
          zIndex: 20,
        }}
      >
        <KineticCaptionV5
          text={beat.narration || beat.headline}
          wordTimings={beat.wordTimings}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          accentColor="#F3C35A"
          textColor={TEXT}
          compact={!isLong}
        />
      </div>
    </AbsoluteFill>
  );
};

export const ChronosAndCrownV5: React.FC<ChronosAndCrownV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const TRANS_FRAMES = 3;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: TEXT, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <ChronosBeatScene beat={beat} isLong={isLong} />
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
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: GOLD }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
