import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  ComicCaptionsAndMeter,
  FontStyles,
  PaperBackground,
  RubberStamp,
  ScribbleDefs,
  TopHud,
} from "./components/PaperElements";
import { ConceptDiagram } from "./scenes/ConceptDiagram";
import { DataStory } from "./scenes/DataStory";
import { HostStage } from "./scenes/HostStage";
import { QuoteCard } from "./scenes/QuoteCard";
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

  // Smooth subtle camera motion (push_in / pan_slow / focus_close / shake)
  const prog = frame / Math.max(1, beat.durationFrames);
  let camTransform = "none";
  if (beat.camera === "push_in") {
    const s = 1 + 0.025 * prog;
    camTransform = `scale(${s})`;
  } else if (beat.camera === "focus_close") {
    const s = 1.02 + 0.03 * prog;
    camTransform = `scale(${s})`;
  } else if (beat.camera === "pan_slow") {
    const tx = interpolate(prog, [0, 1], [-8, 8]);
    camTransform = `translateX(${tx}px)`;
  } else if (beat.camera === "shake" && frame < 10) {
    const sx = Math.sin(frame * 2.4) * (10 - frame) * 0.9;
    camTransform = `translateX(${sx}px)`;
  }

  // Zero-fade frame 0 on first beat! Quick 5-frame entrance on subsequent beats
  const opacity =
    beatIndex === 0
      ? 1
      : interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });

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
  }

  const stampDelay = Math.max(18, Math.floor(beat.durationFrames * 0.42));

  return (
    <AbsoluteFill style={{ opacity, transform: camTransform }}>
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

  return (
    <AbsoluteFill>
      <FontStyles />
      <ScribbleDefs />

      {audioSrc && <Audio src={staticFile(audioSrc)} />}

      <PaperBackground theme={bundle.theme} chalkMode={isChalk} />
      <TopHud meta={bundle.meta} chalkMode={isChalk} />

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

      <ComicCaptionsAndMeter
        chunks={captionChunks}
        currentTimeSec={currentTimeSec}
        totalSec={bundle.totalSec}
        mouthVal={mouthVal}
        theme={bundle.theme}
        chalkMode={isChalk}
        captionFontSize={currentBeat?.sceneProps?.longformVisual ? 46 : undefined}
      />
    </AbsoluteFill>
  );
};

export const EpisodeVideo: React.FC<{
  bundle: ActiveEpisodeBundle;
  noMusic?: boolean;
}> = (props) => {
  // Always use the authentic Paper Zine engine when beats use Zine scenes (HostStage/StoryWorld/DataStory/SplitCompare/QuoteCard/TwistMoment/ConceptDiagram/TimelineJourney)
  const usesLegacyV3Cards =
    props.bundle.schemaVersion === "3.0" &&
    props.bundle.beats.some((b) => String(b.scene || "").endsWith("V3"));
  if (usesLegacyV3Cards) {
    return <PortraitVideoV3 bundle={props.bundle} noMusic={props.noMusic} />;
  }
  return <LegacyEpisodeVideo {...props} />;
};
