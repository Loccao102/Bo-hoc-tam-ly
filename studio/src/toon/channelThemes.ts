import { ToonChannelId } from "./castPresets";

export type ChannelMaterial = "scroll_ink" | "notebook_wash" | "atlas_radar" | "tactical_turf";

export interface ToonChannelTheme {
  id: ToonChannelId;
  material: ChannelMaterial;
  name: string;
  handle: string;
  /** Primary background tone for study/explainer shots */
  paperBg: string;
  /** Secondary textured panel / desk tone */
  deskBg: string;
  /** Chalkboard / slate / glass surface fill */
  boardBg: string;
  /** Subtle grid/rule line color */
  lineColor: string;
  /** Main ink color */
  ink: string;
  /** Signature highlight / accent */
  accent: string;
  /** Secondary accent (for stamps, underlines, alerts) */
  accent2: string;
  /** Light readable text on dark boardBg */
  boardText: string;
  /** Default stamp label for archive_desk */
  defaultStamp: string;
  /** Header pill background */
  badgeBg: string;
  /** Subtle font family override for editorial headings */
  headingFont: string;
  creditDefault: string;
}

export const TOON_CHANNEL_THEMES: Record<ToonChannelId, ToonChannelTheme> = {
  "vn-history": {
    id: "vn-history",
    material: "scroll_ink",
    name: "BÒ HỌC LỊCH SỬ",
    handle: "@BoHocLichSu",
    paperBg: "#F3E4C5",
    deskBg: "#3E2A1D",
    boardBg: "#211914",
    lineColor: "rgba(120, 53, 15, 0.16)",
    ink: "#1A1411",
    accent: "#D97706",
    accent2: "#991B1B",
    boardText: "#FEF3C7",
    defaultStamp: "CHÍNH SỬ",
    badgeBg: "#211914",
    headingFont: "Noto Serif, serif",
    creditDefault: "Chính sử: Đại Việt Sử Ký Toàn Thư · Bò Học Lịch Sử",
  },
  "vn-lit": {
    id: "vn-lit",
    material: "notebook_wash",
    name: "BÒ HỌC VĂN",
    handle: "@BoHocVan",
    paperBg: "#FCFBF3",
    deskBg: "#4B3525",
    boardBg: "#1F3B2E",
    lineColor: "rgba(37, 99, 235, 0.18)",
    ink: "#18181B",
    accent: "#F59E0B",
    accent2: "#DC2626",
    boardText: "#F8FAFC",
    defaultStamp: "NGUYÊN TÁC",
    badgeBg: "#172554",
    headingFont: "Noto Serif, serif",
    creditDefault: "Tư liệu văn học Việt Nam · Bò Học Văn",
  },
  "vn-geo": {
    id: "vn-geo",
    material: "atlas_radar",
    name: "BÒ HỌC ĐỊA LÝ",
    handle: "@BoHocDiaLy",
    paperBg: "#E6F4FB",
    deskBg: "#0C2D48",
    boardBg: "#0B1E2D",
    lineColor: "rgba(2, 132, 199, 0.18)",
    ink: "#0F172A",
    accent: "#0284C7",
    accent2: "#EA580C",
    boardText: "#E0F2FE",
    defaultStamp: "DỮ LIỆU ĐO ĐẠC",
    badgeBg: "#0C4A6E",
    headingFont: "Be Vietnam Pro, sans-serif",
    creditDefault: "Dữ liệu bản đồ: Natural Earth / world-atlas 50m",
  },
  "vn-sport": {
    id: "vn-sport",
    material: "tactical_turf",
    name: "SA BÀN 90'",
    handle: "@SaBan90Phut",
    paperBg: "#ECFDF5",
    deskBg: "#022C22",
    boardBg: "#042F2E",
    lineColor: "rgba(16, 185, 129, 0.22)",
    ink: "#0F172A",
    accent: "#84CC16",
    accent2: "#EF4444",
    boardText: "#F0FDF4",
    defaultStamp: "SA BÀN 90'",
    badgeBg: "#022C22",
    headingFont: "Be Vietnam Pro, sans-serif",
    creditDefault: "Phân tích chiến thuật & câu chuyện thể thao · Sa Bàn 90'",
  },
};
