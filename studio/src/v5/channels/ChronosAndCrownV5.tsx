import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { TacticalBattleV5 } from "../engines/history/TacticalBattleV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";

export type ChronosAndCrownV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#0F1014";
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
        subtitle={vp.subtitle || "THEATER TERRAIN FLYOVER"}
        center={vp.center || [12.5, 41.9]}
        fromCenter={vp.fromCenter}
        zoom={vp.zoom}
        pitch={vp.pitch}
        bearing={vp.bearing}
        pins={vp.pins}
        routes={vp.routes}
        compact={compact}
      />
    );
  }
  if (beat.visual_module === "ParallaxArchive25D" || beat.visual_module === "KenBurnsPhoto") {
    return (
      <ParallaxArchive25D
        src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
        cutoutSrc={beat.cutout_path}
        headline={beat.headline}
        caption={vp.caption || beat.headline}
        credit={beat.source_credit || "HISTORICAL ARCHIVE"}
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
      regionTitle={vp.regionTitle || beat.headline}
      subtitle={vp.subtitle || "CAMPAIGN DOSSIER"}
      center={vp.center || [12.5, 41.9]}
      fromCenter={vp.fromCenter}
      scale={vp.scale}
      fromScale={vp.fromScale}
      highlightIsoCodes={vp.highlightIsoCodes}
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
};

const ChronosBeatScene: React.FC<{ beat: ShowrunnerBeat; idx: number; isLong: boolean }> = ({ beat, idx, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 90 } });

  return (
    <AbsoluteFill
      style={{
        padding: isLong ? "94px 52px 44px 52px" : "96px 36px 90px 36px",
        display: "flex",
        flexDirection: isLong ? "row" : "column",
        gap: isLong ? 32 : 18,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
      }}
    >
      {isLong ? (
        <>
          <div style={{ flex: "0 0 58%", height: "100%" }}>{renderGlobalHistoryVisual(beat, false)}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.2, color: GOLD }}>
              {beat.kicker || `CHRONICLE 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 44, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, lineHeight: 1.12 }}>
              {beat.headline}
            </div>
            {beat.statCallout && (
              <div style={{ fontSize: 22, fontWeight: 800, color: "#FCA5A5", borderLeft: `4px solid ${CRIMSON}`, paddingLeft: 14 }}>
                {beat.statCallout}
              </div>
            )}
            <div style={{ marginTop: "auto" }}>
              <KineticCaptionV5
                text={beat.narration || beat.headline}
                wordTimings={beat.wordTimings}
                highlightWords={beat.highlight_words}
                durationFrames={beat.durationFrames}
                accentColor={GOLD}
                bgColor="rgba(15, 16, 20, 0.94)"
                borderColor="rgba(212,175,55,0.32)"
                textColor={TEXT}
                compact={false}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: 2.2, color: GOLD, marginBottom: 6 }}>
              {beat.kicker || `CHRONICLE 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 42, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, lineHeight: 1.12 }}>
              {beat.headline}
            </div>
          </div>
          <div style={{ flex: 1, minHeight: 920 }}>{renderGlobalHistoryVisual(beat, true)}</div>
          <KineticCaptionV5
            text={beat.narration || beat.headline}
            wordTimings={beat.wordTimings}
            highlightWords={beat.highlight_words}
            durationFrames={beat.durationFrames}
            accentColor={GOLD}
            bgColor="rgba(15, 16, 20, 0.94)"
            borderColor="rgba(212,175,55,0.32)"
            textColor={TEXT}
            compact={true}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

export const ChronosAndCrownV5: React.FC<ChronosAndCrownV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const TRANS_FRAMES = 8;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: TEXT, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: 30,
          left: isLong ? 52 : 36,
          right: isLong ? 52 : 36,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(212,175,55,0.28)",
          paddingBottom: 10,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 10, height: 10, backgroundColor: GOLD, transform: "rotate(45deg)", display: "inline-block" }} />
          <span style={{ fontSize: 17, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, letterSpacing: 2.4 }}>
            CHRONOS & CROWN
          </span>
        </div>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: GOLD }}>
          {bundle.episodeId} · MILITARY ARCHIVE
        </div>
      </div>

      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <ChronosBeatScene beat={beat} idx={idx} isLong={isLong} />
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

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(212,175,55,0.16)", zIndex: 50 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: GOLD }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
