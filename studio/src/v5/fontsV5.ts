import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadIBMPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadNewsreader } from "@remotion/google-fonts/Newsreader";

/**
 * Creator-Approved v6 Luxury Font System — Bộ 2 (NYT / Vox Modern Documentary):
 * - Display / Headlines: Newsreader (Normal + True Italic, Latin + Vietnamese)
 * - Subtitles / Labels:  Be Vietnam Pro (Normal + Italic, Latin + Vietnamese)
 * - Datelines / Coords:  IBM Plex Mono (Latin + Vietnamese — zero broken diacritics!)
 */
const beVietnamNormal = loadBeVietnamPro("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});
loadBeVietnamPro("italic", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});

const newsreaderNormal = loadNewsreader("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});
loadNewsreader("italic", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});

const ibmMono = loadIBMPlexMono("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});

export const V5_FONTS = {
  sans: beVietnamNormal.fontFamily,
  serifEditorial: newsreaderNormal.fontFamily,
  serifHistory: newsreaderNormal.fontFamily,
  mono: ibmMono.fontFamily,
} as const;
