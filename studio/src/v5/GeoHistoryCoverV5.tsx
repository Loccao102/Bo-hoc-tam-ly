import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { ShowrunnerBundle, getChannelTheme } from "../v4/channelThemes";
import { GeoMapV5 } from "./engines/geo/GeoMapV5";
import { V5_FONTS } from "./fontsV5";

export type GeoHistoryCoverV5Props = {
  bundle: ShowrunnerBundle;
  kickerOverride?: string;
  headlineOverride?: string;
  statBadge?: string;
};

const resolveCoverAsset = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

/**
 * Full-Bleed Tactile Documentary Thumbnail (Johnny Harris / Vox style).
 * Zero SaaS boxes or AI badges: real 3D shaded-relief map edge-to-edge + optional taped archival
 * print photograph + giant clean serif headline floating over cinema vignette.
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
  const mapBeat =
    bundle.beats.find((b) =>
      ["GeoMapV5", "TacticalMap", "VietnamMap", "TacticalBattleV5", "MapLibre3DFlyover"].includes(b.visual_module)
    ) || firstBeat;
  const vp = (mapBeat?.visualProps || {}) as Record<string, any>;

  const photoBeat = bundle.beats.find((b) => Boolean(b.asset_path));
  const photoUrl = resolveCoverAsset(photoBeat?.asset_path);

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
  const subText = statBadge || firstBeat?.statCallout || "";

  const mapCenter: [number, number] = vp.center || (isVn ? [107.8, 16.2] : [33.7, 21.8]);
  const mapScale = vp.scale ? Math.round(Number(vp.scale)) : isVn ? 2400 : 1200;

  return (
    <AbsoluteFill style={{ backgroundColor: "#110F0D", fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {/* Full-Bleed 3D Relief Map Layer */}
      <AbsoluteFill>
        <GeoMapV5
          stylePreset={preset}
          projection={vp.projection || (isVn ? "vietnam" : "mercator")}
          center={mapCenter}
          fromCenter={mapCenter}
          scale={mapScale}
          fromScale={mapScale}
          highlightIsoCodes={vp.highlightIsoCodes || (isVn ? ["704"] : [])}
          dangerIsoCodes={vp.dangerIsoCodes || []}
          pins={vp.pins || []}
          routes={vp.routes || []}
          reliefMap={vp.reliefMap}
          showVietnamIslands={isVn}
          compact={!isLong}
          staticSnapshot={true}
        />
      </AbsoluteFill>

      {/* Natural Cinema Scrim */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLong
            ? "linear-gradient(95deg, rgba(10,8,6,0.92) 0%, rgba(10,8,6,0.62) 48%, rgba(10,8,6,0.12) 100%)"
            : isHistory
            ? "linear-gradient(180deg, rgba(8,5,3,0.94) 0%, rgba(10,6,3,0.34) 34%, rgba(10,6,3,0.14) 55%, rgba(8,5,3,0.95) 100%)"
            : "linear-gradient(180deg, rgba(10,8,6,0.88) 0%, rgba(10,8,6,0.28) 32%, rgba(10,8,6,0.08) 54%, rgba(10,8,6,0.92) 100%)",
        }}
      />

      {/* Imperial Engraved Gold Border Frame for History Covers */}
      {isHistory && (
        <div
          style={{
            position: "absolute",
            inset: isLong ? 24 : 28,
            border: "1.5px solid rgba(216, 166, 66, 0.38)",
            pointerEvents: "none",
            zIndex: 12,
          }}
        >
          {[
            { top: -2, left: -2, borderTop: "3px solid #D8A642", borderLeft: "3px solid #D8A642" },
            { top: -2, right: -2, borderTop: "3px solid #D8A642", borderRight: "3px solid #D8A642" },
            { bottom: -2, left: -2, borderBottom: "3px solid #D8A642", borderLeft: "3px solid #D8A642" },
            { bottom: -2, right: -2, borderBottom: "3px solid #D8A642", borderRight: "3px solid #D8A642" },
          ].map((corner, ci) => (
            <div key={ci} style={{ position: "absolute", width: 28, height: 28, ...corner }} />
          ))}
        </div>
      )}

      {/* Tactile Taped Archival Print Cutout (Zero Pill Badges!) */}
      {photoUrl && (
        <div
          style={{
            position: "absolute",
            ...(isLong
              ? { right: 72, bottom: 78, width: 440, height: 295, transform: "rotate(2.4deg)" }
              : { right: 52, bottom: 320, width: 420, height: 270, transform: "rotate(2.6deg)" }),
            backgroundColor: "#F3EBDC",
            padding: "12px 12px 32px 12px",
            boxShadow: "0 28px 65px rgba(0, 0, 0, 0.78)",
            zIndex: 8,
          }}
        >
          {/* Masking tape strip */}
          <div
            style={{
              position: "absolute",
              top: -12,
              left: "50%",
              transform: "translateX(-50%) rotate(-3deg)",
              width: 104,
              height: 24,
              backgroundColor: "rgba(222, 206, 172, 0.82)",
              boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
            }}
          />
          <Img
            src={photoUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "sepia(0.18) contrast(1.08)",
            }}
          />
        </div>
      )}

      {/* Clean Editorial Typography Overlay */}
      <AbsoluteFill
        style={{
          padding: isLong ? "76px 88px" : "150px 58px 160px 58px",
          display: "flex",
          flexDirection: "column",
          justifyContent: isLong ? "center" : "space-between",
          maxWidth: isLong ? "64%" : "100%",
          gap: 24,
          zIndex: 15,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: isLong ? 20 : 21,
              fontWeight: 800,
              letterSpacing: 3.0,
              color: "#F5B841",
              textTransform: "uppercase",
              textShadow: "0 2px 12px rgba(0,0,0,0.9)",
            }}
          >
            {kickerText}
          </div>

          <div
            style={{
              marginTop: 16,
              fontSize: isLong ? 88 : 86,
              fontFamily: isHistory ? V5_FONTS.serifHistory : V5_FONTS.serifEditorial,
              fontWeight: 900,
              lineHeight: 1.04,
              color: "#FAF6EE",
              letterSpacing: -1,
              textShadow: "0 10px 36px rgba(0,0,0,0.95)",
            }}
          >
            {titleText}
          </div>

          <div
            style={{
              marginTop: 22,
              width: 96,
              height: 5,
              backgroundColor: theme.accent,
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16 }}>
          <div
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: isLong ? 22 : 24,
              fontWeight: 800,
              letterSpacing: 1.4,
              color: "#FDE68A",
              textShadow: "0 3px 16px rgba(0,0,0,0.95)",
            }}
          >
            {subText}
          </div>

          <div
            style={{
              fontFamily: isHistory ? V5_FONTS.serifHistory : V5_FONTS.serifEditorial,
              fontSize: isLong ? 22 : 24,
              fontWeight: 900,
              letterSpacing: 2.8,
              color: "rgba(250, 246, 238, 0.85)",
              textShadow: "0 4px 14px rgba(0,0,0,0.95)",
            }}
          >
            {theme.name.toUpperCase()}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
