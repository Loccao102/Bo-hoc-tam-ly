import { OutfitId, StampTone, ThemeId } from "./types";

export const PALETTE = {
  paper: "#F6F0E4",
  paperDot: "#D7CFC0",
  card: "#FCFBF7",
  kraft: "#ECE2CC",
  ink: "#23211F",
  inkSoft: "#4B4742",
  coral: "#D45243",
  sketchRed: "#C9392F",
  mustard: "#DF9E23",
  goldPop: "#F4B63A",
  teal: "#2C7A7B",
  sage: "#2E7D4F",
  chalkBg: "#1F2125",
  chalkStroke: "#C7C9CE",
  tape: "rgba(232, 198, 118, 0.72)",
};

export interface ThemePalette {
  accent: string;
  accentSoft: string;
  secondary: string;
  waveA: string;
  waveB: string;
  progress: string;
  blobTopLeft: string;
  blobTopRight: string;
  blobBottomRight: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  "mind-lab": {
    accent: "#D45243",
    accentSoft: "#F3D7CE",
    secondary: "#2C7A7B",
    waveA: "#D45243",
    waveB: "#2C7A7B",
    progress: "#D45243",
    blobTopLeft: "#D6E1DD",
    blobTopRight: "#F2DDD1",
    blobBottomRight: "#EEDFB8",
  },
  "future-tech": {
    accent: "#5A4AE3",
    accentSoft: "#DFDCFA",
    secondary: "#2C7A7B",
    waveA: "#5A4AE3",
    waveB: "#2E8A99",
    progress: "#5B4BE8",
    blobTopLeft: "#D4E0DD",
    blobTopRight: "#F1DDD2",
    blobBottomRight: "#EEE0B9",
  },
  "cosmos-history": {
    accent: "#C86B2B",
    accentSoft: "#F3DEC7",
    secondary: "#2E6D6A",
    waveA: "#C86B2B",
    waveB: "#2E6D6A",
    progress: "#C86B2B",
    blobTopLeft: "#DAE0D4",
    blobTopRight: "#F3DFCC",
    blobBottomRight: "#ECDAB0",
  },
  "warm-paper": {
    accent: "#D97736",
    accentSoft: "#F6DFC9",
    secondary: "#2C7370",
    waveA: "#E5A93B",
    waveB: "#D45243",
    progress: "#E5A93B",
    blobTopLeft: "#DCE3D9",
    blobTopRight: "#F4DEC8",
    blobBottomRight: "#EFE0B8",
  },
};

export interface OutfitColors {
  vest: string;
  vestShadow: string;
  bowtie: string;
}

export const OUTFITS: Record<OutfitId, OutfitColors> = {
  mind: {
    vest: "#3A7C81",
    vestShadow: "#2E656A",
    bowtie: "#F0B632",
  },
  tech: {
    vest: "#476F95",
    vestShadow: "#375A7B",
    bowtie: "#F0B632",
  },
  explorer: {
    vest: "#A6633C",
    vestShadow: "#874E2D",
    bowtie: "#EBB434",
  },
};

export const STAMP_COLORS: Record<StampTone, { border: string; text: string; bg: string }> = {
  red: { border: "#C9392F", text: "#C9392F", bg: "rgba(252,251,247,0.92)" },
  teal: { border: "#2C7A7B", text: "#2C7A7B", bg: "rgba(252,251,247,0.92)" },
  gold: { border: "#C28612", text: "#B6790A", bg: "rgba(252,251,247,0.92)" },
};

export const FONT_FAMILY = "'Be Vietnam Pro', system-ui, -apple-system, sans-serif";
