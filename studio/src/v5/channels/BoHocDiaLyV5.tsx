import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { BullHost } from "../../components/BullHost";
import { COW_MOOD_MAP, ShowrunnerBeat, ShowrunnerBundle } from "../../v4/channelThemes";
import { V5_FONTS } from "../fontsV5";
import { KineticCaptionV5 } from "../KineticCaptionV5";
import { GeoMapV5 } from "../engines/geo/GeoMapV5";
import { MapLibre3DFlyover } from "../engines/geo/MapLibre3DFlyover";
import { ParallaxArchive25D } from "../engines/history/ParallaxArchive25D";

export type BoHocDiaLyV5Props = {
  bundle: ShowrunnerBundle;
  mode?: "short9x16" | "long16x9";
  noMusic?: boolean;
};

const BG = "#0B1622";
const ACCENT = "#0EA5E9";
const GOLD = "#F59E0B";
const TEXT = "#F8FAFC";

const renderVnGeoVisual = (beat: ShowrunnerBeat, compact: boolean) => {
  const vp = (beat.visualProps || {}) as Record<string, any>;
  if (beat.visual_module === "MapLibre3DFlyover") {
    return (
      <MapLibre3DFlyover
        stylePreset="ocean_vn"
        regionTitle={vp.regionTitle || beat.headline}
        subtitle={vp.subtitle || "BẢN ĐỒ 3D ĐỊA CHÍNH TRỊ"}
        center={vp.center || [107.8, 16.2]}
        fromCenter={vp.fromCenter}
        zoom={vp.zoom}
        pitch={vp.pitch}
        bearing={vp.bearing}
        pins={vp.pins}
        routes={vp.routes}
        showVietnamIslands={true}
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
        credit={beat.source_credit || "TƯ LIỆU ĐỊA LÝ"}
        stylePreset="dark_intel"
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
      regionTitle={vp.regionTitle || beat.headline}
      subtitle={vp.subtitle || "BẢN ĐỒ ĐỊA CHÍNH TRỊ"}
      center={vp.center || [107.8, 16.2]}
      fromCenter={vp.fromCenter}
      scale={vp.scale}
      fromScale={vp.fromScale}
      highlightIsoCodes={vp.highlightIsoCodes || ["704"]}
      dangerIsoCodes={vp.dangerIsoCodes}
      pins={vp.pins}
      routes={vp.routes}
      showVietnamIslands={true}
      compact={compact}
    />
  );
};

const VnGeoBeatScene: React.FC<{ beat: ShowrunnerBeat; idx: number; isLong: boolean }> = ({ beat, idx, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const mapping = beat.cow_mood ? COW_MOOD_MAP[beat.cow_mood] : null;
  const mouthOpen = 0.22 + Math.abs(Math.sin(frame * 0.28)) * 0.55;

  return (
    <AbsoluteFill
      style={{
        padding: isLong ? "96px 52px 44px 52px" : "96px 36px 92px 36px",
        display: "flex",
        flexDirection: isLong ? "row" : "column",
        gap: isLong ? 30 : 18,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
      }}
    >
      {isLong ? (
        <>
          <div style={{ flex: "0 0 58%", height: "100%" }}>{renderVnGeoVisual(beat, false)}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1.8, color: ACCENT }}>
              {beat.kicker || `HỒ SƠ 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.15 }}>{beat.headline}</div>
            {beat.statCallout && (
              <div style={{ fontSize: 22, fontWeight: 800, color: GOLD, borderLeft: `4px solid ${GOLD}`, paddingLeft: 14 }}>
                {beat.statCallout}
              </div>
            )}
            <div style={{ marginTop: "auto" }}>
              <KineticCaptionV5
                text={beat.narration || beat.headline}
                wordTimings={beat.wordTimings}
                highlightWords={beat.highlight_words}
                durationFrames={beat.durationFrames}
                accentColor={ACCENT}
                bgColor="rgba(11, 22, 34, 0.94)"
                borderColor="rgba(56,189,248,0.34)"
                textColor={TEXT}
                compact={false}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1.8, color: ACCENT, marginBottom: 6 }}>
              {beat.kicker || `HỒ SƠ 0${idx + 1}`}
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15 }}>{beat.headline}</div>
          </div>
          <div style={{ flex: 1, minHeight: 920 }}>{renderVnGeoVisual(beat, true)}</div>
          <KineticCaptionV5
            text={beat.narration || beat.headline}
            wordTimings={beat.wordTimings}
            highlightWords={beat.highlight_words}
            durationFrames={beat.durationFrames}
            accentColor={ACCENT}
            bgColor="rgba(11, 22, 34, 0.94)"
            borderColor="rgba(56,189,248,0.34)"
            textColor={TEXT}
            compact={true}
          />
        </>
      )}

      {mapping && (
        <div style={{ position: "absolute", right: 32, bottom: isLong ? 32 : 210, zIndex: 25 }}>
          <div style={{ width: 152, height: 152, borderRadius: "50%", backgroundColor: "#122336", border: `3.5px solid ${ACCENT}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BullHost
              mood={mapping.mood}
              pose={mapping.pose}
              prop={mapping.prop}
              outfit="explorer"
              lookAt={mapping.lookAt}
              mouthOpen={mouthOpen}
              chalkMode={false}
              scale={0.5}
              closeup
              pip
            />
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 30,
          left: isLong ? 52 : 36,
          right: isLong ? 52 : 36,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(56,189,248,0.28)",
          paddingBottom: 10,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: ACCENT, display: "inline-block" }} />
          <span style={{ fontSize: 17, fontWeight: 900, letterSpacing: 2 }}>BÒ HỌC ĐỊA LÝ</span>
        </div>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 12.5, fontWeight: 700, color: "#7DD3FC" }}>
          {bundle.episodeId} · ĐỊA CHÍNH TRỊ
        </div>
      </div>

      <TransitionSeries>
        {bundle.beats.map((beat, idx) => (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={beat.durationFrames + (idx < bundle.beats.length - 1 ? TRANS_FRAMES : 0)}>
              <VnGeoBeatScene beat={beat} idx={idx} isLong={isLong} />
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

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, backgroundColor: "rgba(56,189,248,0.16)", zIndex: 50 }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", backgroundColor: ACCENT }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
