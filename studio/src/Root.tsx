import React from "react";
import { Composition } from "remotion";
import { CoverStill } from "./CoverStill";
import { EpisodeVideo } from "./EpisodeVideo";
import { LongformCover } from "./LongformCover";
import { LongformBundle, LongformVideo } from "./LongformVideo";
import { BullModelSheet } from "./v3/BullModelSheet";
import { LongformYoutubeOutro } from "./v3/LongformYoutubeOutro";
import { ShortYoutubeOutro } from "./v3/ShortYoutubeOutro";
import { ZineShowcase16x9 } from "./v3/ZineShowcase16x9";
import {
  DEFAULT_LONG_BUNDLE,
  DEFAULT_SHORT_BUNDLE,
  UniversalShowrunnerVideo,
} from "./v4/UniversalShowrunnerVideo";
import {
  BaoModelSheet,
  LocCaoCover,
  LocCaoLongformCover,
  LocCaoLongformOutro,
  LocCaoLongformVideo,
  LocCaoOutro,
  LocCaoVideo,
} from "./loccao";
import rawBundle from "./episodes/activeBundle.json";
import { ActiveEpisodeBundle } from "./types";
import { GeoHistoryCoverV5 } from "./v5/GeoHistoryCoverV5";
import { ShowrunnerCoverV4 } from "./v4/ShowrunnerCoverV4";
import { ConceptBoardsV9 } from "./v5/ConceptBoardsV9";
import { MixedMediaConceptsV10 } from "./v5/MixedMediaConceptsV10";
import { MixedMediaStage } from "./experimental/MixedMediaStage";
import { FacebookCarouselCard } from "./experimental/FacebookCarouselCard";
import { ChubbyToonDemo9x16, ChubbyToonSheet16x9 } from "./toon/ChubbyToonDemo";
import { ToonStyleOptions16x9 } from "./toon/ToonStyleOptions";
import { VhS11ChubbyToon } from "./toon/VhS11ChubbyToon";
import vhS11ToonProps from "./toon/vh_s11_toon_props.json";
import {
  DEFAULT_LONG_BUNDLE as DEFAULT_TOON_LONG_BUNDLE,
  DEFAULT_SHORT_BUNDLE as DEFAULT_TOON_SHORT_BUNDLE,
  ToonEpisodeBundle,
  ToonEpisodePlayer,
} from "./toon/ToonEpisodePlayer";
import { ToonShotCatalog16x9 } from "./toon/ToonShotCatalog16x9";
import { ArtDirectorBlindTest16x9 } from "./toon/ArtDirectorBlindTest16x9";
import { BoEraWardrobeShowcase16x9 } from "./toon/BoEraWardrobeShowcase16x9";
import { GeoSportArtShowcase16x9, GeoSportBreakingShowcase9x16 } from "./toon/GeoSportArtShowcase";

const bundle = rawBundle as unknown as ActiveEpisodeBundle;
const longformBundle = rawBundle as unknown as LongformBundle;

export const RemotionRoot: React.FC = () => {
  const fps = bundle.fps || 30;
  const durationInFrames = Math.max(30, bundle.totalFrames || 90);

  return (
    <>
      <Composition
        id="Longform-16x9"
        component={LongformVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle, noMusic: false }}
      />
      <Composition
        id="Longform-16x9-NoMusic"
        component={LongformVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle, noMusic: true }}
      />
      <Composition
        id="Longform-Cover-16x9"
        component={LongformCover}
        durationInFrames={1}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle }}
      />
      <Composition
        id="Episode-9x16"
        component={EpisodeVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle, noMusic: false }}
      />
      <Composition
        id="Episode-9x16-NoMusic"
        component={EpisodeVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle, noMusic: true }}
      />
      <Composition
        id="Episode-Cover-9x16"
        component={CoverStill}
        durationInFrames={1}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle }}
      />
      <Composition
        id="LongformOutro-16x9"
        component={LongformYoutubeOutro}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle }}
      />
      <Composition
        id="ShortOutro-9x16"
        component={ShortYoutubeOutro}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle }}
      />
      <Composition
        id="ZineShowcase-16x9"
        component={ZineShowcase16x9}
        durationInFrames={720}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BullModelSheet"
        component={BullModelSheet}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LocCao-9x16"
        component={LocCaoVideo as React.ComponentType<any>}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle, noMusic: false }}
      />
      <Composition
        id="LocCao-9x16-NoMusic"
        component={LocCaoVideo as React.ComponentType<any>}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle, noMusic: true }}
      />
      <Composition
        id="LocCao-Cover-9x16"
        component={LocCaoCover as React.ComponentType<any>}
        durationInFrames={1}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ bundle }}
      />
      <Composition
        id="LocCaoOutro-9x16"
        component={LocCaoOutro as React.ComponentType<any>}
        durationInFrames={105}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle }}
      />
      <Composition
        id="LocCao-16x9"
        component={LocCaoLongformVideo as React.ComponentType<any>}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle, noMusic: false }}
      />
      <Composition
        id="LocCao-16x9-NoMusic"
        component={LocCaoLongformVideo as React.ComponentType<any>}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle, noMusic: true }}
      />
      <Composition
        id="LocCao-Cover-16x9"
        component={LocCaoLongformCover as React.ComponentType<any>}
        durationInFrames={1}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle }}
      />
      <Composition
        id="LocCaoOutro-16x9"
        component={LocCaoLongformOutro as React.ComponentType<any>}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle: longformBundle }}
      />
      <Composition
        id="BaoModelSheet"
        component={BaoModelSheet}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShowrunnerShort9x16"
        component={UniversalShowrunnerVideo}
        durationInFrames={DEFAULT_SHORT_BUNDLE.totalFrames}
        fps={DEFAULT_SHORT_BUNDLE.fps}
        width={1080}
        height={1920}
        defaultProps={{
          bundle: DEFAULT_SHORT_BUNDLE,
          mode: "short9x16" as const,
          noMusic: false,
        }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(30, props.bundle?.totalFrames || DEFAULT_SHORT_BUNDLE.totalFrames),
          fps: props.bundle?.fps || DEFAULT_SHORT_BUNDLE.fps,
        })}
      />
      <Composition
        id="ShowrunnerLong16x9"
        component={UniversalShowrunnerVideo}
        durationInFrames={DEFAULT_LONG_BUNDLE.totalFrames}
        fps={DEFAULT_LONG_BUNDLE.fps}
        width={1920}
        height={1080}
        defaultProps={{
          bundle: DEFAULT_LONG_BUNDLE,
          mode: "long16x9" as const,
          noMusic: false,
        }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(30, props.bundle?.totalFrames || DEFAULT_LONG_BUNDLE.totalFrames),
          fps: props.bundle?.fps || DEFAULT_LONG_BUNDLE.fps,
        })}
      />
      <Composition
        id="GeoHistoryCover-16x9"
        component={GeoHistoryCoverV5}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle: DEFAULT_LONG_BUNDLE }}
      />
      <Composition
        id="ShowrunnerCoverV4-16x9"
        component={ShowrunnerCoverV4}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle: DEFAULT_LONG_BUNDLE }}
      />
      <Composition
        id="ShowrunnerCoverV4-9x16"
        component={ShowrunnerCoverV4}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle: DEFAULT_SHORT_BUNDLE }}
      />
      <Composition
        id="GeoHistoryCover-9x16"
        component={GeoHistoryCoverV5}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle: DEFAULT_SHORT_BUNDLE }}
      />
      <Composition
        id="ConceptBoardsV9"
        component={ConceptBoardsV9}
        durationInFrames={6}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MixedMediaConceptsV10"
        component={MixedMediaConceptsV10}
        durationInFrames={3}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ExperimentalMixedMedia"
        component={MixedMediaStage}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          channelPreset: "vn-history" as const,
          shotMode: "pure-photo" as const,
        }}
      />
      <Composition
        id="FacebookCard4x5"
        component={FacebookCarouselCard}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{
          preset: "post01-cover" as const,
        }}
      />
      <Composition
        id="ChubbyToonSheet-16x9"
        component={ChubbyToonSheet16x9}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ChubbyToonDemo-9x16"
        component={ChubbyToonDemo9x16}
        durationInFrames={480}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ToonStyleOptions-16x9"
        component={ToonStyleOptions16x9}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VhS11ChubbyToon-9x16"
        component={VhS11ChubbyToon}
        durationInFrames={vhS11ToonProps.totalFrames || 1603}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={vhS11ToonProps}
      />
      <Composition
        id="BoEraWardrobeShowcase-16x9"
        component={BoEraWardrobeShowcase16x9}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ArtDirectorBlindTest-16x9"
        component={ArtDirectorBlindTest16x9}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ToonShotCatalog-16x9"
        component={ToonShotCatalog16x9}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GeoSportArtShowcase-16x9"
        component={GeoSportArtShowcase16x9}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GeoSportBreakingShowcase-9x16"
        component={GeoSportBreakingShowcase9x16}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ToonShort-9x16"
        component={ToonEpisodePlayer}
        durationInFrames={DEFAULT_TOON_SHORT_BUNDLE.totalFrames || 180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ bundle: DEFAULT_TOON_SHORT_BUNDLE as ToonEpisodeBundle }}
        calculateMetadata={({ props }) => {
          const b = (props as { bundle?: ToonEpisodeBundle }).bundle;
          return {
            durationInFrames: Math.max(30, b?.totalFrames || 1800),
            fps: b?.fps || 30,
          };
        }}
      />
      <Composition
        id="ToonLong-16x9"
        component={ToonEpisodePlayer}
        durationInFrames={DEFAULT_TOON_LONG_BUNDLE.totalFrames || 180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ bundle: DEFAULT_TOON_LONG_BUNDLE as ToonEpisodeBundle }}
        calculateMetadata={({ props }) => {
          const b = (props as { bundle?: ToonEpisodeBundle }).bundle;
          return {
            durationInFrames: Math.max(30, b?.totalFrames || 18000),
            fps: b?.fps || 30,
          };
        }}
      />
    </>
  );
};
