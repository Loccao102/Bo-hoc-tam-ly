import { BullMood, BullPose, BullProp, OutfitId } from "../types";

export type ShowrunnerChannelId =
  | "global-biz"
  | "global-geo"
  | "vn-geo"
  | "vn-sport"
  | "vn-history"
  | "global-history"
  | "vn-teardown"
  | "vn-lit";

export type VisualModuleType =
  | "KenBurnsPhoto"
  | "ParallaxArchive25D"
  | "VietnamMap"
  | "TacticalMap"
  | "GeoMapV5"
  | "MapLibre3DFlyover"
  | "TacticalBattleV5"
  | "TacticalPitch"
  | "BreakingNews"
  | "DramaQuote"
  | "PlayerStatCard"
  | "SocialBuzz"
  | "BarChart"
  | "LineChart"
  | "ExplodedLayer"
  | "CostBreakdown"
  | "NewspaperZoom"
  | "SplitCompare"
  | "ChapterCard"
  | "ChronicleTimeline"
  | "PowerDiagram"
  | "ComicPanel"
  | "DoodleComic"
  | "GeoCrossSection"
  | "GeoBreakingNews";

export type CowMood =
  | "strategist"
  | "amazed"
  | "explaining"
  | "solemn"
  | "shocked"
  | "detective"
  | "calculating"
  | "skeptical";

export interface ChannelTheme {
  id: ShowrunnerChannelId;
  name: string;
  tagline: string;
  lang: "en" | "vi";
  engine: "v4-biz" | "v4-sport" | "v4-teardown" | "v5-geo" | "v5-history";
  bg: string;
  bgSecondary: string;
  surface: string;
  surfaceAlt: string;
  gridColor: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSecondary: string;
  danger: string;
  positive: string;
  border: string;
  isDark: boolean;
  defaultOutfit: OutfitId;
  usesBullHost: boolean;
  badgeText: string;
}

export const CHANNEL_THEMES: Record<ShowrunnerChannelId, ChannelTheme> = {
  "global-biz": {
    id: "global-biz",
    name: "Ledger & Lore",
    tagline: "CORPORATE FORENSICS",
    lang: "en",
    engine: "v4-biz",
    bg: "#0D1117",
    bgSecondary: "#161B22",
    surface: "#161B22",
    surfaceAlt: "#21262D",
    gridColor: "rgba(245, 158, 11, 0.08)",
    text: "#F0F6FC",
    textMuted: "#8B949E",
    accent: "#F59E0B",
    accentSecondary: "#FBBF24",
    danger: "#EF4444",
    positive: "#10B981",
    border: "rgba(245, 158, 11, 0.28)",
    isDark: true,
    defaultOutfit: "tech",
    usesBullHost: false,
    badgeText: "LEDGER & LORE",
  },
  "global-geo": {
    id: "global-geo",
    name: "Atlas & Ash",
    tagline: "GEOPOLITICAL INTEL",
    lang: "en",
    engine: "v5-geo",
    bg: "#141210",
    bgSecondary: "#1F1B18",
    surface: "#241F1B",
    surfaceAlt: "#E8E1D5",
    gridColor: "rgba(232, 225, 213, 0.08)",
    text: "#F5EFE6",
    textMuted: "#A8A29E",
    accent: "#DC2626",
    accentSecondary: "#D97706",
    danger: "#DC2626",
    positive: "#65A30D",
    border: "rgba(232, 225, 213, 0.22)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: false,
    badgeText: "ATLAS & ASH",
  },
  "vn-geo": {
    id: "vn-geo",
    name: "Bò Học Địa Lý",
    tagline: "BẢN ĐỒ & ĐỊA CHÍNH TRỊ",
    lang: "vi",
    engine: "v5-geo",
    bg: "#0B1622",
    bgSecondary: "#122336",
    surface: "#162A40",
    surfaceAlt: "#E2E8F0",
    gridColor: "rgba(56, 189, 248, 0.09)",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    accent: "#0EA5E9",
    accentSecondary: "#F59E0B",
    danger: "#EF4444",
    positive: "#10B981",
    border: "rgba(56, 189, 248, 0.28)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: true,
    badgeText: "BÒ HỌC ĐỊA LÝ",
  },
  "vn-sport": {
    id: "vn-sport",
    name: "Sa Bàn 90'",
    tagline: "PHÂN TÍCH CHIẾN THUẬT",
    lang: "vi",
    engine: "v4-sport",
    bg: "#064E3B",
    bgSecondary: "#043A2C",
    surface: "#065F46",
    surfaceAlt: "#022C22",
    gridColor: "rgba(132, 204, 22, 0.12)",
    text: "#F0FDF4",
    textMuted: "#A7F3D0",
    accent: "#84CC16",
    accentSecondary: "#BEF264",
    danger: "#EF4444",
    positive: "#84CC16",
    border: "rgba(132, 204, 22, 0.35)",
    isDark: true,
    defaultOutfit: "mind",
    usesBullHost: false,
    badgeText: "SA BÀN 90'",
  },
  "vn-history": {
    id: "vn-history",
    name: "Bò Học Lịch Sử",
    tagline: "SỬ VIỆT TRÊN GIẤY DÓ",
    lang: "vi",
    engine: "v5-history",
    bg: "#17120E",
    bgSecondary: "#221A14",
    surface: "#231B15",
    surfaceAlt: "#F5EAD6",
    gridColor: "rgba(217, 119, 6, 0.1)",
    text: "#FEF3C7",
    textMuted: "#D6C5A3",
    accent: "#D97706",
    accentSecondary: "#991B1B",
    danger: "#DC2626",
    positive: "#D97706",
    border: "rgba(217, 119, 6, 0.38)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: true,
    badgeText: "BÒ HỌC LỊCH SỬ",
  },
  "global-history": {
    id: "global-history",
    name: "Chronos & Crown",
    tagline: "MILITARY CAMPAIGNS & EMPIRES",
    lang: "en",
    engine: "v5-history",
    bg: "#0F1014",
    bgSecondary: "#181A20",
    surface: "#1B1E26",
    surfaceAlt: "#E5DFD3",
    gridColor: "rgba(212, 175, 55, 0.09)",
    text: "#F5F0E6",
    textMuted: "#9CA3AF",
    accent: "#D4AF37",
    accentSecondary: "#B91C1C",
    danger: "#DC2626",
    positive: "#D4AF37",
    border: "rgba(212, 175, 55, 0.32)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: false,
    badgeText: "CHRONOS & CROWN",
  },
  "vn-teardown": {
    id: "vn-teardown",
    name: "Bò Bóc Giá",
    tagline: "BÓC TÁCH GIÁ VỐN & VẬT LIỆU",
    lang: "vi",
    engine: "v4-teardown",
    bg: "#0F172A",
    bgSecondary: "#1E293B",
    surface: "#1E293B",
    surfaceAlt: "#F8FAFC",
    gridColor: "rgba(6, 182, 212, 0.11)",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    accent: "#06B6D4",
    accentSecondary: "#22D3EE",
    danger: "#EF4444",
    positive: "#10B981",
    border: "rgba(6, 182, 212, 0.32)",
    isDark: true,
    defaultOutfit: "tech",
    usesBullHost: true,
    badgeText: "BÒ BÓC GIÁ",
  },
  "vn-lit": {
    id: "vn-lit",
    name: "Bò Học Văn",
    tagline: "HỒ SƠ VĂN HỌC TUỔI 22+",
    lang: "vi",
    engine: "v5-history",
    bg: "#F5EFE2",
    bgSecondary: "#EAE0CC",
    surface: "#EAE0CC",
    surfaceAlt: "#F5EFE2",
    gridColor: "rgba(23, 37, 84, 0.08)",
    text: "#172554",
    textMuted: "#475569",
    accent: "#881337",
    accentSecondary: "#B45309",
    danger: "#881337",
    positive: "#B45309",
    border: "rgba(136, 19, 55, 0.28)",
    isDark: false,
    defaultOutfit: "mind",
    usesBullHost: true,
    badgeText: "BÒ HỌC VĂN",
  },
};

export function getChannelTheme(channel?: string): ChannelTheme {
  if (channel && channel in CHANNEL_THEMES) {
    return CHANNEL_THEMES[channel as ShowrunnerChannelId];
  }
  return CHANNEL_THEMES["global-biz"];
}

export interface CowMoodMapping {
  mood: BullMood;
  pose: BullPose;
  prop: BullProp;
  lookAt: "audience" | "left" | "right" | "up" | "down";
  label: string;
}

export const COW_MOOD_MAP: Record<CowMood, CowMoodMapping> = {
  strategist: { mood: "confident", pose: "point_side", prop: "clipboard", lookAt: "left", label: "CHIẾN LƯỢC" },
  amazed: { mood: "excited", pose: "point_up", prop: "lightbulb", lookAt: "audience", label: "BẤT NGỜ" },
  explaining: { mood: "neutral", pose: "present", prop: "none", lookAt: "audience", label: "GIẢI THÍCH" },
  solemn: { mood: "sad", pose: "talk", prop: "none", lookAt: "down", label: "TRẦM LẮNG" },
  shocked: { mood: "shocked", pose: "shrug", prop: "none", lookAt: "audience", label: "SỐC" },
  detective: { mood: "curious", pose: "hold_prop", prop: "magnifying_glass", lookAt: "left", label: "ĐIỀU TRA" },
  calculating: { mood: "thinking", pose: "think_chin", prop: "stopwatch", lookAt: "up", label: "TÍNH TOÁN" },
  skeptical: { mood: "skeptical", pose: "shrug", prop: "magnifying_glass", lookAt: "right", label: "NGHI NGỜ" },
};

export interface ShowrunnerBeat {
  id: string;
  startFrame: number;
  durationFrames: number;
  visual_module: VisualModuleType;
  headline: string;
  kicker?: string;
  narration?: string;
  keypoints?: string[];
  statCallout?: string;
  cow_mood?: CowMood;
  asset_path?: string;
  cutout_path?: string;
  source_credit?: string;
  highlight_words?: string[];
  wordTimings?: Array<{ word: string; startFrame: number; endFrame: number }>;
  visualProps?: Record<string, unknown>;
}

export interface ShowrunnerBundle {
  channel: ShowrunnerChannelId;
  episodeId: string;
  title: string;
  subtitle?: string;
  fps: number;
  totalFrames: number;
  audioFile?: string;
  audioNoMusicFile?: string;
  beats: ShowrunnerBeat[];
}
