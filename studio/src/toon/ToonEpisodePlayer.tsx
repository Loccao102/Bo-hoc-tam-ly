import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { ChubbyStickRig, ToonAction, ToonCharacterView, ToonMood, ToonProp, ToonViseme } from "./ChubbyStickRig";
import { CartoonStageBackdrop, ComicImpactBurst, ComicSpeedLines, ReactionPop, SpeechBubble, StagePreset } from "./CartoonStage";
import { DustPuffs, QuoteQuizNightStage, SunsetMemorialStage } from "./VhS11Stages";
import { ToonChannelId, resolveToonCast } from "./castPresets";
import { TOON_CHANNEL_THEMES } from "./channelThemes";
import { ToonEraId, resolveCowForEra } from "./eraWardrobes";
import { ToonAtlas, ToonAtlasProps } from "./ToonAtlas";
import { UnifiedBoOutroCard } from "../v5/UnifiedBoOutroCard";
import {
  CloseupBurstStage,
  ComicTriptychStage,
  CornerPresenterBadge,
  DiagonalSplitVs,
  HalftoneOverlay,
  SplitVsSpec,
  SpotlightOverlay,
  ToonPanelSpec,
  ToonShotType,
  ToonTransitionType,
} from "./ToonShotLayouts";
import {
  AnimatedChartHostShot,
  ArchiveDeskShot,
  ChalkboardSketchShot,
  ChapterCardShot,
  ChartBarSpec,
  CourtTribunalShot,
  EdutainmentActorLite,
  FlashbackOverlay,
  MetaphorScaleShot,
  PeepholePovOverlay,
  RelationEdge,
  RelationGraphShot,
  RelationNode,
  RetroTvNewsShot,
  SideScrollChaseShot,
  ThoughtBubbleShot,
  TimelineNode,
  TimelineScrollShot,
} from "./ToonEdutainmentShots";
import { VlL01LoGachCu, VlL01LoGachKetSuong, VlL01NhaBaKien, VlL01SoDoVuDai } from "./episodes/VlL01CustomScenes";
import { ToonWorldStage, hasWorldStage } from "./ToonWorldStages";
import { ToonUniqueComposition, resolveProgressiveAction } from "./ToonUniqueCompositions";
import {
  ToonGeoRealMapShot,
  ToonGeoRealMapSpec,
  ToonSportHeroStage,
  ToonSportHeroStageSpec,
  ToonSportPitchShot,
  ToonSportPitchSpec,
} from "./ToonGeoSportShots";
import { FootballActionSpec, ToonFootballAction } from "./ToonFootballAction";

loadBeVietnam("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "vietnamese"] });
loadNotoSerif("normal", { weights: ["700", "900"], subsets: ["latin", "vietnamese"] });

const INK = "#1A1411";

export type ToonStageType = StagePreset | "quote_night" | "sunset_memorial";

export interface ToonActorSpec {
  preset: string;
  label?: string;
  x: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  headView?: ToonCharacterView;
  mood?: ToonMood;
  action?: ToonAction;
  prop?: ToonProp;
  flagText?: string;
  talk?: boolean;
  enterFrom?: "left" | "right";
  showLabel?: boolean;
  hideShadow?: boolean;
  seed?: number;
}

export interface ToonCardSpec {
  type: "quote_quiz" | "bubble" | "chronicle" | "stat_vs" | "memorial";
  kicker?: string;
  title?: string;
  highlight?: string;
  body?: string;
  badge?: string;
  leftStat?: { value: string; label: string };
  rightStat?: { value: string; label: string };
}

export interface ToonBeatSpec {
  id: string;
  startFrame: number;
  durationFrames: number;
  chapter?: string;
  stage: ToonStageType;
  shot?: ToonShotType;
  transition?: ToonTransitionType;
  burstColors?: { bg: string; ray: string };
  splitVs?: SplitVsSpec;
  panels?: ToonPanelSpec[];
  pipHost?: {
    preset: string;
    label?: string;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    side?: "left" | "right";
    talk?: boolean;
    seed?: number;
  };
  crowdPreset?: {
    preset: string;
    count?: number;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    facing?: 1 | -1;
  };
  // === V3 Edutainment & Storytelling Specs ===
  chapterCard?: { kicker?: string; title: string; subtitle?: string };
  chalkboard?: { title: string; subtitle?: string; bullets: string[]; host?: EdutainmentActorLite };
  timeline?: { title: string; nodes: TimelineNode[]; host?: EdutainmentActorLite };
  relationGraph?: { title: string; nodes: RelationNode[]; edges: RelationEdge[] };
  chartHost?: { title: string; subtitle?: string; bars: ChartBarSpec[]; host?: EdutainmentActorLite };
  flashbackYear?: string;
  chase?: { chaser: EdutainmentActorLite; runner: EdutainmentActorLite; bannerText?: string };
  tribunal?: { judge: EdutainmentActorLite; accused: EdutainmentActorLite; headline?: string; verdictBadge?: string };
  peepholeLabel?: string;
  archiveDesk?: {
    imageSrc: string;
    photoTitle: string;
    sourceLabel: string;
    stampText?: string;
    noteText?: string;
    host?: EdutainmentActorLite;
  };
  thought?: {
    thinker: EdutainmentActorLite;
    dreamActor?: EdutainmentActorLite;
    bubbleText: string;
    bubbleStyle?: "thought" | "dream";
  };
  scaleMetaphor?: { title: string; leftLabel: string; rightLabel: string; tilt?: number };
  tvNews?: { anchor: EdutainmentActorLite; headline: string; ticker: string };
  customScene?: "vl_l01_lo_gach_cu" | "vl_l01_lo_gach_ket_suong" | "vl_l01_nha_ba_kien" | "vl_l01_so_do_vu_dai" | string;
  /** V5 Zero-Repeat Unique World Stage & Scene Variant */
  worldStage?: string;
  sceneVariant?: string;
  imageSrc?: string;
  propHint?: string;
  actorArcs?: Array<{ act2Action?: ToonAction; act3Action?: ToonAction; driftX?: number }>;
  /** V6 Embedded Pro Geo & Sport Shots */
  geoRealMap?: ToonGeoRealMapSpec;
  sportPitch?: ToonSportPitchSpec;
  sportHero?: ToonSportHeroStageSpec;
  /** V7 First-Person Legend Animated Action Cinema */
  footballAction?: FootballActionSpec;
  locationStamp?: string;
  /** V4 Era Wardrobe & Peeking Cow Cameo ("Bò xuyên không nhòm chuyện") */
  era?: ToonEraId;
  cameoPeek?: {
    side: "left" | "right" | "bottom";
    era?: ToonEraId;
    mood?: ToonMood;
    prop?: ToonProp;
    label?: string;
    bubbleText?: string;
    delayFrames?: number;
  };
  /** Optional multi-voice spoken lines for this beat */
  lines?: Array<{ text: string; voice?: string; pauseAfter?: number }>;
  bgmMood?: "tense" | "warm" | "playful" | "solemn" | "mystery" | "none";
  ambience?: "rain_night" | "crickets_village" | "river_wind" | "study_room" | "none";
  musicCut?: boolean;
  foley?: string[];

  narration: string;
  pauseAfter?: number;
  sfx?: "gong" | "whoosh" | "pop" | "boom" | "none";
  camera?: {
    mode: "wide" | "medium" | "punch_in";
    cx?: number;
    cy?: number;
    zoom?: number;
    shake?: boolean;
    dolly?: "in" | "out" | "pan_left" | "pan_right" | "none";
    dutchAngle?: number;
  };
  card?: ToonCardSpec;
  map?: Omit<ToonAtlasProps, "width" | "height" | "progress">;
  actors: ToonActorSpec[];
  fx?: {
    speedLines?: boolean;
    speedColor?: string;
    impactBurst?: { x: number; y: number; radius?: number; color?: string };
    dust?: { x: number; y: number; count?: number };
    reactions?: Array<{ x: number; y: number; text: string; color?: string; scale?: number }>;
  };
  ctaButtons?: boolean;
  longLinkText?: string;
}

export interface ToonEpisodeBundle {
  id: string;
  channel: ToonChannelId;
  format: "short" | "long";
  title: string;
  shortTopic?: string;
  era?: ToonEraId;
  longHubId?: string;
  sourceCredit?: string;
  legendMode?: boolean;
  legendName?: string;
  voiceMode?: "storyteller" | "multi";
  defaultVoice?: string;
  subtitleStyle?: "floating" | "bar";
  fps?: number;
  totalFrames?: number;
  audioSrc?: string;
  mouthOpen?: number[];
  beats: ToonBeatSpec[];
}

export const DEFAULT_SHORT_BUNDLE: ToonEpisodeBundle = {
  id: "TOON-PREVIEW-SHORT",
  channel: "vn-history",
  format: "short",
  title: "Chubby Ink Clean Engine Preview",
  fps: 30,
  totalFrames: 180,
  beats: [
    {
      id: "b01",
      startFrame: 0,
      durationFrames: 180,
      stage: "binh_than_dock",
      shot: "wide_stage",
      narration: "Xin chào từ Toon Episode Player — động cơ hoạt hình Option A dùng chung cho ba kênh mới!",
      card: { type: "bubble", kicker: "TOON ENGINE V3", body: "Option A · 22+ Khung Hình · 3 Chất Liệu Kênh · Hải Đăng" },
      actors: [
        { preset: "su_gia_host", x: 250, scale: 1.5, mood: "happy", action: "talk", talk: true, showLabel: true, seed: 1 },
        { preset: "bo_van_host", x: 540, scale: 1.52, mood: "smug", action: "point_up", prop: "book", showLabel: true, seed: 2 },
        { preset: "bo_dia_ly", x: 830, scale: 1.5, facing: -1, mood: "happy", action: "nod", prop: "globe", showLabel: true, seed: 3 },
      ],
    },
  ],
};

export const DEFAULT_LONG_BUNDLE: ToonEpisodeBundle = {
  ...DEFAULT_SHORT_BUNDLE,
  id: "TOON-PREVIEW-LONG",
  format: "long",
  beats: [
    {
      ...DEFAULT_SHORT_BUNDLE.beats[0],
      actors: [
        { preset: "su_gia_host", x: 560, scale: 1.32, mood: "happy", action: "talk", talk: true, showLabel: true, seed: 1 },
        { preset: "bo_van_host", x: 960, scale: 1.34, mood: "smug", action: "point_up", prop: "book", showLabel: true, seed: 2 },
        { preset: "bo_dia_ly", x: 1360, scale: 1.32, facing: -1, mood: "happy", action: "nod", prop: "globe", showLabel: true, seed: 3 },
      ],
    },
  ],
};

export const ToonEpisodePlayer: React.FC<{
  bundle?: ToonEpisodeBundle;
  subtitleStyle?: "floating" | "bar";
}> = ({
  bundle = DEFAULT_SHORT_BUNDLE,
  subtitleStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLong = width > height;
  const theme = TOON_CHANNEL_THEMES[bundle.channel] || TOON_CHANNEL_THEMES["vn-history"];
  const activeSubtitleStyle = subtitleStyle ?? bundle.subtitleStyle ?? "floating";
  const beats = bundle.beats.length > 0 ? bundle.beats : DEFAULT_SHORT_BUNDLE.beats;

  const foundIdx = beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames);
  const idx = foundIdx === -1 ? beats.length - 1 : foundIdx;
  const beat = beats[idx];
  const shot: ToonShotType = beat.shot || (beat.map ? "map_pip" : "wide_stage");
  const localFrame = Math.max(0, frame - beat.startFrame);
  const localProg = Math.min(1, localFrame / Math.max(1, beat.durationFrames));

  const isOutroCtaBeat = Boolean(
    beat.ctaButtons ||
      beat.longLinkText ||
      (idx === beats.length - 1 && bundle.format === "long")
  );

  // Keep floor elevated inside strict safe zones so character name pills clear floating subtitles
  // On outro CTA beats, lower slightly on 9:16 (1475) so actors have >170px sky clearance below UnifiedBoOutroCard!
  const floorY = isLong ? 790 : beat.map ? 1525 : isOutroCtaBeat ? 1475 : 1445;

  const rawAmp =
    bundle.mouthOpen && bundle.mouthOpen.length > 0
      ? bundle.mouthOpen[Math.min(bundle.mouthOpen.length - 1, frame)] ?? 0
      : -1;
  const computeViseme = (mood: ToonMood = "idle", talks = false, seed = 1): ToonViseme => {
    if (!talks) return "X";
    if (mood === "sad") return "X";
    if (rawAmp < 0) {
      const cycle: ToonViseme[] = ["A", "C", "B", "D", "E", "C"];
      return localFrame > 5 && localFrame < beat.durationFrames - 8
        ? cycle[Math.floor((frame + seed * 3) / 4) % cycle.length]
        : "X";
    }
    if (rawAmp < 0.08) return "X";
    if (rawAmp < 0.22) return "A";
    if (rawAmp < 0.38) return "B";
    if (rawAmp < 0.56) return "C";
    if (rawAmp < 0.78) return "E";
    return "D";
  };

  // Virtual Camera Director
  const cam = beat.camera || { mode: "wide" };
  let camZoom = 1;
  let camX = width / 2;
  let camY = height / 2;
  let shakeX = 0;
  let shakeY = 0;
  let dutch = cam.dutchAngle || 0;

  if (cam.mode === "medium") {
    const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
    camZoom = interpolate(p, [0, 1], [1.0, cam.zoom || 1.1]);
    camX = cam.cx ?? width / 2;
    camY = cam.cy ?? height * 0.58;
  } else if (cam.mode === "punch_in") {
    const p = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
    camZoom = interpolate(p, [0, 1], [1.14, cam.zoom || 1.38]);
    camX = cam.cx ?? width / 2;
    camY = cam.cy ?? height * 0.6;
    if (cam.shake && localFrame > Math.floor(beat.durationFrames * 0.2)) {
      shakeX = Math.sin(localFrame * 2.9) * 10;
      shakeY = Math.cos(localFrame * 3.4) * 7;
    }
  }
  if (cam.dolly === "in") camZoom *= interpolate(localProg, [0, 1], [1.0, 1.07]);
  if (cam.dolly === "out") camZoom *= interpolate(localProg, [0, 1], [1.08, 1.0]);
  if (cam.dolly === "pan_left") camX += interpolate(localProg, [0, 1], [38, -38]);
  if (cam.dolly === "pan_right") camX += interpolate(localProg, [0, 1], [-38, 38]);

  // Beat Entry Transition
  const trans: ToonTransitionType = beat.transition || "cut";
  let transTx = 0;
  let transScale = 1;
  let flashAlpha = 0;
  let irisRadius: number | null = null;
  if (trans === "whip_left" && localFrame < 9) {
    transTx = interpolate(localFrame, [0, 8], [width * 0.85, 0], { extrapolateRight: "clamp" });
  } else if (trans === "whip_right" && localFrame < 9) {
    transTx = interpolate(localFrame, [0, 8], [-width * 0.85, 0], { extrapolateRight: "clamp" });
  } else if (trans === "pop_zoom" && localFrame < 10) {
    const p = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 180 } });
    transScale = interpolate(p, [0, 1], [0.88, 1]);
  } else if (trans === "flash" && localFrame < 7) {
    flashAlpha = interpolate(localFrame, [0, 6], [0.92, 0], { extrapolateRight: "clamp" });
  } else if (trans === "iris" && localFrame < 18) {
    irisRadius = interpolate(localFrame, [0, 17], [10, 130], { extrapolateRight: "clamp" });
  }

  // Crisp subtitle chunking
  const words = beat.narration.split(/\s+/).filter(Boolean);
  const perChunk = isLong ? 12 : 8;
  const nChunks = Math.max(1, Math.ceil(words.length / perChunk));
  const chunkIdx = Math.floor(Math.min(0.999, localFrame / Math.max(1, beat.durationFrames * 0.92)) * nChunks);
  const captionChunk = words.slice(chunkIdx * perChunk, (chunkIdx + 1) * perChunk).join(" ");

  const renderBackdrop = () => {
    if (beat.worldStage && hasWorldStage(beat.worldStage)) {
      return (
        <ToonWorldStage
          stageId={beat.worldStage}
          width={width}
          height={height}
          floorY={floorY}
          localFrame={localFrame}
          durationFrames={beat.durationFrames}
        />
      );
    }
    if (beat.stage === "quote_night") return <QuoteQuizNightStage width={width} height={height} />;
    if (beat.stage === "sunset_memorial") return <SunsetMemorialStage width={width} height={height} floorY={floorY} />;
    return <CartoonStageBackdrop preset={beat.stage} width={width} height={height} floorY={floorY} />;
  };

  const renderActorsStandard = (opts?: { forceXScale?: number; forceScale?: number; forceY?: number; hideActors?: boolean; actPhase?: number }) => {
    if (opts?.hideActors) return null;
    const phase = opts?.actPhase ?? localProg;
    return beat.actors.map((act, i) => {
      const enterP = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 100 } });
      const arc = beat.actorArcs?.[i];
      let ax = act.x;
      if (opts?.forceXScale) {
        ax = width * 0.5 + (act.x - width * 0.5) * opts.forceXScale;
      }
      if (arc?.driftX) {
        ax += interpolate(phase, [0, 1], [0, arc.driftX]);
      }
      let aScale = opts?.forceScale ?? act.scale ?? (isLong ? 1.25 : 1.56);
      let ay = opts?.forceY ?? act.y ?? floorY + 4;

      if (isOutroCtaBeat) {
        if (isLong) {
          ax = 190 + Math.max(0, Math.min(1, act.x / 1920)) * 660;
          aScale = Math.min(aScale, 1.32);
        } else {
          aScale = Math.min(aScale, 1.24);
          ay = Math.max(ay, 1465);
        }
      }

      if (act.enterFrom === "left") ax = interpolate(enterP, [0, 1], [-120, ax]);
      if (act.enterFrom === "right") ax = interpolate(enterP, [0, 1], [width + 120, ax]);
      const cfg = resolveToonCast(act.preset, {
        ...(act.label ? { label: act.label } : {}),
        ...(act.flagText ? { flagText: act.flagText } : {}),
      });
      const dynAction = resolveProgressiveAction(act.action, phase, i, arc);
      return (
        <ChubbyStickRig
          key={i}
          config={cfg}
          x={ax}
          y={ay}
          scale={aScale}
          facing={isOutroCtaBeat && isLong ? 1 : act.facing ?? 1}
          headView={act.headView}
          mood={act.mood ?? "idle"}
          action={dynAction}
          prop={act.prop ?? "none"}
          viseme={computeViseme(act.mood, act.talk, act.seed ?? i + 1)}
          showLabel={act.showLabel}
          hideShadow={act.hideShadow}
          seed={act.seed ?? i + 1}
        />
      );
    });
  };

  const renderSceneByShot = () => {
    // === V5 Zero-Repeat Unique Scene Compositions (override repetitive templates when sceneVariant is set!) ===
    if (
      beat.sceneVariant &&
      (beat.sceneVariant.startsWith("chap_") ||
        beat.sceneVariant.startsWith("arch_") ||
        beat.sceneVariant.startsWith("edu_") ||
        (beat.sceneVariant.startsWith("cin_") &&
          new Set([
            "cin_low_angle_heroic",
            "cin_high_angle_isolated",
            "cin_silhouette_ridge",
            "cin_closeup_dramatic_face",
            "cin_foreground_prop_macro",
            "cin_boat_prow_glide",
            "cin_solitary_departure_walk",
            "cin_torchlight_whisper",
          ]).has(beat.sceneVariant)))
    ) {
      return (
        <ToonUniqueComposition
          beat={beat}
          channelId={bundle.channel}
          theme={theme}
          worldStageId={beat.worldStage || "hist_thang_long_throne_hall"}
          variant={beat.sceneVariant}
          localFrame={localFrame}
          durationFrames={beat.durationFrames}
          width={width}
          height={height}
          floorY={floorY}
          computeViseme={computeViseme}
          renderActors={renderActorsStandard}
        />
      );
    }

    // === V3 OverSimplified Chapter Card & Custom Episode Scenes ===
    if (shot === "chapter_card" && beat.chapterCard) {
      return <ChapterCardShot {...beat.chapterCard} localFrame={localFrame} width={width} height={height} />;
    }
    if (shot === "custom_scene") {
      if (beat.customScene === "vl_l01_lo_gach_cu") return <VlL01LoGachCu localFrame={localFrame} width={width} height={height} />;
      if (beat.customScene === "vl_l01_lo_gach_ket_suong") return <VlL01LoGachKetSuong localFrame={localFrame} width={width} height={height} />;
      if (beat.customScene === "vl_l01_nha_ba_kien") return <VlL01NhaBaKien localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} showTitle={false} />;
      if (beat.customScene === "vl_l01_so_do_vu_dai") return <VlL01SoDoVuDai localFrame={localFrame} width={width} height={height} />;
    }

    // === V6 Embedded Pro Geo & Sport Shots ===
    if (shot === "geo_real_map" && beat.geoRealMap) {
      return (
        <ToonGeoRealMapShot
          theme={theme}
          spec={beat.geoRealMap}
          localFrame={localFrame}
          width={width}
          height={height}
          computeViseme={computeViseme}
        />
      );
    }
    if (shot === "sport_tactical_pitch" && beat.sportPitch) {
      return (
        <ToonSportPitchShot
          theme={theme}
          spec={beat.sportPitch}
          localFrame={localFrame}
          width={width}
          height={height}
          computeViseme={computeViseme}
        />
      );
    }
    if (shot === "sport_hero_stage" && beat.sportHero) {
      return (
        <ToonSportHeroStage
          spec={beat.sportHero}
          localFrame={localFrame}
          width={width}
          height={height}
          computeViseme={computeViseme}
          fallbackActors={beat.actors}
        />
      );
    }
    if (shot === "football_action" && beat.footballAction) {
      return (
        <ToonFootballAction
          spec={beat.footballAction}
          worldStageId={beat.worldStage || "sport_stadium_night"}
          localFrame={localFrame}
          durationFrames={beat.durationFrames}
          width={width}
          height={height}
          floorY={floorY}
          computeViseme={computeViseme}
        />
      );
    }

    // === V3 Edutainment Shots ===
    if (shot === "chalkboard_sketch" && beat.chalkboard) {
      return <ChalkboardSketchShot theme={theme} {...beat.chalkboard} localFrame={localFrame} durationFrames={beat.durationFrames} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "timeline_scroll" && beat.timeline) {
      return <TimelineScrollShot theme={theme} {...beat.timeline} localFrame={localFrame} durationFrames={beat.durationFrames} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "relation_graph" && beat.relationGraph) {
      return <RelationGraphShot theme={theme} {...beat.relationGraph} localFrame={localFrame} width={width} height={height} />;
    }
    if (shot === "animated_chart_host" && beat.chartHost) {
      return <AnimatedChartHostShot theme={theme} {...beat.chartHost} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }

    // === V3 Storytelling / Cinematic / Metaphor Shots ===
    if (shot === "side_scroll_chase" && beat.chase) {
      return <SideScrollChaseShot theme={theme} {...beat.chase} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "court_tribunal" && beat.tribunal) {
      return <CourtTribunalShot theme={theme} {...beat.tribunal} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "archive_desk" && beat.archiveDesk) {
      return <ArchiveDeskShot theme={theme} {...beat.archiveDesk} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "thought_bubble" && beat.thought) {
      return <ThoughtBubbleShot theme={theme} {...beat.thought} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "metaphor_scale" && beat.scaleMetaphor) {
      return <MetaphorScaleShot theme={theme} {...beat.scaleMetaphor} localFrame={localFrame} width={width} height={height} />;
    }
    if (shot === "retro_tv_news" && beat.tvNews) {
      return <RetroTvNewsShot theme={theme} {...beat.tvNews} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }

    // === V2 Shots ===
    if (shot === "split_vs" && beat.splitVs) {
      return <DiagonalSplitVs spec={beat.splitVs} localFrame={localFrame} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "comic_triptych" && beat.panels && beat.panels.length > 0) {
      return <ComicTriptychStage panels={beat.panels} localFrame={localFrame} durationFrames={beat.durationFrames} width={width} height={height} computeViseme={computeViseme} />;
    }
    if (shot === "closeup_bust" && beat.actors[0]) {
      const hero = beat.actors[0];
      const cfg = resolveToonCast(hero.preset, {
        ...(hero.label ? { label: hero.label } : {}),
        ...(hero.flagText ? { flagText: hero.flagText } : {}),
      });
      const pop = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 135 } });
      const cuScale = (hero.scale ?? (isLong ? 2.45 : 2.85)) * interpolate(pop, [0, 1], [0.86, 1.0]);
      const cuY = isLong ? height * 0.46 + 182 * cuScale : height * 0.50 + 182 * cuScale;
      const bg = beat.burstColors?.bg || (hero.mood === "angry" ? "#B91C1C" : hero.mood === "shocked" || hero.mood === "sweat_panic" ? "#0369A1" : "#D97706");
      const ray = beat.burstColors?.ray || (hero.mood === "angry" ? "#F87171" : hero.mood === "shocked" || hero.mood === "sweat_panic" ? "#BAE6FD" : "#FDE047");

      return (
        <AbsoluteFill>
          <CloseupBurstStage width={width} height={height} bgColor={bg} rayColor={ray} cy={isLong ? height * 0.44 : height * 0.49} />
          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <ChubbyStickRig
              config={cfg}
              x={width / 2}
              y={cuY}
              scale={cuScale}
              facing={hero.facing ?? 1}
              headView={hero.headView}
              mood={hero.mood ?? "shocked"}
              action={hero.action ?? "talk"}
              prop={hero.prop ?? "none"}
              viseme={computeViseme(hero.mood, hero.talk ?? true, hero.seed ?? 1)}
              hideShadow
              seed={hero.seed ?? 1}
            />
            {beat.fx?.reactions?.map((r, i) => (
              <ReactionPop key={i} x={r.x} y={r.y} text={r.text} color={r.color ?? "#FEF08A"} scale={(r.scale ?? 1.25) + Math.sin(localFrame * 0.55 + i) * 0.08} />
            ))}
          </svg>
        </AbsoluteFill>
      );
    }
    if ((shot === "ots_left" || shot === "ots_right") && beat.actors.length >= 2) {
      const fg = beat.actors[0];
      const bgHero = beat.actors[1];
      const fgCfg = resolveToonCast(fg.preset, fg.label ? { label: fg.label } : undefined);
      const bgCfg = resolveToonCast(bgHero.preset, {
        ...(bgHero.label ? { label: bgHero.label } : {}),
        ...(bgHero.flagText ? { flagText: bgHero.flagText } : {}),
      });
      const isLeft = shot === "ots_left";
      return (
        <AbsoluteFill>
          {renderBackdrop()}
          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {beat.fx?.impactBurst && (
              <ComicImpactBurst x={beat.fx.impactBurst.x} y={beat.fx.impactBurst.y} radius={beat.fx.impactBurst.radius ?? 280} color={beat.fx.impactBurst.color ?? "#FDE047"} opacity={0.42} />
            )}
            <ChubbyStickRig
              config={bgCfg}
              x={isLeft ? width * 0.63 : width * 0.37}
              y={isLong ? 790 : 1495}
              scale={bgHero.scale ?? (isLong ? 1.62 : 1.95)}
              facing={isLeft ? -1 : 1}
              mood={bgHero.mood ?? "angry"}
              action={bgHero.action ?? "talk"}
              prop={bgHero.prop ?? "none"}
              viseme={computeViseme(bgHero.mood, bgHero.talk ?? true, bgHero.seed ?? 2)}
              showLabel={bgHero.showLabel ?? true}
              seed={bgHero.seed ?? 2}
            />
            {beat.fx?.reactions?.map((r, i) => (
              <ReactionPop key={i} x={r.x} y={r.y} text={r.text} color={r.color ?? "#DC2626"} scale={(r.scale ?? 1.1) + Math.sin(localFrame * 0.55 + i) * 0.06} />
            ))}
          </svg>
          <div style={{ position: "absolute", inset: 0, filter: "brightness(0.32) blur(2px)", pointerEvents: "none" }}>
            <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <ChubbyStickRig
                config={fgCfg}
                x={isLeft ? (isLong ? 220 : 120) : (isLong ? width - 220 : width - 120)}
                y={isLong ? height * 1.15 : 1850}
                scale={isLong ? 2.8 : 3.15}
                facing={isLeft ? 1 : -1}
                mood={fg.mood ?? "idle"}
                action="idle"
                viseme="X"
                hideShadow
                seed={fg.seed ?? 1}
              />
            </svg>
          </div>
        </AbsoluteFill>
      );
    }
    if (beat.map) {
      return (
        <AbsoluteFill>
          {renderBackdrop()}
          <div style={{ position: "absolute", top: isLong ? 108 : 458, left: isLong ? 54 : "50%", transform: isLong ? undefined : "translateX(-50%)" }}>
            <ToonAtlas {...beat.map} width={isLong ? 1280 : 968} height={isLong ? 650 : shot === "map_pip" && beat.pipHost ? 860 : 760} progress={localProg * 1.35} />
          </div>
          {shot === "map_pip" && beat.pipHost ? (
            <CornerPresenterBadge
              preset={beat.pipHost.preset}
              label={beat.pipHost.label}
              mood={beat.pipHost.mood}
              action={beat.pipHost.action}
              prop={beat.pipHost.prop}
              viseme={computeViseme(beat.pipHost.mood, beat.pipHost.talk ?? true, beat.pipHost.seed ?? 9)}
              accent={theme.accent}
              side={beat.pipHost.side ?? "left"}
              isLong={isLong}
              seed={beat.pipHost.seed ?? 9}
            />
          ) : (
            <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {beat.fx?.dust && <DustPuffs x={beat.fx.dust.x} y={beat.fx.dust.y} count={beat.fx.dust.count ?? 4} />}
              {renderActorsStandard()}
            </svg>
          )}
        </AbsoluteFill>
      );
    }
    if (shot === "crowd_march") {
      const crowdInfo = beat.crowdPreset || { preset: "yuan_soldier", count: 6, action: "walk", mood: "angry", prop: "spear", facing: -1 };
      const crowdCfg = resolveToonCast(crowdInfo.preset);
      const count = crowdInfo.count ?? 6;
      const crowdFacing: 1 | -1 = crowdInfo.facing ?? -1;
      const drift =
        crowdFacing === 1
          ? interpolate(localProg, [0, 1], [-65, 65])
          : interpolate(localProg, [0, 1], [65, -65]);
      return (
        <AbsoluteFill>
          {renderBackdrop()}
          <div style={{ position: "absolute", inset: 0, opacity: 0.72, filter: "brightness(0.76)" }}>
            <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {Array.from({ length: count }).map((_, ci) => (
                <ChubbyStickRig key={ci} config={crowdCfg} x={(ci / Math.max(1, count - 1)) * (width + 160) - 80 + drift * 0.5} y={floorY - 110} scale={isLong ? 0.78 : 0.92} facing={crowdFacing} headView="side" mood={crowdInfo.mood ?? "angry"} action={crowdInfo.action ?? "walk"} prop={crowdInfo.prop ?? "spear"} viseme="X" hideShadow seed={ci + 20} />
              ))}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: 0.9 }}>
            <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {Array.from({ length: Math.max(3, count - 2) }).map((_, ci) => (
                <ChubbyStickRig key={ci} config={crowdCfg} x={(ci / Math.max(1, count - 3)) * width + drift * 0.85} y={floorY - 40} scale={isLong ? 1.0 : 1.18} facing={crowdFacing} headView="side" mood={crowdInfo.mood ?? "angry"} action={crowdInfo.action ?? "walk"} prop={crowdInfo.prop ?? "spear"} viseme="X" seed={ci + 40} />
              ))}
            </svg>
          </div>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {beat.fx?.dust && <DustPuffs x={beat.fx.dust.x} y={beat.fx.dust.y} count={beat.fx.dust.count ?? 5} />}
            {renderActorsStandard()}
            {beat.fx?.reactions?.map((r, i) => (
              <ReactionPop key={i} x={r.x} y={r.y} text={r.text} color={r.color ?? "#EF4444"} scale={(r.scale ?? 1.08) + Math.sin(localFrame * 0.6 + i) * 0.06} />
            ))}
          </svg>
        </AbsoluteFill>
      );
    }

    // Default wide_stage, spotlight_stage, flashback_sepia, peephole_pov
    return (
      <AbsoluteFill>
        {renderBackdrop()}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {beat.fx?.impactBurst && (
            <ComicImpactBurst x={beat.fx.impactBurst.x} y={beat.fx.impactBurst.y} radius={beat.fx.impactBurst.radius ?? 300} color={beat.fx.impactBurst.color ?? "#FDE047"} opacity={0.5} />
          )}
          {beat.fx?.dust && <DustPuffs x={beat.fx.dust.x} y={beat.fx.dust.y} count={beat.fx.dust.count ?? 4} />}
          {renderActorsStandard()}
          {beat.fx?.reactions?.map((r, i) => (
            <ReactionPop key={i} x={r.x} y={r.y} text={r.text} color={r.color ?? "#EF4444"} scale={(r.scale ?? 1.08) + Math.sin(localFrame * 0.6 + i) * 0.06} />
          ))}
        </svg>
        {shot === "spotlight_stage" && <SpotlightOverlay width={width} height={height} targetX={beat.actors[0]?.x ?? width / 2} />}
        {shot === "flashback_sepia" && <FlashbackOverlay yearTag={beat.flashbackYear || "HỒI ỨC"} width={width} height={height} />}
        {shot === "peephole_pov" && <PeepholePovOverlay label={beat.peepholeLabel} width={width} height={height} />}
      </AbsoluteFill>
    );
  };

  const skipCardShots = new Set<ToonShotType>([
    "chapter_card",
    "split_vs",
    "comic_triptych",
    "chalkboard_sketch",
    "timeline_scroll",
    "relation_graph",
    "animated_chart_host",
    "archive_desk",
    "court_tribunal",
    "side_scroll_chase",
    "thought_bubble",
    "metaphor_scale",
    "retro_tv_news",
    "custom_scene",
    "geo_real_map",
    "sport_tactical_pitch",
    "sport_hero_stage",
    "football_action",
  ]);

  const renderCard = () => {
    const c = beat.card;
    if (!c || beat.map || skipCardShots.has(shot) || bundle.legendMode) return null;
    if (beat.sceneVariant && (beat.sceneVariant.startsWith("chap_") || beat.sceneVariant.startsWith("arch_") || beat.sceneVariant.startsWith("edu_"))) {
      return null;
    }
    const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 120 } });

    if (c.type === "quote_quiz") {
      return (
        <div style={{ position: "absolute", top: isLong ? 120 : 458, left: isLong ? 220 : 62, right: isLong ? 220 : 62, transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`, backgroundColor: "#FFFDF7", border: `7px solid ${INK}`, borderRadius: 34, padding: isLong ? "28px 44px" : "34px 38px", boxShadow: "0 14px 0 rgba(0,0,0,0.42)", textAlign: "center" }}>
          <div style={{ fontSize: 21, fontWeight: 900, color: "#B91C1C", letterSpacing: 2, marginBottom: 12 }}>{c.kicker || "ĐỐ BẠN TRONG 3 GIÂY"}</div>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 50 : 58, fontWeight: 900, color: INK, lineHeight: 1.24 }}>{c.title}</div>
          {c.badge && <div style={{ display: "inline-block", marginTop: 20, backgroundColor: "#B91C1C", color: "#FEF08A", padding: "10px 28px", borderRadius: 99, fontSize: 25, fontWeight: 900, border: `4px solid ${INK}` }}>{c.badge}</div>}
        </div>
      );
    }
    if (c.type === "chronicle") {
      return (
        <div style={{ position: "absolute", top: isLong ? 110 : 458, left: "50%", transform: "translateX(-50%)", width: isLong ? 1120 : 920, backgroundColor: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 28, padding: "22px 32px", boxShadow: "0 12px 0 rgba(26,20,17,0.28)" }}>
          {c.kicker && <div style={{ fontSize: 19, fontWeight: 900, color: "#991B1B", letterSpacing: 1.4 }}>{c.kicker}</div>}
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 30 : 33, fontWeight: 900, color: INK, marginTop: 6, lineHeight: 1.32 }}>
            {c.body} {c.highlight && <span style={{ backgroundColor: "#FDE047", padding: "0 8px", borderRadius: 6 }}>{c.highlight}</span>}
          </div>
        </div>
      );
    }
    if (c.type === "stat_vs" && c.leftStat && c.rightStat) {
      return (
        <div style={{ position: "absolute", top: isLong ? 112 : 458, left: isLong ? 260 : 60, right: isLong ? 260 : 60, backgroundColor: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 30, padding: "22px 30px", boxShadow: "0 12px 0 rgba(26,20,17,0.25)" }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#991B1B", textAlign: "center", letterSpacing: 1.4 }}>{c.kicker}</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, gap: 18 }}>
            <div style={{ flex: 1, backgroundColor: "#FEF3C7", border: `4px solid ${INK}`, borderRadius: 20, padding: "12px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 900, color: "#B91C1C" }}>{c.leftStat.value}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: INK }}>{c.leftStat.label}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 900, color: INK }}>VS</div>
            <div style={{ flex: 1, backgroundColor: "#FEE2E2", border: `4px solid ${INK}`, borderRadius: 20, padding: "12px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 900, color: "#7F1D1D" }}>{c.rightStat.value}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: INK }}>{c.rightStat.label}</div>
            </div>
          </div>
        </div>
      );
    }
    if (c.type === "memorial") {
      return (
        <div style={{ position: "absolute", top: isLong ? 120 : 458, left: isLong ? 280 : 72, right: isLong ? 280 : 72, opacity: pop, transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`, backgroundColor: "rgba(28, 17, 13, 0.88)", border: "5px solid #FBBF24", borderRadius: 32, padding: "32px 38px", textAlign: "center", color: "#FEF3C7" }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#FBBF24", letterSpacing: 2 }}>{c.kicker}</div>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 44 : 48, fontWeight: 900, marginTop: 12, lineHeight: 1.28, color: "#FDE047" }}>{c.title}</div>
          {c.body && <div style={{ fontSize: 24, fontWeight: 600, color: "#E7D8B9", marginTop: 14, lineHeight: 1.38 }}>{c.body}</div>}
        </div>
      );
    }
    return <SpeechBubble x={width / 2} y={isLong ? 118 : 458} speaker={c.kicker} text={c.body || c.title || ""} maxWidth={isLong ? 1180 : 920} />;
  };

  const isChapterCard = shot === "chapter_card";
  const darkFooter =
    isChapterCard ||
    beat.stage === "quote_night" ||
    beat.stage === "sunset_memorial" ||
    new Set<ToonShotType>([
      "spotlight_stage",
      "comic_triptych",
      "split_vs",
      "closeup_bust",
      "archive_desk",
      "court_tribunal",
      "peephole_pov",
      "retro_tv_news",
      "flashback_sepia",
      "side_scroll_chase",
      "geo_real_map",
      "sport_tactical_pitch",
      "sport_hero_stage",
      "football_action",
    ]).has(shot) ||
    beat.customScene === "vl_l01_lo_gach_cu" ||
    beat.customScene === "vl_l01_lo_gach_ket_suong" ||
    beat.customScene === "vl_l01_nha_ba_kien";

  return (
    <AbsoluteFill style={{ fontFamily: "Be Vietnam Pro, sans-serif", overflow: "hidden", backgroundColor: INK }}>
      {bundle.audioSrc && <Audio src={staticFile(bundle.audioSrc)} />}

      <div style={{ position: "absolute", width, height, clipPath: irisRadius !== null ? `circle(${irisRadius}% at 50% 50%)` : undefined, transformOrigin: "center center", transform: `translate(${transTx}px, 0) scale(${transScale})` }}>
        <div style={{ position: "absolute", width, height, transformOrigin: "0 0", transform: `translate(${width / 2 - camX * camZoom + shakeX}px, ${height / 2 - camY * camZoom + shakeY}px) scale(${camZoom}) rotate(${dutch}deg)` }}>
          {renderSceneByShot()}
        </div>
      </div>

      {beat.fx?.speedLines && <ComicSpeedLines opacity={0.24} color={beat.fx.speedColor ?? "#7C2D12"} />}
      {shot === "wide_stage" && <HalftoneOverlay opacity={0.025} spacing={28} id="stage-ht" />}
      {flashAlpha > 0 && <AbsoluteFill style={{ backgroundColor: "#FFFDF7", opacity: flashAlpha, pointerEvents: "none" }} />}

      {!isOutroCtaBeat && renderCard()}

      {isOutroCtaBeat && (
        <UnifiedBoOutroCard
          channelName={theme.name}
          handle={theme.handle}
          lang="vi"
          variant="zine"
          isLong={isLong}
          kicker={beat.card?.kicker}
          promptTitle={beat.card?.title}
          promptBody={beat.card?.body}
          longTargetTitle={beat.longLinkText}
          accentColor={theme.accent}
          localStartFrame={beat.startFrame}
        />
      )}

      {/* 9:16 EDITORIAL 20% / 60% / 20% FRAME (subtle branded bands outside the 60% core action box!) */}
      {!isLong && !isChapterCard && (
        <>
          {/* Top 20% band (0..384px): soft series/topic title & hairline frame */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 384,
              background: "linear-gradient(to bottom, rgba(18, 12, 9, 0.90), rgba(18, 12, 9, 0.78))",
              borderBottom: `3px solid ${theme.accent}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              padding: "0 56px 26px",
              textAlign: "center",
              pointerEvents: "none",
              zIndex: 13,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2.2, color: theme.accent, textTransform: "uppercase", marginBottom: 8 }}>
              {theme.name} · {theme.handle}
            </div>
            {(bundle.shortTopic || bundle.title) && (
              <div
                style={{
                  fontFamily: theme.headingFont,
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#FEF3C7",
                  lineHeight: 1.2,
                  textShadow: "0 3px 10px rgba(0,0,0,0.45)",
                  maxWidth: 920,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {bundle.shortTopic || bundle.title}
              </div>
            )}
          </div>

          {/* Bottom 20% band (1536..1920px): decorative credit & subtle series note */}
          <div
            style={{
              position: "absolute",
              top: 1536,
              left: 0,
              right: 0,
              bottom: 0,
              background: "linear-gradient(to top, rgba(18, 12, 9, 0.92), rgba(18, 12, 9, 0.78))",
              borderTop: `3px solid ${theme.accent}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              padding: "24px 56px 0",
              textAlign: "center",
              pointerEvents: "none",
              zIndex: 13,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: "#FDE68A", opacity: 0.9, letterSpacing: 0.4 }}>
              {bundle.sourceCredit || theme.creditDefault}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#E7D8B9", opacity: 0.62, marginTop: 8, letterSpacing: 1.1 }}>
              Xem trọn bộ câu chuyện trên kênh · {theme.handle}
            </div>
          </div>
        </>
      )}

      {/* Channel Header Pill (16:9 standard) OR Minimalist Documentary Stamp (legendMode!) */}
      {!isChapterCard && isLong && !bundle.legendMode && (
        <div style={{ position: "absolute", top: 30, left: "50%", transform: "translateX(-50%)", backgroundColor: theme.badgeBg, color: "#FEF3C7", padding: "9px 28px", borderRadius: 99, border: `4px solid ${theme.accent}`, fontSize: 22, fontWeight: 900, letterSpacing: 1.5, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(26,20,17,0.22)", zIndex: 14 }}>
          {theme.name} · {theme.handle}
        </div>
      )}
      {!isChapterCard && isLong && bundle.legendMode && (
        <>
          {beat.locationStamp && (
            <div style={{ position: "absolute", top: 28, left: 36, backgroundColor: "rgba(15,23,42,0.78)", color: "#F8FAFC", padding: "8px 20px", borderRadius: 12, borderLeft: `5px solid ${theme.accent}`, fontSize: 20, fontWeight: 800, letterSpacing: 0.6, whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(0,0,0,0.35)", zIndex: 14 }}>
              {beat.locationStamp}
            </div>
          )}
          <div style={{ position: "absolute", top: 30, right: 36, color: "#F8FAFC", opacity: 0.68, fontSize: 18, fontWeight: 800, letterSpacing: 1.1, textShadow: "0 2px 8px rgba(0,0,0,0.8)", zIndex: 14 }}>
            {theme.handle}
          </div>
        </>
      )}
      {!isChapterCard && !isLong && bundle.legendMode && beat.locationStamp && (
        <div style={{ position: "absolute", top: 406, left: 36, backgroundColor: "rgba(15,23,42,0.82)", color: "#F8FAFC", padding: "6px 16px", borderRadius: 10, borderLeft: `4px solid ${theme.accent}`, fontSize: 17, fontWeight: 800, letterSpacing: 0.5, zIndex: 14 }}>
          {beat.locationStamp}
        </div>
      )}

      {/* Bottom Subtitle — strictly inside 60% middle safe-zone on 9:16 (bottom >= 416px!) */}
      {!isChapterCard && activeSubtitleStyle === "floating" && (
        <div
          style={{
            position: "absolute",
            bottom: isLong ? 42 : 422,
            left: isLong ? 140 : 48,
            right: isLong ? 140 : 48,
            textAlign: "center",
            pointerEvents: "none",
            zIndex: 14,
          }}
        >
          <div
            style={{
              fontSize: isLong ? 33 : 38,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.28,
              letterSpacing: 0.2,
              WebkitTextStroke: isLong ? "8px #1A1411" : "9px #1A1411",
              paintOrder: "stroke fill",
              textShadow: [
                "-3px -3px 0 #1A1411",
                "3px -3px 0 #1A1411",
                "-3px 3px 0 #1A1411",
                "3px 3px 0 #1A1411",
                "0px -4px 0 #1A1411",
                "0px 4px 0 #1A1411",
                "-4px 0px 0 #1A1411",
                "4px 0px 0 #1A1411",
                "0px 6px 14px rgba(15, 10, 8, 0.72)",
              ].join(", "),
            }}
          >
            {captionChunk}
          </div>
        </div>
      )}

      {!isChapterCard && activeSubtitleStyle === "bar" && (
        <div style={{ position: "absolute", bottom: isLong ? 42 : 422, left: isLong ? 200 : 56, right: isLong ? 200 : 56, backgroundColor: "rgba(26, 20, 17, 0.92)", border: `4.5px solid ${theme.accent}`, borderRadius: 26, padding: "14px 26px", textAlign: "center", boxShadow: "0 12px 0 rgba(0,0,0,0.28)", zIndex: 14 }}>
          <div style={{ fontSize: isLong ? 28 : 34, fontWeight: 900, color: "#FFFDF7", lineHeight: 1.32 }}>{captionChunk}</div>
        </div>
      )}

      {!isChapterCard && isLong && (
        <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", fontSize: 16, fontWeight: 800, color: darkFooter ? "#FDE68A" : INK, opacity: 0.82, whiteSpace: "nowrap", textShadow: darkFooter ? "0 2px 6px rgba(0,0,0,0.75)" : "0 1px 0 rgba(255,255,255,0.65)", zIndex: 14 }}>
          {bundle.sourceCredit || theme.creditDefault}
        </div>
      )}

      {/* V4 SIGNATURE RUNNING GAG: Peeking Period-Costumed Cow Cameo! (Hidden on right side during 16:9 Outro Card) */}
      {beat.cameoPeek && !isChapterCard && !(isOutroCtaBeat && isLong && beat.cameoPeek.side === "right") && (() => {
        const cp = beat.cameoPeek;
        const useEra: ToonEraId =
          cp.era ||
          beat.era ||
          bundle.era ||
          (bundle.channel === "vn-history"
            ? "tran_dynasty"
            : bundle.channel === "vn-lit"
            ? "vu_dai_1940"
            : bundle.channel === "vn-sport"
            ? "modern_sport"
            : "modern_geo");
        const cowCfg = resolveCowForEra(useEra, cp.label);
        const startF = cp.delayFrames ?? 18;
        const pop = spring({ frame: Math.max(0, localFrame - startF), fps, config: { damping: 11, stiffness: 145 } });
        const shown = localFrame >= startF;
        if (!shown) return null;

        const isLeft = cp.side === "left";
        const isBottom = cp.side === "bottom";
        const tx = isBottom
          ? 0
          : interpolate(pop, [0, 1], [isLeft ? -260 : 260, 0]);
        const ty = isBottom ? interpolate(pop, [0, 1], [240, 0]) : 0;

        return (
          <div
            style={{
              position: "absolute",
              bottom: isBottom ? (isLong ? 156 : 480) : isLong ? 152 : 510,
              left: isLeft ? -18 : isBottom ? "50%" : undefined,
              right: cp.side === "right" ? -18 : undefined,
              transform: isBottom
                ? `translate(-50%, ${ty}px)`
                : `translateX(${tx}px) rotate(${isLeft ? 10 : -10}deg)`,
              pointerEvents: "none",
              zIndex: 25,
            }}
          >
            <svg width={240} height={260} viewBox="0 0 240 260" style={{ overflow: "visible" }}>
              <ChubbyStickRig
                config={cowCfg}
                x={isLeft ? 110 : cp.side === "right" ? 130 : 120}
                y={248}
                scale={0.92}
                facing={isLeft ? 1 : -1}
                mood={cp.mood ?? "smug"}
                action="idle"
                prop={cp.prop ?? "none"}
                viseme={computeViseme(cp.mood ?? "smug", Boolean(cp.bubbleText), 19)}
                hideShadow
                showLabel={false}
                seed={19}
              />
            </svg>
            {cp.bubbleText && (
              <div
                style={{
                  position: "absolute",
                  bottom: 222,
                  left: isLeft ? 95 : isBottom ? -40 : undefined,
                  right: cp.side === "right" ? 95 : undefined,
                  backgroundColor: "#FEF08A",
                  color: INK,
                  border: `4.5px solid ${INK}`,
                  borderRadius: 20,
                  padding: "8px 18px",
                  fontSize: isLong ? 21 : 22,
                  fontWeight: 900,
                  whiteSpace: "nowrap",
                  boxShadow: "0 8px 0 rgba(26,20,17,0.32)",
                }}
              >
                {cp.bubbleText}
              </div>
            )}
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
