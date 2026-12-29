import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { EditorialHeaderV6 } from "../EditorialHeaderV6";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { GeoMapV5 } from "../engines/geo/GeoMapV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { GeoCrossSectionV6 } from "../engines/geo/GeoCrossSectionV6";
import { GeoBreakingNewsV6 } from "../engines/geo/GeoBreakingNewsV6";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";
import { NewspaperZoomV5 } from "../engines/editorial/NewspaperZoomV5";
import { SplitCompareV5 } from "../engines/editorial/SplitCompareV5";
import { AnimatedBarChartV5 } from "../engines/editorial/AnimatedBarChartV5";
import { computeV5MouthOpen } from "../engines/editorial/lipSyncV5";

export type BoHocDiaLyV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#0A1520";
const ACCENT = "#0284C7";
const SKY_LIGHT = "#7DD3FC";
const TEXT = "#FAF6EE";

const renderVnGeoVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (beat.visual_module === "GeoBreakingNews") {
    return <GeoBreakingNewsV6 vp={vp} beat={beat} compact={compact} />;
  }
  if (beat.visual_module === "GeoCrossSection") {
    return (
      <GeoCrossSectionV6
        preset={vp.preset || "flood_subsidence"}
        title={vp.title || beat.headline}
        subtitle={vp.subtitle || beat.kicker}
        leftElevationLabel={vp.leftElevationLabel}
        rightElevationLabel={vp.rightElevationLabel}
        sinkRateLabel={vp.sinkRateLabel}
        undergroundLabel={vp.undergroundLabel}
        waterLabel={vp.waterLabel}
        metrics={vp.metrics}
        sourceNote={vp.sourceNote || beat.source_credit}
        compact={compact}
      />
    );
  }
  if (beat.visual_module === "MapLibre3DFlyover") {
    return (
      <MapLibre3DFlyover
        stylePreset="ocean_vn"
        regionTitle={vp.regionTitle || beat.headline}
        subtitle={vp.subtitle || ""}
        center={vp.center || [107.8, 16.2]}
        fromCenter={vp.fromCenter}
        zoom={vp.zoom}
        pitch={vp.pitch}
        bearing={vp.bearing}
        pins={vp.pins}
        routes={vp.routes}
        reliefMap={vp.reliefMap}
        showVietnamIslands={true}
        compact={compact}
      />
    );
  }
  if (beat.visual_module === "NewspaperZoom") {
    return (
      <NewspaperZoomV5
        stylePreset="ocean_vn"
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
        stylePreset="ocean_vn"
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
        stylePreset="ocean_vn"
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
        stylePreset="ocean_vn"
        fallbackCenter={vp.center || [107.8, 16.2]}
        fallbackIsoCodes={vp.highlightIsoCodes || ["704"]}
        compact={compact}
      />
    );
  }
  return (
    <GeoMapV5
      stylePreset="ocean_vn"
      projection={vp.projection || "mercator"}
      center={vp.center || [107.8, 16.2]}
      fromCenter={vp.fromCenter}
      scale={vp.scale}
      fromScale={vp.fromScale}
      highlightIsoCodes={vp.highlightIsoCodes || ["704"]}
      dangerIsoCodes={vp.dangerIsoCodes}
      pins={vp.pins}
      routes={vp.routes}
      reliefMap={vp.reliefMap}
      showVietnamIslands={true}
      compact={compact}
    />
  );
};

const VnGeoBeatScene: React.FC<{ bundle: ShowrunnerBundle; beat: ShowrunnerBeat; isLong: boolean }> = ({
  bundle,
  beat,
  isLong,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapping = beat.cow_mood ? COW_MOOD_MAP[beat.cow_mood] : null;
  const mouthOpen = computeV5MouthOpen(bundle, beat, frame, fps);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill>{renderVnGeoVisual(beat, !isLong)}</AbsoluteFill>

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: isLong ? 240 : 420,
          background: "linear-gradient(180deg, rgba(6,16,26,0.88) 0%, rgba(6,16,26,0.46) 56%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isLong ? 210 : 330,
          background: "linear-gradient(180deg, transparent 0%, rgba(6,16,26,0.74) 55%, rgba(6,16,26,0.94) 100%)",
          pointerEvents: "none",
        }}
      />

      {beat.visual_module !== "GeoBreakingNews" && (
        <EditorialHeaderV6
          brand="BÒ HỌC ĐỊA LÝ"
          kicker={beat.kicker}
          headline={beat.headline}
          accentColor={SKY_LIGHT}
          isLong={isLong}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: isLong ? 68 : 34,
          right: isLong ? 240 : 34,
          bottom: isLong ? 44 : 168,
          zIndex: 20,
        }}
      >
        <KineticCaptionV5
          text={beat.narration || beat.headline}
          wordTimings={beat.wordTimings}
          highlightWords={beat.highlight_words}
          durationFrames={beat.durationFrames}
          accentColor={SKY_LIGHT}
          textColor={TEXT}
          compact={!isLong}
        />
      </div>

      {/* Signature Bò Địa Lý Medallion Badge (Cohesive Bò Brand Identity!) */}
      {mapping && (
        <div
          style={{
            position: "absolute",
            right: isLong ? 30 : 24,
            bottom: isLong ? 24 : 322,
            zIndex: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: isLong ? 160 : 178,
              height: isLong ? 160 : 178,
              borderRadius: "50%",
              background: "radial-gradient(circle at 50% 42%, #F8FAFC 0%, #E0F2FE 100%)",
              border: `5px solid ${SKY_LIGHT}`,
              boxShadow: "0 0 0 3px #0B1622, 0 12px 26px rgba(0,0,0,0.72)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ transform: "translateY(24px)" }}>
              <BullHost
                mood={mapping.mood}
                pose={mapping.pose}
                prop={mapping.prop}
                outfit="explorer"
                lookAt={mapping.lookAt}
                mouthOpen={mouthOpen}
                chalkMode={false}
                scale={isLong ? 0.54 : 0.58}
              />
            </div>
          </div>
          <div
            style={{
              marginTop: -16,
              zIndex: 2,
              padding: "4px 14px",
              borderRadius: 999,
              backgroundColor: "#0B1622",
              border: `2.5px solid ${SKY_LIGHT}`,
              fontFamily: V5_FONTS.mono,
              fontSize: isLong ? 13.5 : 15,
              fontWeight: 900,
              letterSpacing: 1.0,
              color: SKY_LIGHT,
            }}
          >
            BÒ ĐỊA LÝ
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const BoHocDiaLyV5: React.FC<BoHocDiaLyV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const TRANS_FRAMES = 8;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: TEXT, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <VnGeoBeatScene bundle={bundle} beat={beat} isLong={isLong} />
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
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: SKY_LIGHT }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
