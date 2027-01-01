import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ComicCaptionsAndMeter,
  FontStyles,
  RubberStamp,
  ScribbleDefs,
} from "./components/PaperElements";
import { DynamicBackdrop, DynamicHud, resolveSurfacePalette, SurfaceContext } from "./components/DynamicBackdrop";
import { LikeSubscribeCtaV6 } from "./v5/LikeSubscribeCtaV6";
import { ComicStrip } from "./scenes/ComicStrip";
import { ConceptDiagram } from "./scenes/ConceptDiagram";
import { CycleLoop } from "./scenes/CycleLoop";
import { DataStory } from "./scenes/DataStory";
import {
  FloatingCanvasLayout,
  FullBleedPhotoLayout,
  HeroHostLayout,
  KineticTypeLayout,
  SplitScreenLayout,
} from "./scenes/EditorialLayouts";
import { EvidenceBoard } from "./scenes/EvidenceBoard";
import { HostStage } from "./scenes/HostStage";
import { KineticStatHero } from "./scenes/KineticStatHero";
import { QuoteCard } from "./scenes/QuoteCard";
import { ScaleBalance } from "./scenes/ScaleBalance";
import { SplitCompare } from "./scenes/SplitCompare";
import { StoryWorld } from "./scenes/StoryWorld";
import { TimelineJourney } from "./scenes/TimelineJourney";
import { TwistMoment } from "./scenes/TwistMoment";
import { ActiveEpisodeBundle, AlignedBeat, CaptionChunk } from "./types";
import { LongformPortraitBeat } from "./LongformPortraitBeat";
import { PortraitVideoV3 } from "./v3/StudioV3Videos";

const BeatScene: React.FC<{
  beat: AlignedBeat;
  bundle: ActiveEpisodeBundle;
  beatIndex: number;
  mouthOpen: number;
}> = ({ beat, bundle, beatIndex, mouthOpen }) => {
  const frame = useCurrentFrame(); // local frame inside Sequence
  const { fps } = useVideoConfig();

  // Smooth subtle camera motion (push_in / pan_slow / focus_close / shake)
  // Retention v4: 0-0.6s kinetic hook punch on beat 0 + subtle mid-beat re-frame for long beats (>4.8s)
  const prog = frame / Math.max(1, beat.durationFrames);
  const camParts: string[] = [];
  if (beatIndex === 0 && frame < 18) {
    const punch = interpolate(frame, [0, 18], [1.072, 1.0], { extrapolateRight: "clamp" });
    camParts.push(`scale(${punch.toFixed(4)})`);
  } else if (beat.durationFrames > 144 && prog > 0.48) {
    const reframe = interpolate(prog, [0.48, 0.56], [1.0, 1.034], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    camParts.push(`scale(${reframe.toFixed(4)})`);
  }
  if (beat.camera === "push_in") {
    camParts.push(`scale(${1 + 0.028 * prog})`);
  } else if (beat.camera === "focus_close") {
    camParts.push(`scale(${1.02 + 0.032 * prog})`);
  } else if (beat.camera === "pan_slow") {
    camParts.push(`translateX(${interpolate(prog, [0, 1], [-10, 10])}px)`);
  } else if (beat.camera === "shake" && frame < 12) {
    camParts.push(`translateX(${Math.sin(frame * 2.4) * (12 - frame) * 0.9}px)`);
  }

  // Kinetic scene transitions (whip / zoom / wipe / bloom / fade) — zero-fade frame 0 on first beat!
  let opacity = 1;
  let clipPath: string | undefined;
  if (beatIndex > 0) {
    const tr = beat.trans || "fade";
    const sp = spring({ frame, fps, config: { damping: 16, stiffness: 210 } });
    if (tr === "whip") {
      camParts.push(`translateX(${(1 - sp) * 85}px)`);
      opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
    } else if (tr === "zoom") {
      camParts.push(`scale(${0.92 + 0.08 * sp})`);
      opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
    } else if (tr === "wipe") {
      const pct = interpolate(frame, [0, 9], [100, 0], { extrapolateRight: "clamp" });
      clipPath = `inset(0 ${pct}% 0 0)`;
    } else if (tr === "bloom") {
      camParts.push(`scale(${0.95 + 0.05 * sp})`);
      opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
    } else {
      opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
    }
  }
  const camTransform = camParts.length ? camParts.join(" ") : "none";

  const common = {
    beat,
    theme: bundle.theme,
    outfit: bundle.outfit,
    mouthOpen,
  };

  let content: React.ReactNode = null;
  if (beat.sceneProps?.video) {
    const p = beat.sceneProps;
    content = (
      <AbsoluteFill style={{ background: "#171615", color: "white" }}>
        <OffthreadVideo
          src={staticFile(p.video)}
          startFrom={Math.round(Number(p.videoStartSec || 0) * bundle.fps)}
          endAt={p.videoEndSec ? Math.round(Number(p.videoEndSec) * bundle.fps) : undefined}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div style={{ position: "absolute", left: 42, right: 42, bottom: 220, padding: "24px 28px", background: "rgba(22,21,19,.82)", borderLeft: "8px solid #C7463D", font: "700 28px sans-serif", lineHeight: 1.3 }}>
          <div style={{ fontSize: 17, letterSpacing: 2, marginBottom: 8 }}>{p.provenance || "TƯ LIỆU VIDEO"}</div>
          {p.videoCaption || "Tư liệu video"}
          {(p.source || p.credit) && <div style={{ marginTop: 12, fontSize: 17, fontWeight: 500 }}>{p.credit || p.source}</div>}
        </div>
      </AbsoluteFill>
    );
  } else if (beat.sceneProps?.longformVisual) {
    content = <LongformPortraitBeat beat={beat} outfit={bundle.outfit} mouthOpen={mouthOpen} />;
  } else if (!beat.twistSilence && beat.layout === "full_bleed_photo") {
    content = <FullBleedPhotoLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
  } else if (!beat.twistSilence && beat.layout === "kinetic_type") {
    content = <KineticTypeLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
  } else if (!beat.twistSilence && beat.layout === "split_screen") {
    content = <SplitScreenLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
  } else if (!beat.twistSilence && beat.layout === "hero_host") {
    content = <HeroHostLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
  } else if (!beat.twistSilence && beat.layout === "floating") {
    content = <FloatingCanvasLayout beat={beat} bundle={bundle} mouthOpen={mouthOpen} />;
  } else switch (beat.scene) {
    case "HostStage":
      content = <HostStage {...common} isFirstBeat={beatIndex === 0} />;
      break;
    case "StoryWorld":
      content = <StoryWorld {...common} />;
      break;
    case "DataStory":
      content = <DataStory {...common} />;
      break;
    case "QuoteCard":
      content = <QuoteCard {...common} />;
      break;
    case "TimelineJourney":
      content = <TimelineJourney {...common} />;
      break;
    case "ConceptDiagram":
      content = <ConceptDiagram {...common} />;
      break;
    case "SplitCompare":
      content = <SplitCompare {...common} />;
      break;
    case "TwistMoment":
      content = <TwistMoment {...common} />;
      break;
    case "KineticStatHero":
      content = <KineticStatHero {...common} />;
      break;
    case "ComicStrip":
      content = <ComicStrip {...common} />;
      break;
    case "EvidenceBoard":
      content = <EvidenceBoard {...common} />;
      break;
    case "ScaleBalance":
      content = <ScaleBalance {...common} />;
      break;
    case "CycleLoop":
      content = <CycleLoop {...common} />;
      break;
  }

  const stampDelay = Math.max(18, Math.floor(beat.durationFrames * 0.42));

  return (
    <AbsoluteFill style={{ opacity, transform: camTransform, clipPath }}>
      {content}
      {beat.stamp && (
        <RubberStamp
          label={beat.stamp}
          tone={beat.stampTone || "red"}
          delayFrames={stampDelay}
        />
      )}
    </AbsoluteFill>
  );
};

const LegacyEpisodeVideo: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = ({ bundle, noMusic = false }) => {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / bundle.fps;
  const mouthVal = bundle.mouthOpen[Math.min(frame, bundle.mouthOpen.length - 1)] || 0;

  // Determine current active beat for background chalkMode & captions
  const currentBeat =
    bundle.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) ||
    bundle.beats[bundle.beats.length - 1];

  const captionChunks: CaptionChunk[] = currentBeat?.sceneProps?.longformVisual
    ? (currentBeat.chunks || []).flatMap((chunk) => {
        const words = chunk.words || [];
        const groups: CaptionChunk[] = [];
        for (let i = 0; i < words.length; i += 4) {
          const group = words.slice(i, i + 4);
          if (group.length) groups.push({ words: group, start: group[0].start, end: group[group.length - 1].end });
        }
        return groups;
      })
    : currentBeat?.chunks || [];

  const isChalk = Boolean(currentBeat?.twistSilence);
  const audioSrc = noMusic ? bundle.audioNoMusicFile : bundle.audioFile;
  const activeArtStyle = bundle.artStyle || "paper_zine";
  const activeBg = currentBeat?.bg || "default";
  const activeHud =
    currentBeat?.hud && currentBeat.hud !== "default"
      ? currentBeat.hud
      : bundle.hudStyle || "standard";
  const activeSurf = resolveSurfacePalette(activeArtStyle, activeBg, isChalk);

  return (
    <SurfaceContext.Provider value={activeSurf}>
      <AbsoluteFill>
        <FontStyles />
        <ScribbleDefs />

        {audioSrc && <Audio src={staticFile(audioSrc)} />}

        <DynamicBackdrop
          artStyle={activeArtStyle}
          bgTone={activeBg}
          theme={bundle.theme}
          chalkMode={isChalk}
        />

        {bundle.beats.map((beat, idx) => (
          <Sequence
            key={beat.id}
            from={beat.startFrame}
            durationInFrames={Math.max(1, beat.durationFrames)}
          >
            <BeatScene
              beat={beat}
              bundle={bundle}
              beatIndex={idx}
              mouthOpen={mouthVal}
            />
          </Sequence>
        ))}

        <DynamicHud
          leftLabel={(bundle.meta.hudTitle || "").trim()}
          brand={bundle.meta.brand}
          hudStyle={activeHud}
          artStyle={activeArtStyle}
          bgTone={activeBg}
          chalkMode={isChalk}
        />

        <ComicCaptionsAndMeter
          chunks={captionChunks}
          currentTimeSec={currentTimeSec}
          totalSec={bundle.totalSec}
          mouthVal={mouthVal}
          theme={bundle.theme}
          chalkMode={isChalk}
          captionFontSize={currentBeat?.sceneProps?.longformVisual ? 46 : undefined}
        />

        <LikeSubscribeCtaV6
          channelName={bundle.meta.brand || "Bò Học Tâm Lý"}
          lang={(bundle.meta.brand || "").toLowerCase().includes("mindbull") ? "en" : "vi"}
          surface={isChalk ? "dark" : "light"}
          compact={true}
        />
      </AbsoluteFill>
    </SurfaceContext.Provider>
  );
};

export const EpisodeVideo: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = (props) => {
  // Always use the authentic Paper Zine engine when beats use Zine scenes (HostStage/StoryWorld/DataStory/SplitCompare/QuoteCard/TwistMoment/ConceptDiagram/TimelineJourney)
  const hasDirectorFraming =
    Boolean(props.bundle.artStyle && props.bundle.artStyle !== "paper_zine") ||
    props.bundle.beats.some((b) => Boolean(b.layout && b.layout !== "boxed_card"));
  const usesLegacyV3Cards =
    !hasDirectorFraming &&
    props.bundle.schemaVersion === "3.0" &&
    props.bundle.beats.filter((b) => String(b.scene || "").endsWith("V3")).length >
      props.bundle.beats.length / 2;
  if (usesLegacyV3Cards) {
    return <PortraitVideoV3 bundle={props.bundle} noMusic={props.noMusic} />;
  }
  return <LegacyEpisodeVideo {...props} />;
};
