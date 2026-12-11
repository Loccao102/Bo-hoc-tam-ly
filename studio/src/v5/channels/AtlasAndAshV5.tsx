import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { GeoMapV5 } from "../engines/geo/GeoMapV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";

export type AtlasAndAshV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#141210";
const PARCHMENT = "#E8E1D5";
const PARCHMENT_DARK = "#D6CCB8";
const INK = "#1C1917";
const BORDER_RED = "#DC2626";
const CREAM = "#F5EFE6";

const renderGeoVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  switch (beat.visual_module) {
    case "MapLibre3DFlyover":
      return (
        <MapLibre3DFlyover
          stylePreset="parchment"
          regionTitle={vp.regionTitle || beat.headline}
          subtitle={vp.subtitle || beat.kicker || "3D GEOPOLITICAL SURVEY"}
          center={vp.center || [33.71, 21.87]}
          fromCenter={vp.fromCenter}
          zoom={vp.zoom}
          fromZoom={vp.fromZoom}
          pitch={vp.pitch}
          bearing={vp.bearing}
          pins={vp.pins}
          routes={vp.routes}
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
          regionTitle={vp.regionTitle || beat.headline}
          subtitle={vp.subtitle || beat.kicker || "CARTOGRAPHIC SURVEY"}
          center={vp.center}
          fromCenter={vp.fromCenter}
          scale={vp.scale}
          fromScale={vp.fromScale}
          highlightIsoCodes={vp.highlightIsoCodes}
          dangerIsoCodes={vp.dangerIsoCodes}
          pins={vp.pins}
          routes={vp.routes}
          compact={compact}
        />
      );
    case "BarChart": {
      const bars: any[] = Array.isArray(vp.bars) ? vp.bars : [];
      const maxV = Math.max(...bars.map((b) => Number(b.value) || 0), 1) * 1.12;
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: PARCHMENT,
            color: INK,
            borderRadius: 12,
            padding: compact ? "24px 20px" : "30px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 2, color: BORDER_RED }}>
              {vp.subtitle || "GEOPOLITICAL METRIC"}
            </div>
            <div style={{ fontSize: compact ? 24 : 28, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, marginTop: 4 }}>
              {vp.title || beat.headline}
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
            {bars.map((b, idx) => (
              <div key={idx}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 19, fontWeight: 900 }}>{b.label}</span>
                  <span style={{ fontSize: 21, fontWeight: 900, color: b.isDanger ? BORDER_RED : "#B45309" }}>
                    {b.displayValue || b.value}
                  </span>
                </div>
                <div style={{ height: 28, backgroundColor: PARCHMENT_DARK, borderRadius: 5, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.max(10, ((Number(b.value) || 0) / maxV) * 100)}%`,
                      height: "100%",
                      backgroundColor: b.isDanger ? BORDER_RED : "#B45309",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    default:
      return (
        <ParallaxArchive25D
          src={beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined)}
          cutoutSrc={beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined)}
          headline={beat.headline}
          caption={vp.caption || beat.headline}
          credit={beat.source_credit || vp.credit || "ATLAS & ASH FIELD ARCHIVE"}
          stylePreset="parchment"
          fallbackCenter={vp.center}
          fallbackIsoCodes={vp.highlightIsoCodes}
          compact={compact}
        />
      );
  }
};

const AtlasBeatScene: React.FC<{ beat: ShowrunnerBeat; idx: number; isLong: boolean }> = ({ beat, idx, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 95 } });

  return (
    <AbsoluteFill
      style={{
        padding: isLong ? "96px 52px 44px 52px" : "96px 36px 92px 36px",
        display: "flex",
        flexDirection: isLong ? "row" : "column",
        gap: isLong ? 32 : 18,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
      }}
    >
      {isLong ? (
        <>
          <div style={{ flex: "0 0 58%", height: "100%" }}>{renderGeoVisual(beat, false)}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2.2, color: BORDER_RED }}>
              {beat.kicker || `SECTOR 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 44, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, lineHeight: 1.12 }}>
              {beat.headline}
            </div>
            {beat.statCallout && (
              <div style={{ fontSize: 23, fontWeight: 800, color: PARCHMENT, borderLeft: `4px solid ${BORDER_RED}`, paddingLeft: 14 }}>
                {beat.statCallout}
              </div>
            )}
            <div style={{ marginTop: "auto" }}>
              <KineticCaptionV5
                text={beat.narration || beat.headline}
                wordTimings={beat.wordTimings}
                highlightWords={beat.highlight_words}
                durationFrames={beat.durationFrames}
                accentColor={BORDER_RED}
                bgColor="rgba(20, 18, 16, 0.94)"
                borderColor="rgba(232,225,213,0.24)"
                textColor={CREAM}
                compact={false}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: 2.2, color: BORDER_RED, marginBottom: 6 }}>
              {beat.kicker || `SECTOR 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 42, fontFamily: V5_FONTS.serifEditorial, fontWeight: 900, lineHeight: 1.12 }}>
              {beat.headline}
            </div>
            {beat.statCallout && (
              <div style={{ marginTop: 8, fontSize: 19, fontWeight: 800, color: PARCHMENT_DARK }}>
                — {beat.statCallout}
              </div>
            )}
          </div>
          <div style={{ flex: 1, minHeight: 920 }}>{renderGeoVisual(beat, true)}</div>
          <KineticCaptionV5
            text={beat.narration || beat.headline}
            wordTimings={beat.wordTimings}
            highlightWords={beat.highlight_words}
            durationFrames={beat.durationFrames}
            accentColor={BORDER_RED}
            bgColor="rgba(20, 18, 16, 0.94)"
            borderColor="rgba(232,225,213,0.24)"
            textColor={CREAM}
            compact={true}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

export const AtlasAndAshV5: React.FC<AtlasAndAshV5Props> = ({ bundle, mode, noMusic = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isLong = mode ? mode === "long16x9" : width > height;
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;

  const activeBeat =
    bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) || bundle.beats[0];
  const activeCenter = ((activeBeat?.visualProps as any)?.center as [number, number] | undefined) || [0, 20];
  const latStr = `${Math.abs(activeCenter[1]).toFixed(2)}°${activeCenter[1] >= 0 ? "N" : "S"}`;
  const lonStr = `${Math.abs(activeCenter[0]).toFixed(2)}°${activeCenter[0] >= 0 ? "E" : "W"}`;

  const TRANS_FRAMES = 8;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: CREAM, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(232,225,213,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(232,225,213,0.045) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 30,
          left: isLong ? 52 : 40,
          right: isLong ? 52 : 40,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(232,225,213,0.2)",
          paddingBottom: 10,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 12, height: 18, border: `3px solid ${BORDER_RED}`, display: "inline-block" }} />
          <span style={{ fontSize: 17, fontWeight: 900, letterSpacing: 2.6 }}>ATLAS & ASH</span>
        </div>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 13, fontWeight: 700, color: PARCHMENT_DARK }}>
          {latStr} · {lonStr}
        </div>
      </div>

      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <AtlasBeatScene beat={beat} idx={idx} isLong={isLong} />
            </TransitionSeries.Sequence>
            {idx < bundle.beats.length - 1 && (
              <TransitionSeries.Transition
                presentation={idx % 2 === 0 ? slide({ direction: "from-right" }) : fade()}
                timing={linearTiming({ durationInFrames: TRANS_FRAMES })}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(232,225,213,0.14)", zIndex: 50 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: BORDER_RED }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
