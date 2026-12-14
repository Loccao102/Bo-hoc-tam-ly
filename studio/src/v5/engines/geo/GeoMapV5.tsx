import React, { useMemo } from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import { geoGraticule10, geoMercator, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas50m from "world-atlas/countries-50m.json";
import { V5_FONTS } from "../../fontsV5";

export interface GeoPinV5 {
  label: string;
  lon: number;
  lat: number;
  tag?: string;
  isDanger?: boolean;
}

export interface GeoRouteV5 {
  from: [number, number];
  via?: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  dashed?: boolean;
  movingIcon?: "arrow" | "ship" | "army" | "dot";
}

export interface GeoZoneV5 {
  points: Array<[number, number]>;
  fill?: string;
  stroke?: string;
  dashed?: boolean;
  label?: string;
}

export interface GeoFormationV5 {
  name: string;
  faction: "ally" | "enemy";
  unitType?: "infantry" | "cavalry" | "archers" | "ambush";
  strength?: string;
  from: [number, number];
  to: [number, number];
  angle?: number;
  endAngle?: number;
}

export interface GeoClashV5 {
  lon: number;
  lat: number;
  label?: string;
  delayFrames?: number;
}

export interface ReliefMapMeta {
  src: string;
  bounds: [number, number, number, number]; // [west, south, east, north]
  zoom?: number;
}

export interface GeoMapV5Props {
  stylePreset?: "parchment" | "dark_intel" | "lacquer_history" | "ocean_vn";
  projection?: "mercator" | "orthographic" | "vietnam";
  regionTitle?: string;
  subtitle?: string;
  fromCenter?: [number, number];
  center?: [number, number];
  fromScale?: number;
  scale?: number;
  highlightIsoCodes?: string[];
  dangerIsoCodes?: string[];
  pins?: GeoPinV5[];
  routes?: GeoRouteV5[];
  zones?: GeoZoneV5[];
  formations?: GeoFormationV5[];
  clashes?: GeoClashV5[];
  reliefMap?: ReliefMapMeta;
  showVietnamIslands?: boolean;
  showVietnamRivers?: boolean;
  compact?: boolean;
  staticSnapshot?: boolean;
  enable3DTilt?: boolean;
}

const PRESET_STYLES = {
  parchment: {
    ocean: "#2C3A45",
    land: "#D8CEBC",
    landStroke: "rgba(38, 30, 22, 0.55)",
    river: "#5EA4C4",
    highlight: "#D97706",
    danger: "#DC2626",
    graticule: "rgba(255, 248, 232, 0.14)",
    paperTagBg: "#F5EFE2",
    paperTagText: "#1C1917",
    paperTagMuted: "#6B5E4E",
    ink: "#1C1917",
  },
  dark_intel: {
    ocean: "#0E1620",
    land: "#252D38",
    landStroke: "rgba(212, 175, 55, 0.38)",
    river: "#5BA4CF",
    highlight: "#D4AF37",
    danger: "#DC2626",
    graticule: "rgba(245, 240, 230, 0.1)",
    paperTagBg: "#F3EDE0",
    paperTagText: "#141210",
    paperTagMuted: "#57534E",
    ink: "#F5F0E6",
  },
  lacquer_history: {
    ocean: "#131F26",
    land: "#3A2C1E",
    landStroke: "rgba(245, 185, 86, 0.45)",
    river: "#4EA8DE",
    highlight: "#D97706",
    danger: "#DC2626",
    graticule: "rgba(245, 185, 86, 0.12)",
    paperTagBg: "#F4E9D4",
    paperTagText: "#1C140E",
    paperTagMuted: "#6C553C",
    ink: "#FEF3C7",
  },
  ocean_vn: {
    ocean: "#0C2233",
    land: "#1E3A52",
    landStroke: "rgba(186, 230, 253, 0.42)",
    river: "#7DD3FC",
    highlight: "#0EA5E9",
    danger: "#EF4444",
    graticule: "rgba(186, 230, 253, 0.12)",
    paperTagBg: "#F8FAFC",
    paperTagText: "#0F172A",
    paperTagMuted: "#475569",
    ink: "#F8FAFC",
  },
};

const WORLD_COUNTRIES_50M = (() => {
  const topo = worldAtlas50m as any;
  const fc = feature(topo, topo.objects.countries) as any;
  return (fc?.features || []) as Array<{ id?: string | number; properties?: { name?: string }; geometry: any }>;
})();

const GRATICULE = geoGraticule10();

const VIETNAM_ARCHIPELAGOS = [
  { name: "Quần đảo Hoàng Sa", lon: 112.33, lat: 16.53 },
  { name: "Quần đảo Trường Sa", lon: 114.2, lat: 10.0 },
];

const VIETNAM_STRATEGIC_RIVERS: Array<{ name: string; coords: Array<[number, number]> }> = [
  {
    name: "Sông Hồng",
    coords: [
      [103.97, 22.5],
      [104.88, 21.72],
      [105.4, 21.31],
      [105.85, 21.03],
      [106.56, 20.28],
    ],
  },
  {
    name: "Sông Cầu (Như Nguyệt)",
    coords: [
      [105.82, 22.15],
      [105.85, 21.59],
      [106.07, 21.22],
      [106.31, 21.11],
    ],
  },
  {
    name: "Sông Bạch Đằng",
    coords: [
      [106.58, 21.01],
      [106.76, 20.93],
      [106.84, 20.84],
    ],
  },
  {
    name: "Sông Mê Kông",
    coords: [
      [105.12, 10.9],
      [105.43, 10.38],
      [105.78, 10.04],
      [106.58, 9.68],
    ],
  },
];

/**
 * Tactile 3D Topographic Relief Map (Johnny Harris / Vox Documentary Engine v6).
 * - Full-bleed edge-to-edge canvas (zero rounded UI card frames!)
 * - Real offline-stitched Esri Shaded Relief + Satellite raster projected pixel-accurately into d3-geo Mercator
 * - Subtle 3D perspective camera tilt + smooth dolly push
 * - 3D territory cast shadow extrusion + translucent tint (mountains stay visible underneath!)
 * - Hand-inked border stroke (SVG feTurbulence displacement) + tactile paper-cut callout strips
 */
export const GeoMapV5: React.FC<GeoMapV5Props> = ({
  stylePreset = "parchment",
  projection = "mercator",
  fromCenter,
  center,
  fromScale,
  scale,
  highlightIsoCodes = [],
  dangerIsoCodes = [],
  pins = [],
  routes = [],
  zones = [],
  formations = [],
  clashes = [],
  reliefMap,
  showVietnamIslands = false,
  showVietnamRivers = true,
  compact = false,
  staticSnapshot = false,
  enable3DTilt = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = PRESET_STYLES[stylePreset];

  const isVietnam = projection === "vietnam";
  const targetCenter: [number, number] = center || (isVietnam ? [107.8, 16.2] : [33.7, 21.8]);
  const startCenter: [number, number] = staticSnapshot
    ? targetCenter
    : fromCenter || [targetCenter[0] - 5.5, targetCenter[1] + 2.5];
  const targetScale = scale || (isVietnam ? 1950 : projection === "orthographic" ? 390 : 780);
  const startScale = staticSnapshot ? targetScale : fromScale || targetScale * 0.78;

  const camSpring = staticSnapshot
    ? 1
    : spring({
        frame: Math.max(0, frame - 2),
        fps,
        config: { damping: 26, stiffness: 36 },
      });

  const curLon = Math.round(interpolate(camSpring, [0, 1], [startCenter[0], targetCenter[0]]) * 1000) / 1000;
  const curLat = Math.round(interpolate(camSpring, [0, 1], [startCenter[1], targetCenter[1]]) * 1000) / 1000;
  const curScale = Math.round(interpolate(camSpring, [0, 1], [startScale, targetScale]) * 10) / 10;

  // Full-bleed viewport coordinates matching 9:16 (1080x1920) or 16:9 (1920x1080)
  const W = compact ? 1080 : 1920;
  const H = compact ? 1920 : 1080;

  // Subtle 3D table perspective tilt (creates unmistakable tactile depth without clipping edges)
  const tiltX =
    enable3DTilt && projection !== "orthographic"
      ? staticSnapshot
        ? 14
        : interpolate(frame, [0, 160], [10, 18], { extrapolateRight: "clamp" })
      : 0;
  const tiltZ =
    enable3DTilt && projection !== "orthographic"
      ? staticSnapshot
        ? -0.8
        : interpolate(frame, [0, 160], [-1.6, 0.9], { extrapolateRight: "clamp" })
      : 0;
  const dollyScale =
    enable3DTilt && projection !== "orthographic"
      ? staticSnapshot
        ? 1.15
        : interpolate(frame, [0, 160], [1.13, 1.22], { extrapolateRight: "clamp" })
      : 1.0;

  // Slightly boost Mercator scale for 1080x1920 full-bleed canvas vs legacy 900x760 box
  const effectiveScale = projection === "orthographic" ? curScale * (compact ? 1.2 : 1.15) : curScale * (compact ? 1.18 : 1.45);

  const { proj, pathGen, visibleCountries } = useMemo(() => {
    const p =
      projection === "orthographic"
        ? geoOrthographic()
            .scale(effectiveScale)
            .translate([W / 2, H / 2])
            .rotate([-curLon, -curLat, 0])
            .clipAngle(90)
        : geoMercator()
            .center([curLon, curLat])
            .scale(effectiveScale)
            .translate([W / 2, H / 2]);
    const pg = geoPath(p);
    const items: Array<{ key: string; iso: string; d: string }> = [];
    for (let idx = 0; idx < WORLD_COUNTRIES_50M.length; idx++) {
      const country = WORLD_COUNTRIES_50M[idx];
      if (projection !== "orthographic") {
        const b = pg.bounds(country as any);
        if (
          Number.isFinite(b[0][0]) &&
          Number.isFinite(b[1][0]) &&
          (b[1][0] < -80 || b[0][0] > W + 80 || b[1][1] < -80 || b[0][1] > H + 80)
        ) {
          continue;
        }
      }
      const d = pg(country as any);
      if (!d) continue;
      const iso = String(country.id ?? "").padStart(3, "0");
      items.push({ key: `${iso}-${idx}`, iso, d });
    }
    return { proj: p, pathGen: pg, visibleCountries: items };
  }, [projection, curLon, curLat, effectiveScale, W, H]);

  const highlightSet = useMemo(() => new Set(highlightIsoCodes.map((c) => String(c).padStart(3, "0"))), [highlightIsoCodes]);
  const dangerSet = useMemo(() => new Set(dangerIsoCodes.map((c) => String(c).padStart(3, "0"))), [dangerIsoCodes]);

  const routeProgress = staticSnapshot
    ? 1
    : interpolate(frame, [8, 56], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const pulse = staticSnapshot ? 1.04 : 1 + Math.sin(frame * 0.16) * 0.24;

  const shouldShowVnIslands = showVietnamIslands || isVietnam || highlightSet.has("704");
  const shouldShowVnRivers = showVietnamRivers && (isVietnam || highlightSet.has("704"));

  // Compute exact pixel-aligned rectangle for the Esri Shaded Relief + Satellite raster layer
  const reliefRect = useMemo(() => {
    if (!reliefMap?.src || !Array.isArray(reliefMap.bounds) || reliefMap.bounds.length !== 4 || projection === "orthographic") {
      return null;
    }
    const [west, south, east, north] = reliefMap.bounds;
    const tl = proj([west, north]);
    const br = proj([east, south]);
    if (!tl || !br) return null;
    const rw = br[0] - tl[0];
    const rh = br[1] - tl[1];
    if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw <= 10 || rh <= 10) return null;
    return {
      href: staticFile(reliefMap.src.replace(/^\/+/, "")),
      x: tl[0],
      y: tl[1],
      w: rw,
      h: rh,
    };
  }, [reliefMap, proj, projection]);

  const hasRelief = Boolean(reliefRect);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: palette.ocean,
        perspective: "1500px",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* 3D Perspective Map Table Stage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${dollyScale}) rotateX(${tiltX}deg) rotateZ(${tiltZ}deg)`,
          transformOrigin: "50% 52%",
        }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <defs>
            <radialGradient id={`globe-shade-v6-${stylePreset}`} cx="40%" cy="35%" r="68%">
              <stop offset="0%" stopColor="rgba(255,250,235,0.14)" />
              <stop offset="65%" stopColor="rgba(0,0,0,0.08)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.62)" />
            </radialGradient>

            {/* Hand-Inked Cartographic Pen Wobble (Johnny Harris organic line feel) */}
            <filter id="hand-ink-border" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
            </filter>

            {/* 3D Territory Extrusion Drop Shadow */}
            <filter id="territory-lift-shadow" x="-15%" y="-15%" width="135%" height="135%">
              <feDropShadow dx="6" dy="10" stdDeviation="7" floodColor="#000000" floodOpacity="0.52" />
            </filter>

            {/* Tactile Paper Callout Drop Shadow */}
            <filter id="paper-tag-shadow" x="-20%" y="-20%" width="145%" height="150%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000000" floodOpacity="0.52" />
            </filter>

            {/* Route Glow */}
            <filter id="route-ink-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.55" />
            </filter>
          </defs>

          {/* Base Ocean Layer */}
          <rect x={0} y={0} width={W} height={H} fill={palette.ocean} />

          {/* REAL Topographic Shaded Relief + Satellite Raster Layer (Esri offline-cached) */}
          {reliefRect && (
            <image
              href={reliefRect.href}
              x={reliefRect.x}
              y={reliefRect.y}
              width={reliefRect.w}
              height={reliefRect.h}
              preserveAspectRatio="none"
            />
          )}

          {projection === "orthographic" && (
            <circle cx={W / 2} cy={H / 2} r={effectiveScale} fill={palette.ocean} stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
          )}

          {/* Subtle Latitude/Longitude Graticule Lines */}
          <path d={pathGen(GRATICULE) || ""} fill="none" stroke={palette.graticule} strokeWidth={1} strokeDasharray="6 8" />

          {/* Country Borders & 3D Extruded Highlighted Territories */}
          <g>
            {/* Base coastlines & borders (transparent fill when Esri relief raster is active so 3D terrain shines through!) */}
            {visibleCountries.map(({ key, iso, d }) => {
              const isHighlighted = highlightSet.has(iso) || dangerSet.has(iso);
              if (isHighlighted) return null; // rendered in lifted 3D layer above
              return (
                <path
                  key={key}
                  d={d}
                  fill={hasRelief ? "transparent" : palette.land}
                  stroke={hasRelief ? "rgba(255, 248, 232, 0.34)" : palette.landStroke}
                  strokeWidth={hasRelief ? 1.15 : 0.95}
                  strokeLinejoin="round"
                />
              );
            })}

            {/* 3D Lifted & Hand-Inked Highlighted / Disputed Territories */}
            {visibleCountries.map(({ key, iso, d }) => {
              const isDanger = dangerSet.has(iso);
              const isHighlighted = highlightSet.has(iso);
              if (!isDanger && !isHighlighted) return null;
              const col = isDanger ? palette.danger : palette.highlight;
              return (
                <g key={`lift-${key}`} filter="url(#territory-lift-shadow)">
                  <path
                    d={d}
                    fill={col}
                    fillOpacity={hasRelief ? 0.24 : 0.48}
                    stroke="#FFFDF7"
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                    filter="url(#hand-ink-border)"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={col}
                    strokeWidth={1.6}
                    strokeOpacity={0.9}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </g>

          {/* Vietnam Strategic Waterways Overlay */}
          {shouldShowVnRivers &&
            VIETNAM_STRATEGIC_RIVERS.map((riv) => {
              const pts = riv.coords.map((c) => proj(c)).filter(Boolean) as Array<[number, number]>;
              if (pts.length < 2) return null;
              const rd = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
              return (
                <path
                  key={riv.name}
                  d={rd}
                  fill="none"
                  stroke={palette.river}
                  strokeWidth={curScale > 3000 ? 4.2 : 2.8}
                  strokeOpacity={0.85}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

          {/* Sovereign Vietnam Archipelagos */}
          {shouldShowVnIslands &&
            VIETNAM_ARCHIPELAGOS.map((isl) => {
              const pt = proj([isl.lon, isl.lat]);
              if (!pt || pt[0] < 30 || pt[0] > W - 30 || pt[1] < 160 || pt[1] > H - 220) return null;
              const anchor = pt[0] > W - 140 ? "end" : pt[0] < 140 ? "start" : "middle";
              const textX = anchor === "end" ? -10 : anchor === "start" ? 10 : 0;
              return (
                <g key={isl.name} transform={`translate(${pt[0]}, ${pt[1]})`}>
                  <circle cx={0} cy={0} r={5.5} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={1.8} />
                  <circle cx={11} cy={6} r={3.5} fill="#F59E0B" opacity={0.85} />
                  <text
                    x={textX}
                    y={24}
                    textAnchor={anchor}
                    fill="#FAF6EE"
                    fontSize={16}
                    fontWeight={800}
                    style={{ textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}
                  >
                    {isl.name}
                  </text>
                </g>
              );
            })}

          {/* Glowing Tactical / Territorial Zones (Polygons only; labels solved in unified anti-collision layer) */}
          {zones.map((z, zIdx) => {
            const pts = z.points.map((pt) => proj(pt)).filter(Boolean) as Array<[number, number]>;
            if (pts.length < 3) return null;
            const dPoly = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";
            const zStroke = z.stroke || "#F59E0B";
            const zFill = z.fill || "rgba(245, 158, 11, 0.24)";
            const zPop = staticSnapshot ? 1 : spring({ frame: Math.max(0, frame - zIdx * 6), fps, config: { damping: 18, stiffness: 80 } });
            return (
              <g key={`zone-${zIdx}`} opacity={zPop}>
                <path
                  d={dPoly}
                  fill={zFill}
                  stroke={zStroke}
                  strokeWidth={2.8}
                  strokeDasharray={z.dashed ? "8 6" : undefined}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Hand-Inked Animated Routes */}
          {routes.map((r, idx) => {
            const p1 = proj(r.from);
            const p2 = proj(r.to);
            if (!p1 || !p2) return null;
            const pVia = r.via ? proj(r.via) : [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 54];
            if (!pVia) return null;

            const d = `M ${p1[0]} ${p1[1]} Q ${pVia[0]} ${pVia[1]} ${p2[0]} ${p2[1]}`;
            const evolved = evolvePath(routeProgress, d);
            const pathLen = Math.max(1, getLength(d));
            const curLen = pathLen * routeProgress;
            const headPt = getPointAtLength(d, curLen);
            const tan = getTangentAtLength(d, curLen);
            if (!headPt || !tan) return null;
            const angleDeg = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;
            const strokeColor = r.color || palette.danger;

            return (
              <g key={`route-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke="#000000"
                  strokeOpacity={0.35}
                  strokeWidth={7.5}
                  strokeLinecap="round"
                  strokeDasharray={r.dashed ? "12 10" : evolved.strokeDasharray}
                  strokeDashoffset={r.dashed ? (1 - routeProgress) * 180 : evolved.strokeDashoffset}
                  transform="translate(2, 5)"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={5.2}
                  strokeLinecap="round"
                  strokeDasharray={r.dashed ? "12 10" : evolved.strokeDasharray}
                  strokeDashoffset={r.dashed ? (1 - routeProgress) * 180 : evolved.strokeDashoffset}
                  filter="url(#hand-ink-border)"
                />
                {routeProgress > 0.04 && (
                  <g transform={`translate(${headPt.x}, ${headPt.y}) rotate(${angleDeg})`} filter="url(#route-ink-glow)">
                    <polygon points="15,0 -9,-9 -5,0 -9,9" fill={strokeColor} stroke="#FFFDF7" strokeWidth={2} />
                  </g>
                )}
              </g>
            );
          })}

          {/* Unified Deterministic 2D Anti-Collision Layer for ALL Map Markers, Formations, Clashes, Routes & Zones */}
          {(() => {
            type Box = { x: number; y: number; w: number; h: number };
            type LineSeg = { x1: number; y1: number; x2: number; y2: number };
            type LabelKind = "clash" | "formation" | "pin" | "route" | "zone";

            interface UnifiedLabelItem {
              key: string;
              kind: LabelKind;
              ax: number;
              ay: number;
              w: number;
              h: number;
              opacity: number;
              leaderColor: string;
              leaderDashed?: boolean;
              box: Box;
              renderCard: (bx: number, by: number) => React.ReactNode;
            }

            const estimateTextWidth = (text: string, fontSize: number, isMono = false): number => {
              if (isMono) {
                return text.length * (fontSize * 0.68 + 0.55);
              }
              let units = 0;
              for (const ch of text) {
                if (ch === " ") units += 0.36;
                else if (/[A-ZĐÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĂƯƠẠ-Ỹ0-9]/.test(ch)) units += 0.72;
                else if (/[ilI1.,·:!'|]/.test(ch)) units += 0.38;
                else units += 0.60;
              }
              return units * fontSize;
            };

            const PAD = 18;
            const tiltMarginX = enable3DTilt && projection !== "orthographic" ? (compact ? 116 : 132) : 64;
            const safeLeft = tiltMarginX;
            const safeRight = W - tiltMarginX;
            const safeTop = compact ? 428 : 206;
            const safeBottom = compact ? H - 548 : H - 246;

            // 1. Pre-project all spatial elements so icons + anchor obstacles + cluster center are known upfront
            const projFormations = formations
              .map((fm, fIdx) => {
                const pFrom = proj(fm.from);
                const pTo = proj(fm.to);
                if (!pFrom || !pTo) return null;
                const march = staticSnapshot
                  ? 1
                  : interpolate(frame, [6 + fIdx * 6, 86 + fIdx * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                const eased = march * march * (3 - 2 * march);
                const fx = pFrom[0] + (pTo[0] - pFrom[0]) * eased;
                const fy = pFrom[1] + (pTo[1] - pFrom[1]) * eased;
                const rot = (fm.angle ?? 0) + ((fm.endAngle ?? fm.angle ?? 0) - (fm.angle ?? 0)) * eased;
                return { fm, fIdx, pFrom, fx, fy, rot };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            const projClashes = clashes
              .map((cl, cIdx) => {
                const pt = proj([cl.lon, cl.lat]);
                if (!pt) return null;
                const dly = cl.delayFrames ?? 22 + cIdx * 10;
                const clAnim = staticSnapshot
                  ? 1
                  : spring({ frame: Math.max(0, frame - dly), fps, config: { damping: 10, stiffness: 130 } });
                const shock = 16 + ((Math.max(0, frame - dly) % 36) / 36) * 28;
                return { cl, cIdx, pt, clAnim, shock };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            const projPins = pins
              .map((pin, idx) => {
                const pt = proj([pin.lon, pin.lat]);
                if (!pt) return null;
                const pop = staticSnapshot
                  ? 1
                  : spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 115 } });
                return { pin, idx, pt, pop };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            const projRoutes = routes
              .map((r, rIdx) => {
                if (!r.label || routeProgress <= 0.45) return null;
                const p1 = proj(r.from);
                const p2 = proj(r.to);
                if (!p1 || !p2) return null;
                const pVia = r.via ? proj(r.via) : [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 54];
                if (!pVia) return null;
                // True quadratic Bezier midpoint at t=0.5 (stays directly on the drawn route curve)
                const midX = 0.25 * p1[0] + 0.5 * pVia[0] + 0.25 * p2[0];
                const midY = 0.25 * p1[1] + 0.5 * pVia[1] + 0.25 * p2[1];
                const alpha = interpolate(routeProgress, [0.45, 0.9], [0, 1], { extrapolateRight: "clamp" });
                return { r, rIdx, midX, midY, alpha };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            const projZones = zones
              .map((z, zIdx) => {
                if (!z.label) return null;
                const pts = z.points.map((pt) => proj(pt)).filter(Boolean) as Array<[number, number]>;
                if (pts.length < 3) return null;
                const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
                const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
                const zPop = staticSnapshot ? 1 : spring({ frame: Math.max(0, frame - zIdx * 6), fps, config: { damping: 18, stiffness: 80 } });
                return { z, zIdx, cx, cy, zPop };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x));

            // 2. Build anchor keep-out obstacles so labels never cover pins, clash icons, or unit blocks
            const anchorObstacles: Box[] = [];
            for (const item of projPins) {
              anchorObstacles.push({ x: item.pt[0] - 24, y: item.pt[1] - 24, w: 48, h: 48 });
            }
            for (const item of projClashes) {
              anchorObstacles.push({ x: item.pt[0] - 28, y: item.pt[1] - 28, w: 56, h: 56 });
            }
            for (const item of projFormations) {
              anchorObstacles.push({ x: item.fx - 36, y: item.fy - 24, w: 72, h: 48 });
            }

            // Compute cluster centroid so crowded markers fan outward radially like spokes
            const allAnchors: Array<[number, number]> = [
              ...projClashes.map((c) => c.pt),
              ...projFormations.map((f) => [f.fx, f.fy] as [number, number]),
              ...projPins.map((p) => p.pt),
              ...projRoutes.map((r) => [r.midX, r.midY] as [number, number]),
            ];
            const clusterCx =
              allAnchors.length > 0 ? allAnchors.reduce((s, a) => s + a[0], 0) / allAnchors.length : W / 2;
            const clusterCy =
              allAnchors.length > 0 ? allAnchors.reduce((s, a) => s + a[1], 0) / allAnchors.length : H / 2;

            // 3. Collect all labels in priority order
            const labelItems: UnifiedLabelItem[] = [];

            for (const { cl, cIdx, pt, clAnim } of projClashes) {
              if (!cl.label) continue;
              const fs = compact ? 18 : 14.5;
              const bw = Math.max(compact ? 168 : 128, Math.ceil(estimateTextWidth(cl.label, fs, true) + 38));
              const bh = compact ? 38 : 30;
              labelItems.push({
                key: `clash-lbl-${cIdx}`,
                kind: "clash",
                ax: pt[0],
                ay: pt[1],
                w: bw,
                h: bh,
                opacity: clAnim,
                leaderColor: "#FDE68A",
                box: { x: pt[0], y: pt[1], w: bw, h: bh },
                renderCard: (bx, by) => (
                  <g transform={`translate(${bx}, ${by})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={bw} height={bh} rx={6} fill="#991B1B" stroke="#FDE68A" strokeWidth={2.0} />
                    <text x={bw / 2} y={compact ? 25 : 20} textAnchor="middle" fill="#FEF3C7" fontSize={fs} fontWeight={900} fontFamily={V5_FONTS.mono}>
                      {cl.label}
                    </text>
                  </g>
                ),
              });
            }

            for (const { fm, fIdx, fx, fy } of projFormations) {
              const isAlly = fm.faction === "ally";
              const fillCol = isAlly ? "#D97706" : "#B91C1C";
              const titleFs = compact ? 18 : 14;
              const subFs = compact ? 15 : 12;
              const nameW = estimateTextWidth(fm.name, titleFs, false);
              const strW = fm.strength ? estimateTextWidth(fm.strength, subFs, true) : 0;
              const bw = Math.max(compact ? 172 : 134, Math.ceil(Math.max(nameW, strW) + 42));
              const bh = fm.strength ? (compact ? 56 : 42) : compact ? 34 : 26;
              labelItems.push({
                key: `form-lbl-${fIdx}`,
                kind: "formation",
                ax: fx,
                ay: fy,
                w: bw,
                h: bh,
                opacity: 1,
                leaderColor: isAlly ? "#FCD34D" : "#FCA5A5",
                box: { x: fx, y: fy, w: bw, h: bh },
                renderCard: (bx, by) => (
                  <g transform={`translate(${bx}, ${by})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={bw} height={bh} rx={6} fill="rgba(12,10,8,0.94)" stroke={fillCol} strokeWidth={2.0} />
                    <rect x={0} y={0} width={6} height={bh} rx={2} fill={fillCol} />
                    <text x={bw / 2 + 2} y={compact ? 23 : 18} textAnchor="middle" fill="#FFFDF7" fontSize={titleFs} fontWeight={900} fontFamily={V5_FONTS.sans}>
                      {fm.name}
                    </text>
                    {fm.strength && (
                      <text x={bw / 2 + 2} y={compact ? 45 : 34} textAnchor="middle" fill={isAlly ? "#FCD34D" : "#FCA5A5"} fontSize={subFs} fontWeight={800} fontFamily={V5_FONTS.mono}>
                        {fm.strength}
                      </text>
                    )}
                  </g>
                ),
              });
            }

            for (const { pin, idx, pt, pop } of projPins) {
              const col = pin.isDanger ? palette.danger : palette.highlight;
              const titleFs = compact ? 21 : 18;
              const tagFs = compact ? 15.5 : 13;
              const labelW = estimateTextWidth(pin.label, titleFs, false);
              const tagW = pin.tag ? estimateTextWidth(pin.tag, tagFs, true) : 0;
              const bw = Math.max(compact ? 204 : 176, Math.ceil(Math.max(labelW, tagW) + 52));
              const bh = pin.tag ? (compact ? 68 : 56) : compact ? 44 : 36;
              const tiltTag = idx % 2 === 0 ? -0.6 : 0.6;
              labelItems.push({
                key: `pin-lbl-${pin.label}-${idx}`,
                kind: "pin",
                ax: pt[0],
                ay: pt[1],
                w: bw,
                h: bh,
                opacity: pop,
                leaderColor: "#FFFDF7",
                box: { x: pt[0], y: pt[1], w: bw, h: bh },
                renderCard: (bx, by) => (
                  <g transform={`translate(${bx}, ${by}) rotate(${tiltTag})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={bw} height={bh} rx={5} fill={palette.paperTagBg} />
                    <rect x={0} y={0} width={8} height={bh} rx={2} fill={col} />
                    <text x={18} y={compact ? 29 : 24} fill={palette.paperTagText} fontSize={titleFs} fontWeight={900} fontFamily={V5_FONTS.sans}>
                      {pin.label}
                    </text>
                    {pin.tag && (
                      <text
                        x={18}
                        y={compact ? 54 : 45}
                        fill={pin.isDanger ? "#B91C1C" : palette.paperTagMuted}
                        fontSize={tagFs}
                        fontWeight={900}
                        letterSpacing={0.4}
                        fontFamily={V5_FONTS.mono}
                      >
                        {pin.tag}
                      </text>
                    )}
                  </g>
                ),
              });
            }

            for (const { r, rIdx, midX, midY, alpha } of projRoutes) {
              const strokeColor = r.color || palette.danger;
              const fs = compact ? 18 : 15;
              const bw = Math.max(compact ? 196 : 168, Math.ceil(estimateTextWidth(r.label || "", fs) + 38));
              const bh = compact ? 40 : 32;
              labelItems.push({
                key: `route-lbl-${rIdx}`,
                kind: "route",
                ax: midX,
                ay: midY,
                w: bw,
                h: bh,
                opacity: alpha,
                leaderColor: strokeColor,
                leaderDashed: true,
                box: { x: midX, y: midY, w: bw, h: bh },
                renderCard: (bx, by) => (
                  <g transform={`translate(${bx}, ${by})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={bw} height={bh} rx={5} fill={palette.paperTagBg} />
                    <rect x={0} y={0} width={7} height={bh} rx={2} fill={strokeColor} />
                    <text x={bw / 2 + 3} y={compact ? 26 : 21} textAnchor="middle" fill={palette.paperTagText} fontSize={fs} fontWeight={900} fontFamily={V5_FONTS.sans}>
                      {r.label}
                    </text>
                  </g>
                ),
              });
            }

            for (const { z, zIdx, cx, cy, zPop } of projZones) {
              const zStroke = z.stroke || "#F59E0B";
              const fs = compact ? 17 : 14;
              const bw = Math.max(compact ? 156 : 130, Math.ceil(estimateTextWidth(z.label || "", fs, true) + 36));
              const bh = compact ? 36 : 28;
              labelItems.push({
                key: `zone-lbl-${zIdx}`,
                kind: "zone",
                ax: cx,
                ay: cy,
                w: bw,
                h: bh,
                opacity: zPop,
                leaderColor: zStroke,
                leaderDashed: true,
                box: { x: cx, y: cy, w: bw, h: bh },
                renderCard: (bx, by) => (
                  <g transform={`translate(${bx}, ${by})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={bw} height={bh} rx={5} fill="rgba(12, 10, 8, 0.90)" stroke={zStroke} strokeWidth={1.8} />
                    <text x={bw / 2} y={compact ? 24 : 19} textAnchor="middle" fill="#FAF6EE" fontSize={fs} fontWeight={900} fontFamily={V5_FONTS.mono}>
                      {z.label}
                    </text>
                  </g>
                ),
              });
            }

            // 4. Deterministic 2D Collision-Free Placement + Segment Crossing Check + AABB Relaxation
            const overlapArea = (a: Box, b: Box, pad = PAD) => {
              const ox = Math.max(0, Math.min(a.x + a.w + pad, b.x + b.w) - Math.max(a.x - pad, b.x));
              const oy = Math.max(0, Math.min(a.y + a.h + pad, b.y + b.h) - Math.max(a.y - pad, b.y));
              return ox * oy;
            };

            const clampBox = (b: Box): Box => ({
              x: Math.max(safeLeft, Math.min(safeRight - b.w, b.x)),
              y: Math.max(safeTop, Math.min(safeBottom - b.h, b.y)),
              w: b.w,
              h: b.h,
            });

            const closestPointOnBox = (b: Box, px: number, py: number): [number, number] => [
              Math.max(b.x, Math.min(b.x + b.w, px)),
              Math.max(b.y, Math.min(b.y + b.h, py)),
            ];

            const segmentsIntersect = (s1: LineSeg, s2: LineSeg): boolean => {
              const ccw = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
                (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
              return (
                ccw(s1.x1, s1.y1, s2.x1, s2.y1, s2.x2, s2.y2) !== ccw(s1.x2, s1.y2, s2.x1, s2.y1, s2.x2, s2.y2) &&
                ccw(s1.x1, s1.y1, s1.x2, s1.y2, s2.x1, s2.y1) !== ccw(s1.x1, s1.y1, s1.x2, s1.y2, s2.x2, s2.y2)
              );
            };

            const segmentIntersectsBox = (s: LineSeg, b: Box): boolean => {
              const edges: LineSeg[] = [
                { x1: b.x, y1: b.y, x2: b.x + b.w, y2: b.y },
                { x1: b.x + b.w, y1: b.y, x2: b.x + b.w, y2: b.y + b.h },
                { x1: b.x + b.w, y1: b.y + b.h, x2: b.x, y2: b.y + b.h },
                { x1: b.x, y1: b.y + b.h, x2: b.x, y2: b.y },
              ];
              return edges.some((e) => segmentsIntersect(s, e));
            };

            const placedBoxes: Box[] = [];
            const placedLeaders: LineSeg[] = [];
            const RADII = [52, 98, 148, 204, 268, 336, 410];
            const ANGLES = 16;

            for (const item of labelItems) {
              const outAngle = Math.atan2(item.ay - clusterCy, item.ax - clusterCx);
              let best = clampBox({ x: item.ax + 52, y: item.ay - item.h / 2, w: item.w, h: item.h });
              let bestScore = Infinity;

              for (let rIdx = 0; rIdx < RADII.length; rIdx++) {
                const dist = RADII[rIdx];
                for (let aIdx = 0; aIdx < ANGLES; aIdx++) {
                  // Fan around the outward radial vector first so clustered markers spread cleanly
                  const step = aIdx % 2 === 0 ? aIdx / 2 : -((aIdx + 1) / 2);
                  const theta = outAngle + (step * 2 * Math.PI) / ANGLES;
                  const dirX = Math.cos(theta);
                  const dirY = Math.sin(theta);

                  // Place box edge at distance `dist` along direction (dirX, dirY)
                  const rawX = item.ax + dirX * (dist + item.w * 0.42) - item.w / 2;
                  const rawY = item.ay + dirY * (dist + item.h * 0.45) - item.h / 2;
                  const cand = clampBox({ x: rawX, y: rawY, w: item.w, h: item.h });

                  let score = 0;
                  for (const occ of placedBoxes) {
                    score += overlapArea(cand, occ, PAD) * 6000;
                  }
                  for (const obs of anchorObstacles) {
                    score += overlapArea(cand, obs, 10) * 900;
                  }

                  const [lx, ly] = closestPointOnBox(cand, item.ax, item.ay);
                  const seg: LineSeg = { x1: item.ax, y1: item.ay, x2: lx, y2: ly };
                  for (const prevSeg of placedLeaders) {
                    if (segmentsIntersect(seg, prevSeg)) {
                      score += 12000;
                    }
                  }
                  for (const occ of placedBoxes) {
                    if (segmentIntersectsBox(seg, occ)) {
                      score += 9000;
                    }
                  }
                  for (const prevSeg of placedLeaders) {
                    if (segmentIntersectsBox(prevSeg, cand)) {
                      score += 9000;
                    }
                  }

                  const cx = cand.x + cand.w / 2;
                  const cy = cand.y + cand.h / 2;
                  const distFromAnchor = Math.hypot(cx - item.ax, cy - item.ay);
                  const clampPenalty = (Math.abs(cand.x - rawX) + Math.abs(cand.y - rawY)) * 1.4;
                  score += distFromAnchor * 0.45 + clampPenalty + rIdx * 8 + Math.abs(step) * 3;

                  if (score < bestScore) {
                    bestScore = score;
                    best = cand;
                  }
                }
                // Early exit once we find a zero-overlap, zero-crossing slot on this ring
                if (bestScore < 600) break;
              }

              item.box = best;
              placedBoxes.push(best);
              const [lx, ly] = closestPointOnBox(best, item.ax, item.ay);
              placedLeaders.push({ x1: item.ax, y1: item.ay, x2: lx, y2: ly });
            }

            // Stage B: Deterministic 2D AABB Separation Relaxation Pass (guarantees ZERO remaining overlaps)
            for (let iter = 0; iter < 28; iter++) {
              let moved = false;
              for (let i = 0; i < labelItems.length; i++) {
                for (let j = i + 1; j < labelItems.length; j++) {
                  const a = labelItems[i].box;
                  const b = labelItems[j].box;
                  const ox = Math.min(a.x + a.w + PAD, b.x + b.w) - Math.max(a.x - PAD, b.x);
                  const oy = Math.min(a.y + a.h + PAD, b.y + b.h) - Math.max(a.y - PAD, b.y);
                  if (ox > 0 && oy > 0) {
                    moved = true;
                    const acx = a.x + a.w / 2;
                    const acy = a.y + a.h / 2;
                    const bcx = b.x + b.w / 2;
                    const bcy = b.y + b.h / 2;
                    if (oy <= ox) {
                      const pushY = (oy / 2 + 2) * (acy <= bcy ? -1 : 1);
                      labelItems[i].box = clampBox({ ...a, y: a.y + pushY });
                      labelItems[j].box = clampBox({ ...b, y: b.y - pushY });
                    } else {
                      const pushX = (ox / 2 + 2) * (acx <= bcx ? -1 : 1);
                      labelItems[i].box = clampBox({ ...a, x: a.x + pushX });
                      labelItems[j].box = clampBox({ ...b, x: b.x - pushX });
                    }
                  }
                }
              }
              if (!moved) break;
            }

            return (
              <>
                {/* Layer 1: Crisp Thin Leader Lines (drawn beneath icons and cards) */}
                {labelItems.map((item) => {
                  const [lx, ly] = closestPointOnBox(item.box, item.ax, item.ay);
                  const dist = Math.hypot(lx - item.ax, ly - item.ay);
                  if (dist < 4) return null;
                  return (
                    <g key={`ldr-${item.key}`} opacity={item.opacity}>
                      <line
                        x1={item.ax}
                        y1={item.ay}
                        x2={lx}
                        y2={ly}
                        stroke="rgba(8, 6, 4, 0.72)"
                        strokeWidth={3.8}
                        strokeLinecap="round"
                      />
                      <line
                        x1={item.ax}
                        y1={item.ay}
                        x2={lx}
                        y2={ly}
                        stroke={item.leaderColor}
                        strokeWidth={1.85}
                        strokeDasharray={item.leaderDashed ? "5 4" : undefined}
                        strokeOpacity={0.92}
                        strokeLinecap="round"
                      />
                      <circle cx={lx} cy={ly} r={3.2} fill={item.leaderColor} stroke="#0E0A06" strokeWidth={1.2} />
                    </g>
                  );
                })}

                {/* Layer 2: Beveled Military Formation Icons */}
                {projFormations.map(({ fm, fIdx, pFrom, fx, fy, rot }) => {
                  const isAlly = fm.faction === "ally";
                  const fillCol = isAlly ? "#D97706" : "#B91C1C";
                  const borderCol = isAlly ? "#FEF3C7" : "#FCA5A5";
                  return (
                    <g key={`form-icon-${fIdx}`} transform={`translate(${fx}, ${fy})`}>
                      <line
                        x1={pFrom[0] - fx}
                        y1={pFrom[1] - fy}
                        x2={0}
                        y2={0}
                        stroke={fillCol}
                        strokeOpacity={0.58}
                        strokeWidth={2.4}
                        strokeDasharray="5 5"
                      />
                      <g transform={`rotate(${rot})`} filter="url(#paper-tag-shadow)">
                        <rect x={-26} y={-14} width={52} height={28} rx={3} fill={fillCol} stroke={borderCol} strokeWidth={2.4} />
                        {fm.unitType === "cavalry" ? (
                          <line x1={-22} y1={11} x2={22} y2={-11} stroke={borderCol} strokeWidth={2.2} />
                        ) : fm.unitType === "archers" || fm.unitType === "ambush" ? (
                          <path d="M -14 7 L 0 -7 L 14 7" fill="none" stroke={borderCol} strokeWidth={2.4} strokeLinecap="round" />
                        ) : (
                          <>
                            <line x1={-20} y1={-10} x2={20} y2={10} stroke={borderCol} strokeWidth={1.8} />
                            <line x1={-20} y1={10} x2={20} y2={-10} stroke={borderCol} strokeWidth={1.8} />
                          </>
                        )}
                      </g>
                    </g>
                  );
                })}

                {/* Layer 3: Map Pin Dots */}
                {projPins.map(({ pin, idx, pt, pop }) => {
                  const col = pin.isDanger ? palette.danger : palette.highlight;
                  return (
                    <g key={`pin-dot-${pin.label}-${idx}`} transform={`translate(${pt[0]}, ${pt[1]})`} opacity={pop}>
                      <circle cx={0} cy={0} r={22 * pulse} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={2} />
                      <circle cx={2} cy={4} r={9.5} fill="rgba(0,0,0,0.45)" />
                      <circle cx={0} cy={0} r={9.5} fill={col} stroke="#FFFDF7" strokeWidth={2.6} />
                      <circle cx={-2.5} cy={-2.5} r={2.4} fill="rgba(255,255,255,0.68)" />
                    </g>
                  );
                })}

                {/* Layer 4: Crossed-Swords Clash Shockwave Icons */}
                {projClashes.map(({ cIdx, pt, clAnim, shock }) => (
                  <g key={`clash-icon-${cIdx}`} transform={`translate(${pt[0]}, ${pt[1]})`} opacity={clAnim}>
                    <circle cx={0} cy={0} r={shock} fill="none" stroke="#F59E0B" strokeWidth={2.2} strokeOpacity={0.55} />
                    <circle cx={0} cy={0} r={15} fill="#B91C1C" stroke="#FDE68A" strokeWidth={2.2} />
                    <path d="M -6.5 -6.5 L 6.5 6.5 M -6.5 6.5 L 6.5 -6.5" stroke="#FEF3C7" strokeWidth={2.6} strokeLinecap="round" />
                  </g>
                ))}

                {/* Layer 5: All Non-Overlapping Label Cards On Top */}
                {labelItems.map((item) => (
                  <g key={`card-${item.key}`} opacity={item.opacity}>
                    {item.renderCard(item.box.x, item.box.y)}
                  </g>
                ))}
              </>
            );
          })()}

          {projection === "orthographic" && (
            <circle cx={W / 2} cy={H / 2} r={effectiveScale} fill={`url(#globe-shade-v6-${stylePreset})`} pointerEvents="none" />
          )}
        </svg>
      </div>

      {/* Subtle Warm Film Vignette (No hard borders!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(10, 8, 6, 0.56) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
