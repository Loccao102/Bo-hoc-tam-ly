export type ThemeId = "mind-lab" | "future-tech" | "cosmos-history" | "warm-paper";
export type ArtStyleId =
  | "paper_zine"
  | "noir_dossier"
  | "blueprint_lab"
  | "vintage_newspaper"
  | "bold_poster"
  | "warm_cinema";
export type HudStyleId = "standard" | "minimal" | "cinema" | "none" | "default";
export type BeatLayoutId =
  | "boxed_card"
  | "full_bleed_photo"
  | "kinetic_type"
  | "split_screen"
  | "hero_host"
  | "floating";
export type BullPlacementId = "auto" | "none" | "pip" | "left" | "right" | "center" | "hero";
export type BeatBgTone = "default" | "paper" | "dark" | "crimson" | "teal" | "mustard" | "navy" | "forest";
export type OutfitId = "mind" | "tech" | "explorer";
export type ShotMode =
  | "standard"
  | "closeup"
  | "cutaway"
  | "chapter_cover"
  | "evidence_fullscreen"
  | "split_stage"
  | "host_editorial"
  | "focus_quote";
export type StampTone = "red" | "teal" | "gold";

export type BullMood =
  | "neutral"
  | "curious"
  | "excited"
  | "shocked"
  | "thinking"
  | "skeptical"
  | "sad"
  | "confident"
  | "exhausted"
  | "worried"
  | "angry";

export type BullPose =
  | "talk"
  | "point_up"
  | "point_side"
  | "shrug"
  | "think_chin"
  | "present"
  | "hold_prop"
  | "exhausted";

export type BullProp =
  | "none"
  | "mic"
  | "coffee"
  | "brain"
  | "stopwatch"
  | "clipboard"
  | "lightbulb"
  | "magnifying_glass"
  | "rocket";

export type LookAt = "audience" | "up" | "down" | "left" | "right";
export type TransType = "fade" | "whip" | "zoom" | "wipe" | "iris" | "bloom";
export type CameraType = "static" | "push_in" | "pan_slow" | "focus_close" | "shake";
export type SceneType =
  | "HostStage"
  | "StoryWorld"
  | "TimelineJourney"
  | "QuoteCard"
  | "DataStory"
  | "ConceptDiagram"
  | "SplitCompare"
  | "TwistMoment"
  | "KineticStatHero"
  | "ComicStrip"
  | "EvidenceBoard"
  | "ScaleBalance"
  | "CycleLoop"
  | "ChapterCoverV3"
  | "ExperimentStageV3"
  | "MetricChartV3"
  | "PaperHighlightV3"
  | "ArchivalEvidenceV3"
  | "SplitCompareV3"
  | "SummaryBoardV3"
  | "EditorialCardV3";

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface CaptionChunk {
  words: WordTiming[];
  start: number;
  end: number;
}

export interface EpisodeMeta {
  title: string;
  hudTitle?: string;
  coverTitle?: string;
  coverHighlight?: string;
  coverKicker?: string;
  coverLine?: string;
  coverSub?: string;
  coverPhoto?: string;
  coverPhotoCaption?: string;
  coverMood?: BullMood;
  coverStamp?: string;
  subtitle: string;
  brand: string;
  series: string;
  episodeLabel: string;
  nextTeaser?: string;
}

export interface BeatSpec {
  id: string;
  chapterId?: string;
  scene: SceneType;
  layout?: BeatLayoutId;
  bull?: BullPlacementId;
  bg?: BeatBgTone;
  hud?: HudStyleId;
  shot?: ShotMode;
  register?: "casual" | "research" | string;
  stamp?: string | null;
  stampTone?: StampTone;
  pauseAfter?: number;
  joinNext?: boolean;
  say: string;
  sayTts?: string;
  headline: string;
  kicker?: string;
  mood: BullMood;
  pose: BullPose;
  prop: BullProp;
  lookAt?: LookAt;
  camera?: CameraType;
  trans?: TransType;
  twistSilence?: boolean;
  minDur?: number;
  bloom?: boolean;
  slow?: boolean;
  hit?: boolean;
  sfx?: string[];
  sceneProps?: Record<string, any>;
}

export interface AlignedBeat extends BeatSpec {
  startSec: number;
  endSec: number;
  startFrame: number;
  durationFrames: number;
  voiceStartSec: number;
  voiceEndSec: number;
  chunks: CaptionChunk[];
  chunksLong?: CaptionChunk[];
}

export interface ChapterSpec {
  id: string;
  title: string;
  chapterNumber: number;
  startFrame: number;
  endFrame: number;
  startSec?: number;
}

export interface ActiveEpisodeBundle {
  schemaVersion?: string;
  id?: string;
  slug: string;
  channel?: string;
  lang?: string;
  format?: string;
  fps: number;
  totalFrames: number;
  totalSec: number;
  audioFile: string;
  audioNoMusicFile: string;
  audioStyle?: string;
  meta: EpisodeMeta;
  theme: ThemeId;
  artStyle?: ArtStyleId;
  hudStyle?: HudStyleId;
  outfit: OutfitId;
  mouthOpen: number[];
  chapters?: ChapterSpec[];
  beats: AlignedBeat[];
  shortClips?: any[];
}
