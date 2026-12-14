import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { GeoMapV5 } from "../engines/geo/GeoMapV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
import { SplitCompareV5 } from "../engines/editorial/SplitCompareV5";
import { AnimatedBarChartV5 } from "../engines/editorial/AnimatedBarChartV5";

export type AtlasAndAshV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#12100E";
const BORDER_RED = "#C83226";
const CREAM = "#FAF6EE";

const renderGeoVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "MapLibre3DFlyover":
      return (
        <MapLibre3DFlyover
          stylePreset="parchment"
          regionTitle={vp.regionTitle || beat.headline}
          subtitle={vp.subtitle || beat.kicker || ""}
          center={vp.center || [33.71, 21.87]}
          fromCenter={vp.fromCenter}
          zoom={vp.zoom}
          fromZoom={vp.fromZoom}
          pitch={vp.pitch}
          bearing={vp.bearing}
          pins={vp.pins}
          routes={vp.routes}
          zones={vp.zones}
          formations={vp.formations}
          clashes={vp.clashes}
          reliefMap={vp.reliefMap}
          highlightIsoCodes={vp.highlightIsoCodes}
          dangerIsoCodes={vp.dangerIsoCodes}
          compact={compact}
        />
      );
    case "GeoMapV5":
    case "TacticalMap":
    case "VietnamMap":
      return (
        <GeoMapV5
          stylePreset="parchment"
          projection={vp.projection || "mercator"}
          center={vp.center}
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
          reliefMap={vp.reliefMap}
          compact={compact}
        />
      );
    case "NewspaperZoom":
      return (
        <NewspaperZoomV5
          stylePreset="parchment"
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
          stylePreset="parchment"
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
          stylePreset="parchment"
          title={vp.title || beat.headline}
          subtitle={vp.subtitle || beat.kicker}
          unit={vp.unit}
          bars={vp.bars}
          keypoints={beat.keypoints}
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
          stylePreset="parchment"
          fallbackCenter={vp.center}
          fallbackIsoCodes={vp.highlightIsoCodes}
          compact={compact}
        />
      );
  }
};

const AtlasBeatScene: React.FC<{ beat: ShowrunnerBeat; isLong: boolean }> = ({ beat, isLong }) => {
  const isLightPaper = beat.visual_module === "BarChart";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* 100% Full-Bleed Visual Canvas */}
      <AbsoluteFill>{renderGeoVisual(beat, !isLong)}</AbsoluteFill>

      {/* Soft Cinema Top Gradient Scrim */}
      {!isLightPaper && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: isLong ? 240 : 420,
            background: "linear-gradient(180deg, rgba(12,10,8,0.88) 0%, rgba(12,10,8,0.45) 56%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Soft Cinema Bottom Gradient Scrim */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isLong ? 210 : 320,
          background: isLightPaper
            ? "linear-gradient(180deg, transparent 0%, rgba(20,16,12,0.88) 72%, rgba(16,13,10,0.96) 100%)"
            : "linear-gradient(180deg, transparent 0%, rgba(10,8,6,0.74) 55%, rgba(10,8,6,0.94) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Option A Luxury Centered Editorial Header (Bộ 2 Newsreader + IBM Plex Mono) */}
      <EditorialHeaderV6
        brand="ATLAS & ASH"
        kicker={beat.kicker}
        headline={beat.headline}
        accentColor="#F3C35A"
        lightSurface={isLightPaper}
        isLong={isLong}
      />

      {/* Open Luxury Cinema Subtitles */}
      <div
        style={{
          position: "absolute",
          left: isLong ? 68 : 48,
          right: isLong ? 68 : 48,
          bottom: isLong ? 44 : 108,
          zIndex: 20,
        }}
      >
        <KineticCaptionV5
          text={beat.narration || beat.headline}
          wordTimings={beat.wordTimings}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          accentColor="#F3C35A"
          textColor={CREAM}
          compact={!isLong}
        />
      </div>
    </AbsoluteFill>
  );
};

export const AtlasAndAshV5: React.FC<AtlasAndAshV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const TRANS_FRAMES = 3;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: CREAM, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <AtlasBeatScene beat={beat} isLong={isLong} />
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

      {/* Hairline Cinema Progress Thread */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, backgroundColor: "rgba(255,255,255,0.1)", zIndex: 40 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: BORDER_RED }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
