import { BullMood, BullPose, BullProp, OutfitId } from "../types";

export type ShowrunnerChannelId =
  | "global-biz"
  | "global-geo"
  | "vn-sport"
  | "vn-history"
  | "vn-teardown";

export type VisualModuleType =
  | "KenBurnsPhoto"
  | "VietnamMap"
  | "TacticalMap"
  | "TacticalPitch"
  | "BarChart"
  | "LineChart"
  | "ExplodedLayer"
  | "CostBreakdown"
  | "NewspaperZoom"
  | "SplitCompare";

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
    bg: "#1C1917",
    bgSecondary: "#292524",
    surface: "#292524",
    surfaceAlt: "#E7E5E4",
    gridColor: "rgba(231, 229, 228, 0.09)",
    text: "#E7E5E4",
    textMuted: "#A8A29E",
    accent: "#DC2626",
    accentSecondary: "#D97706",
    danger: "#DC2626",
    positive: "#65A30D",
    border: "rgba(231, 229, 228, 0.22)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: false,
    badgeText: "ATLAS & ASH",
  },
  "vn-sport": {
    id: "vn-sport",
    name: "Sa Bàn 90'",
    tagline: "PHÂN TÍCH CHIẾN THUẬT",
    lang: "vi",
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
    bg: "#18181B",
    bgSecondary: "#27272A",
    surface: "#232120",
    surfaceAlt: "#2E2925",
    gridColor: "rgba(217, 119, 6, 0.1)",
    text: "#FEF3C7",
    textMuted: "#D6C5A3",
    accent: "#D97706",
    accentSecondary: "#991B1B",
    danger: "#991B1B",
    positive: "#D97706",
    border: "rgba(217, 119, 6, 0.35)",
    isDark: true,
    defaultOutfit: "explorer",
    usesBullHost: true,
    badgeText: "BÒ HỌC LỊCH SỬ",
  },
  "vn-teardown": {
    id: "vn-teardown",
    name: "Bò Bóc Giá",
    tagline: "BÓC TÁCH GIÁ VỐN & VẬT LIỆU",
    lang: "vi",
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
  strategist: {
    mood: "confident",
    pose: "point_side",
    prop: "clipboard",
    lookAt: "left",
    label: "CHIẾN LƯỢC",
  },
  amazed: {
    mood: "excited",
    pose: "point_up",
    prop: "lightbulb",
    lookAt: "audience",
    label: "BẤT NGỜ",
  },
  explaining: {
    mood: "neutral",
    pose: "present",
    prop: "none",
    lookAt: "audience",
    label: "GIẢI THÍCH",
  },
  solemn: {
    mood: "sad",
    pose: "talk",
    prop: "none",
    lookAt: "down",
    label: "TRẦM LẮNG",
  },
  shocked: {
    mood: "shocked",
    pose: "shrug",
    prop: "none",
    lookAt: "audience",
    label: "SỐC",
  },
  detective: {
    mood: "curious",
    pose: "hold_prop",
    prop: "magnifying_glass",
    lookAt: "left",
    label: "ĐIỀU TRA",
  },
  calculating: {
    mood: "thinking",
    pose: "think_chin",
    prop: "stopwatch",
    lookAt: "up",
    label: "TÍNH TOÁN",
  },
  skeptical: {
    mood: "skeptical",
    pose: "shrug",
    prop: "magnifying_glass",
    lookAt: "right",
    label: "NGHI NGỜ",
  },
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
  source_credit?: string;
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
