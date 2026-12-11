import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { loadFont as loadPlayfairDisplay } from "@remotion/google-fonts/PlayfairDisplay";

/**
 * Isolated typography loader for Media Factory v5.
 * Fixes uppercase Vietnamese diacritic glitches caused by Georgia/Times fallback.
 */
const beVietnam = loadBeVietnamPro("normal", {
  weights: ["500", "600", "700", "800", "900"],
  subsets: ["latin", "vietnamese"],
});

const notoSerif = loadNotoSerif("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin", "vietnamese"],
});

const playfair = loadPlayfairDisplay("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin", "vietnamese"],
});

const jetBrains = loadJetBrainsMono("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});

export const V5_FONTS = {
  sans: beVietnam.fontFamily,
  serifHistory: notoSerif.fontFamily,
  serifEditorial: playfair.fontFamily,
  mono: jetBrains.fontFamily,
} as const;
