import React from "react";
import { staticFile } from "remotion";

/**
 * Loc Cao — Season 3 ("Mùa 3") Design System
 * Editorial obsidian + warm steamed-bun cream + marigold amber + electric cyan & studio emerald.
 * Inspired by Vox / Kurzgesagt geometric editorial motion — completely distinct from Paper Zine.
 */
export const BAO_PALETTE = {
  // Core studio obsidian surfaces
  bg: "#0D1117",
  bgDeep: "#080B10",
  bgElevated: "#141B26",
  surface: "#1A2332",
  surfaceGlass: "rgba(18, 25, 36, 0.86)",
  border: "rgba(226, 234, 245, 0.14)",
  borderStrong: "rgba(226, 234, 245, 0.28)",
  gridLine: "rgba(148, 175, 210, 0.065)",
  gridMajor: "rgba(148, 175, 210, 0.13)",

  // Editorial warm cream & Bao mascot tones
  cream: "#FBF5E8",
  creamSoft: "#F3E7CE",
  creamShadow: "#E2CFA8",
  doughLine: "#171B24",
  blush: "#F28B7D",

  // Bao hoodie & character accents
  hoodie: "#1F2B3D",
  hoodieShadow: "#141D2B",
  hoodieTrim: "#14B8A6",
  hoodiePin: "#F5A623",

  // High-craft editorial signal accents (zero neon slop)
  amber: "#F5A623",
  amberBright: "#FFC457",
  amberSoft: "rgba(245, 166, 35, 0.16)",
  cyan: "#22D3EE",
  cyanDeep: "#0891B2",
  cyanSoft: "rgba(34, 211, 238, 0.15)",
  emerald: "#10B981",
  emeraldBright: "#34D399",
  emeraldSoft: "rgba(16, 185, 129, 0.16)",
  coral: "#EF5350",
  coralSoft: "rgba(239, 83, 80, 0.16)",

  // Typography
  ink: "#F8FAFC",
  inkSecondary: "#C5D0E0",
  inkMuted: "#8797AE",
  inkDark: "#141923",
  inkDarkSoft: "#475569",
} as const;

export const BAO_FONT = "'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

export const BAO_SAFE_ZONES = {
  width: 1080,
  height: 1920,
  hudTop: 48,
  stageTop: 146,
  stageBottom: 1500, // clears captions + equalizer + progress bar
  sideMargin: 48,
  captionBottom: 134,
  equalizerBottom: 60,
  progressBottom: 22,
} as const;

/**
 * Local bundled Be Vietnam Pro fonts with explicit 400..900 weight mapping
 * so Vietnamese diacritics never fall back to system fonts in headless Chrome.
 */
export const LocCaoFontStyles: React.FC = () => {
  const css = `
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-Regular.ttf")}') format('truetype');
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-SemiBold.ttf")}') format('truetype');
          font-weight: 500;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-SemiBold.ttf")}') format('truetype');
          font-weight: 600;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-Bold.ttf")}') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-ExtraBold.ttf")}') format('truetype');
          font-weight: 800;
          font-style: normal;
        }
        @font-face {
          font-family: 'Be Vietnam Pro';
          src: url('${staticFile("fonts/BeVietnamPro-ExtraBold.ttf")}') format('truetype');
          font-weight: 900;
          font-style: normal;
        }
        * {
          box-sizing: border-box;
        }
      `;
  return React.createElement("style", null, css);
};

/**
 * Defensively strip any raw TTS pronunciation tags (<en>...</en> or ||) before rendering UI text.
 */
export function cleanDisplayText(raw?: string | null): string {
  if (!raw) return "";
  return String(raw)
    .replace(/<\/?en>/gi, "")
    .replace(/\|{2,3}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
