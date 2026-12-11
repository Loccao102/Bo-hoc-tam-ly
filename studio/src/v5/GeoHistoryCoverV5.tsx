import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ShowrunnerBundle, getChannelTheme } from "../v4/channelThemes";
import { GeoMapV5 } from "./engines/geo/GeoMapV5";
import { V5_FONTS } from "./fontsV5";

export type GeoHistoryCoverV5Props = {
  bundle: ShowrunnerBundle;
  kickerOverride?: string;
  headlineOverride?: string;
  statBadge?: string;
};

/**
 * High-CTR Auto Thumbnail Composition (16:9 & 9:16) for Engine C (Geo) and Engine D (History).
 * Renders a real d3-geo cartographic background with strong cinematic vignette, bold 3-5 word title,
 * and high-contrast stat pill for maximum click-through rate.
 */
export const GeoHistoryCoverV5: React.FC<GeoHistoryCoverV5Props> = ({
  bundle,
  kickerOverride,
  headlineOverride,
  statBadge,
}) => {
  const { width, height } = useVideoConfig();
  const isLong = width > height;
  const theme = getChannelTheme(bundle.channel);
  const firstBeat = bundle.beats[0];
  const vp = ((firstBeat?.visualProps || {}) as Record<string, any>);

  const isHistory = theme.engine === "v5-history";
  const isVn = theme.lang === "vi";
  const preset =
    bundle.channel === "vn-history"
      ? "lacquer_history"
      : bundle.channel === "vn-geo"
      ? "ocean_vn"
      : bundle.channel === "global-history"
      ? "dark_intel"
      : "parchment";

  const titleText = headlineOverride || firstBeat?.headline || bundle.title;
  const kickerText = kickerOverride || firstBeat?.kicker || theme.name.toUpperCase();
  const badgeText = statBadge || firstBeat?.statCallout || bundle.episodeId;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {/* Full-bleed Cartographic Map Layer */}
      <div style={{ position: "absolute", inset: -16, filter: "contrast(1.12) saturate(1.15)" }}>
        <GeoMapV5
          stylePreset={preset}
          projection={vp.projection || (isVn ? "vietnam" : "mercator")}
          regionTitle=""
          subtitle=""
          center={vp.center || (isVn ? [107.8, 16.2] : [33.7, 21.8])}
          fromCenter={vp.center || (isVn ? [107.8, 16.2] : [33.7, 21.8])}
          scale={vp.scale || (isVn ? 2400 : 1100)}
          fromScale={vp.scale || (isVn ? 2400 : 1100)}
          highlightIsoCodes={vp.highlightIsoCodes || (isVn ? ["704"] : [])}
          dangerIsoCodes={vp.dangerIsoCodes || []}
          pins={vp.pins || []}
          routes={vp.routes || []}
          showVietnamIslands={isVn}
          compact={!isLong}
        />
      </div>

      {/* Dramatic Directional Gradient Scrim for Text Pop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLong
            ? "linear-gradient(95deg, rgba(10,10,12,0.92) 0%, rgba(10,10,12,0.72) 48%, rgba(10,10,12,0.18) 100%)"
            : "linear-gradient(180deg, rgba(10,10,12,0.88) 0%, rgba(10,10,12,0.22) 38%, rgba(10,10,12,0.3) 62%, rgba(10,10,12,0.94) 100%)",
        }}
      />

      {/* Safe-Zone Content Overlay */}
      <AbsoluteFill
        style={{
          padding: isLong ? "76px 84px" : "240px 56px 260px 56px",
          display: "flex",
          flexDirection: "column",
          justifyContent: isLong ? "center" : "space-between",
          maxWidth: isLong ? "66%" : "100%",
          gap: 24,
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 8,
              backgroundColor: theme.accent,
              color: "#FFFFFF",
              fontSize: isLong ? 22 : 24,
              fontWeight: 900,
              letterSpacing: 2,
              textTransform: "uppercase",
              boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
            }}
          >
            {kickerText}
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: isLong ? 84 : 78,
              fontFamily: isHistory ? V5_FONTS.serifHistory : V5_FONTS.serifEditorial,
              fontWeight: 900,
              lineHeight: 1.08,
              color: "#FFFFFF",
              textShadow: "0 8px 28px rgba(0,0,0,0.85)",
            }}
          >
            {titleText}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div
            style={{
              padding: "12px 22px",
              borderRadius: 10,
              backgroundColor: "rgba(15, 16, 20, 0.9)",
              border: `2.5px solid ${theme.accent}`,
              color: "#FEF3C7",
              fontFamily: V5_FONTS.mono,
              fontSize: isLong ? 24 : 26,
              fontWeight: 800,
            }}
          >
            {badgeText}
          </div>

          <div
            style={{
              fontSize: isLong ? 20 : 22,
              fontWeight: 900,
              letterSpacing: 2.2,
              color: "rgba(255,255,255,0.85)",
              textShadow: "0 4px 12px rgba(0,0,0,0.9)",
            }}
          >
            {theme.badgeText}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
