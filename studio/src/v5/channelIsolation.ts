import { ShowrunnerChannelId, VisualModuleType } from "../v4/channelThemes";

export type EngineGroupId =
  | "ENGINE_A_PAPER_ZINE"
  | "ENGINE_B_DARK_TECH"
  | "ENGINE_C_GEO_CARTOGRAPHY"
  | "ENGINE_D_HISTORY_WAR_ROOM"
  | "ENGINE_E_BIZ_SPORT_TEARDOWN"
  | "ENGINE_F_LITERARY_EDITORIAL";

export interface ChannelIsolationRule {
  channelId: ShowrunnerChannelId | "bhtl" | "mindbull" | "loccao";
  brandName: string;
  lang: "vi" | "en";
  engineGroup: EngineGroupId;
  sourceRoot: string;
  compositionId: string;
  ttsEngine: "VieNeu-TTS" | "VieNeu-TTS 1.05x" | "Kokoro-82M";
  voiceProfile: string;
  usesMascot: boolean;
  allowedModules: VisualModuleType[];
  forbiddenModules: VisualModuleType[];
  primaryLibraries: string[];
}

/**
 * Strict Per-Channel Isolation Matrix.
 * Prevents visual, font, voice, and library collisions across all 10 channels.
 */
export const CHANNEL_ISOLATION_MATRIX: Record<string, ChannelIsolationRule> = {
  bhtl: {
    channelId: "bhtl",
    brandName: "Bò Học Tâm Lý",
    lang: "vi",
    engineGroup: "ENGINE_A_PAPER_ZINE",
    sourceRoot: "studio/src/scenes/ + studio/src/v3/",
    compositionId: "Episode-9x16 / Longform-16x9",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/bo_hoc_tam_ly_ref.wav",
    usesMascot: true,
    allowedModules: ["KenBurnsPhoto", "BarChart", "SplitCompare"],
    forbiddenModules: ["MapLibre3DFlyover", "TacticalBattleV5", "TacticalPitch", "ExplodedLayer"],
    primaryLibraries: ["remotion", "SVG feTurbulence Line-Boil"],
  },
  mindbull: {
    channelId: "mindbull",
    brandName: "MindBull",
    lang: "en",
    engineGroup: "ENGINE_A_PAPER_ZINE",
    sourceRoot: "studio/src/scenes/ + studio/src/v3/",
    compositionId: "Episode-9x16 / Longform-16x9",
    ttsEngine: "Kokoro-82M",
    voiceProfile: "kokoro:am_adam",
    usesMascot: true,
    allowedModules: ["KenBurnsPhoto", "BarChart", "SplitCompare"],
    forbiddenModules: ["MapLibre3DFlyover", "TacticalBattleV5", "TacticalPitch"],
    primaryLibraries: ["remotion", "SVG feTurbulence Line-Boil"],
  },
  loccao: {
    channelId: "loccao",
    brandName: "Loc Cao",
    lang: "vi",
    engineGroup: "ENGINE_B_DARK_TECH",
    sourceRoot: "studio/src/loccao/",
    compositionId: "LocCao-9x16 / LocCao-16x9",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/loc_cao_ref.wav",
    usesMascot: true,
    allowedModules: ["BarChart", "LineChart", "SplitCompare", "KenBurnsPhoto"],
    forbiddenModules: ["GeoMapV5", "MapLibre3DFlyover", "TacticalBattleV5", "VietnamMap"],
    primaryLibraries: ["remotion", "LocCaoMotionScenes", "BaoMascot"],
  },
  "global-geo": {
    channelId: "global-geo",
    brandName: "Atlas & Ash",
    lang: "en",
    engineGroup: "ENGINE_C_GEO_CARTOGRAPHY",
    sourceRoot: "studio/src/v5/engines/geo/ + studio/src/v5/channels/AtlasAndAshV5.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "Kokoro-82M",
    voiceProfile: "kokoro:bm_george",
    usesMascot: false,
    allowedModules: ["GeoMapV5", "MapLibre3DFlyover", "GeoCrossSection", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "BarChart", "KenBurnsPhoto", "ChapterCard"],
    forbiddenModules: ["TacticalPitch", "ExplodedLayer", "CostBreakdown", "SplitCompare"],
    primaryLibraries: ["d3-geo", "topojson-client", "world-atlas", "maplibre-gl", "@remotion/paths", "@remotion/transitions"],
  },
  "vn-geo": {
    channelId: "vn-geo",
    brandName: "Bò Học Địa Lý",
    lang: "vi",
    engineGroup: "ENGINE_C_GEO_CARTOGRAPHY",
    sourceRoot: "studio/src/v5/engines/geo/ + studio/src/v5/channels/BoHocDiaLyV5.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/bo_hoc_tam_ly_ref.wav",
    usesMascot: true,
    allowedModules: ["GeoMapV5", "MapLibre3DFlyover", "GeoCrossSection", "VietnamMap", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "BarChart", "KenBurnsPhoto", "ChapterCard"],
    forbiddenModules: ["TacticalPitch", "ExplodedLayer", "CostBreakdown", "SplitCompare"],
    primaryLibraries: ["d3-geo", "topojson-client", "world-atlas", "maplibre-gl", "@remotion/paths", "@remotion/google-fonts"],
  },
  "vn-history": {
    channelId: "vn-history",
    brandName: "Bò Học Lịch Sử",
    lang: "vi",
    engineGroup: "ENGINE_D_HISTORY_WAR_ROOM",
    sourceRoot: "studio/src/v5/engines/history/ + studio/src/v5/channels/BoHocLichSuV5.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/bo_hoc_tam_ly_ref.wav",
    usesMascot: true,
    allowedModules: ["TacticalBattleV5", "GeoMapV5", "VietnamMap", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "LineChart", "BarChart", "KenBurnsPhoto", "ChapterCard", "ChronicleTimeline", "PowerDiagram", "ComicPanel", "DoodleComic"],
    forbiddenModules: ["TacticalPitch", "ExplodedLayer", "CostBreakdown", "SplitCompare"],
    primaryLibraries: ["d3-geo", "topojson-client", "world-atlas", "@remotion/paths", "@remotion/google-fonts", "@remotion/transitions"],
  },
  "global-history": {
    channelId: "global-history",
    brandName: "Chronos & Crown",
    lang: "en",
    engineGroup: "ENGINE_D_HISTORY_WAR_ROOM",
    sourceRoot: "studio/src/v5/engines/history/ + studio/src/v5/channels/ChronosAndCrownV5.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "Kokoro-82M",
    voiceProfile: "kokoro:bm_lewis",
    usesMascot: false,
    allowedModules: ["TacticalBattleV5", "GeoMapV5", "MapLibre3DFlyover", "TacticalMap", "ParallaxArchive25D", "NewspaperZoom", "LineChart", "BarChart", "KenBurnsPhoto", "ChapterCard", "ChronicleTimeline", "PowerDiagram"],
    forbiddenModules: ["TacticalPitch", "ExplodedLayer", "CostBreakdown", "SplitCompare"],
    primaryLibraries: ["d3-geo", "topojson-client", "world-atlas", "maplibre-gl", "@remotion/paths", "@remotion/google-fonts"],
  },
  "global-biz": {
    channelId: "global-biz",
    brandName: "Ledger & Lore",
    lang: "en",
    engineGroup: "ENGINE_E_BIZ_SPORT_TEARDOWN",
    sourceRoot: "studio/src/v4/channels/LedgerAndLoreVideo.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "Kokoro-82M",
    voiceProfile: "kokoro:am_michael",
    usesMascot: false,
    allowedModules: ["LineChart", "BarChart", "CostBreakdown", "NewspaperZoom", "KenBurnsPhoto", "ParallaxArchive25D"],
    forbiddenModules: ["TacticalBattleV5", "TacticalPitch", "VietnamMap", "SplitCompare"],
    primaryLibraries: ["remotion", "BusinessCharts"],
  },
  "vn-sport": {
    channelId: "vn-sport",
    brandName: "Sa Bàn 90'",
    lang: "vi",
    engineGroup: "ENGINE_E_BIZ_SPORT_TEARDOWN",
    sourceRoot: "studio/src/v4/channels/SaBan90Video.tsx",
    compositionId: "ShowrunnerShort9x16",
    ttsEngine: "VieNeu-TTS 1.05x",
    voiceProfile: "assets/voice_ref/loc_cao_ref.wav",
    usesMascot: false,
    allowedModules: ["TacticalPitch", "BarChart", "LineChart", "NewspaperZoom", "KenBurnsPhoto", "ParallaxArchive25D"],
    forbiddenModules: ["GeoMapV5", "MapLibre3DFlyover", "TacticalBattleV5", "ExplodedLayer", "SplitCompare"],
    primaryLibraries: ["remotion", "TacticalPitch"],
  },
  "vn-teardown": {
    channelId: "vn-teardown",
    brandName: "Bò Bóc Giá",
    lang: "vi",
    engineGroup: "ENGINE_E_BIZ_SPORT_TEARDOWN",
    sourceRoot: "studio/src/v4/channels/BoBocGiaVideo.tsx",
    compositionId: "ShowrunnerShort9x16",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/bo_hoc_tam_ly_ref.wav",
    usesMascot: true,
    allowedModules: ["ExplodedLayer", "CostBreakdown", "BarChart", "LineChart", "NewspaperZoom", "KenBurnsPhoto", "ParallaxArchive25D", "ChapterCard"],
    forbiddenModules: ["GeoMapV5", "MapLibre3DFlyover", "TacticalBattleV5", "TacticalPitch", "SplitCompare"],
    primaryLibraries: ["remotion", "ExplodedLayer", "CostBreakdown"],
  },
  "vn-lit": {
    channelId: "vn-lit",
    brandName: "Bò Học Văn",
    lang: "vi",
    engineGroup: "ENGINE_F_LITERARY_EDITORIAL",
    sourceRoot: "studio/src/v5/channels/BoHocVanV5.tsx",
    compositionId: "ShowrunnerShort9x16 / ShowrunnerLong16x9",
    ttsEngine: "VieNeu-TTS",
    voiceProfile: "assets/voice_ref/bo_hoc_tam_ly_ref.wav",
    usesMascot: true,
    allowedModules: ["ParallaxArchive25D", "NewspaperZoom", "KenBurnsPhoto", "CostBreakdown", "BarChart", "LineChart", "ChapterCard", "ChronicleTimeline", "PowerDiagram", "ComicPanel", "DoodleComic"],
    forbiddenModules: ["GeoMapV5", "MapLibre3DFlyover", "TacticalBattleV5", "TacticalPitch", "ExplodedLayer", "SplitCompare"],
    primaryLibraries: ["remotion", "@remotion/google-fonts", "@remotion/transitions"],
  },
};
