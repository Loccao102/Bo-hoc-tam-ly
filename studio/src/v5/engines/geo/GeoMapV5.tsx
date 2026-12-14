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

          {/* Glowing Tactical / Territorial Zones */}
          {zones.map((z, zIdx) => {
            const pts = z.points.map((pt) => proj(pt)).filter(Boolean) as Array<[number, number]>;
            if (pts.length < 3) return null;
            const dPoly = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";
            const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
            const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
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
                {z.label && (
                  <g transform={`translate(${cx}, ${cy})`}>
                    <rect
                      x={-Math.max(58, z.label.length * 4.8)}
                      y={-15}
                      width={Math.max(116, z.label.length * 9.6)}
                      height={26}
                      rx={3}
                      fill="rgba(12, 10, 8, 0.84)"
                      stroke={zStroke}
                      strokeWidth={1.5}
                    />
                    <text x={0} y={3} textAnchor="middle" fill="#FAF6EE" fontSize={13} fontWeight={900} fontFamily={V5_FONTS.mono}>
                      {z.label}
                    </text>
                  </g>
                )}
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

          {/* Animated Beveled Military Unit Formations (Kings & Generals Style) */}
          {formations.map((fm, fIdx) => {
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
            const isAlly = fm.faction === "ally";
            const fillCol = isAlly ? "#D97706" : "#B91C1C";
            const borderCol = isAlly ? "#FEF3C7" : "#FCA5A5";
            return (
              <g key={`form-${fIdx}`} transform={`translate(${fx}, ${fy})`}>
                <line
                  x1={pFrom[0] - fx}
                  y1={pFrom[1] - fy}
                  x2={0}
                  y2={0}
                  stroke={fillCol}
                  strokeOpacity={0.55}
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
                <g transform="translate(0, 26)">
                  <rect x={-Math.max(46, fm.name.length * 4.2)} y={-11} width={Math.max(92, fm.name.length * 8.4)} height={fm.strength ? 30 : 19} rx={2} fill="rgba(12,10,8,0.88)" stroke={fillCol} strokeWidth={1.2} />
                  <text x={0} y={2} textAnchor="middle" fill="#FFFDF7" fontSize={11.5} fontWeight={800} fontFamily={V5_FONTS.sans}>
                    {fm.name}
                  </text>
                  {fm.strength && (
                    <text x={0} y={14} textAnchor="middle" fill={isAlly ? "#FCD34D" : "#FCA5A5"} fontSize={10} fontWeight={800} fontFamily={V5_FONTS.mono}>
                      {fm.strength}
                    </text>
                  )}
                </g>
              </g>
            );
          })}

          {/* Crossed-Swords Clash Flash Markers */}
          {clashes.map((cl, cIdx) => {
            const pt = proj([cl.lon, cl.lat]);
            if (!pt) return null;
            const dly = cl.delayFrames ?? 22 + cIdx * 10;
            const clAnim = staticSnapshot
              ? 1
              : spring({ frame: Math.max(0, frame - dly), fps, config: { damping: 10, stiffness: 130 } });
            const shock = 16 + ((Math.max(0, frame - dly) % 36) / 36) * 28;
            return (
              <g key={`clash-${cIdx}`} transform={`translate(${pt[0]}, ${pt[1]})`} opacity={clAnim}>
                <circle cx={0} cy={0} r={shock} fill="none" stroke="#F59E0B" strokeWidth={2.2} strokeOpacity={0.55} />
                <circle cx={0} cy={0} r={16} fill="#B91C1C" stroke="#FDE68A" strokeWidth={2.2} />
                <path d="M -7 -7 L 7 7 M -7 7 L 7 -7" stroke="#FEF3C7" strokeWidth={2.8} strokeLinecap="round" />
                {cl.label && (
                  <g transform="translate(0, -28)">
                    <rect x={-Math.max(46, cl.label.length * 4.5)} y={-12} width={Math.max(92, cl.label.length * 9)} height={21} rx={2} fill="#991B1B" stroke="#FDE68A" strokeWidth={1.2} />
                    <text x={0} y={2} textAnchor="middle" fill="#FEF3C7" fontSize={11.5} fontWeight={900} fontFamily={V5_FONTS.mono}>
                      {cl.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Tactile Paper-Cut Location & Route Callouts with Unified 16-Candidate 2D Collision Avoidance */}
          {(() => {
            type Box = { x: number; y: number; w: number; h: number };
            const occupied: Box[] = [];
            const PAD = 14;
            const safeTop = compact ? 375 : 175;
            const safeBottom = compact ? H - 355 : H - 195;
            const safeSide = 68;

            const projectedPins = pins
              .map((pin, idx) => ({ pin, idx, pt: proj([pin.lon, pin.lat]) }))
              .filter((item): item is { pin: GeoPinV5; idx: number; pt: [number, number] } => Boolean(item.pt));

            for (const item of projectedPins) {
              occupied.push({ x: item.pt[0] - 20, y: item.pt[1] - 20, w: 40, h: 40 });
            }

            const overlapArea = (a: Box, b: Box) => {
              const ox = Math.max(0, Math.min(a.x + a.w + PAD, b.x + b.w) - Math.max(a.x - PAD, b.x));
              const oy = Math.max(0, Math.min(a.y + a.h + PAD, b.y + b.h) - Math.max(a.y - PAD, b.y));
              return ox * oy;
            };

            const clampBox = (b: Box): Box => ({
              x: Math.max(safeSide, Math.min(W - safeSide - b.w, b.x)),
              y: Math.max(safeTop, Math.min(safeBottom - b.h, b.y)),
              w: b.w,
              h: b.h,
            });

            const placeNonOverlapping = (ax: number, ay: number, boxW: number, boxH: number): Box => {
              const cands: Box[] = [];
              for (const dist of [32, 74, 118, 160]) {
                cands.push(
                  { x: ax + dist, y: ay - boxH / 2, w: boxW, h: boxH },
                  { x: ax - dist - boxW, y: ay - boxH / 2, w: boxW, h: boxH },
                  { x: ax - boxW / 2, y: ay - dist - boxH, w: boxW, h: boxH },
                  { x: ax - boxW / 2, y: ay + dist, w: boxW, h: boxH },
                  { x: ax + dist * 0.8, y: ay - dist * 0.7 - boxH, w: boxW, h: boxH },
                  { x: ax - dist * 0.8 - boxW, y: ay - dist * 0.7 - boxH, w: boxW, h: boxH },
                  { x: ax + dist * 0.8, y: ay + dist * 0.7, w: boxW, h: boxH },
                  { x: ax - dist * 0.8 - boxW, y: ay + dist * 0.7, w: boxW, h: boxH }
                );
              }
              let best = clampBox(cands[0]);
              let bestScore = Infinity;
              for (let cIdx = 0; cIdx < cands.length; cIdx++) {
                const cand = clampBox(cands[cIdx]);
                let score = cIdx * 0.4;
                for (const occ of occupied) {
                  score += overlapArea(cand, occ) * 20;
                }
                if (score < bestScore) {
                  bestScore = score;
                  best = cand;
                  if (score < 4) break;
                }
              }
              occupied.push(best);
              return best;
            };

            const pinNodes = projectedPins.map(({ pin, idx, pt }) => {
              const pop = staticSnapshot
                ? 1
                : spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 115 } });
              const col = pin.isDanger ? palette.danger : palette.highlight;
              const labelW = pin.label.length * 10.6;
              const tagW = pin.tag ? pin.tag.length * 8.4 : 0;
              const boxW = Math.max(166, Math.ceil(Math.max(labelW, tagW) + 38));
              const boxH = pin.tag ? 56 : 36;
              const best = placeNonOverlapping(pt[0], pt[1], boxW, boxH);
              const relX = best.x - pt[0];
              const relY = best.y - pt[1];
              const anchorX = Math.max(relX, Math.min(relX + boxW, 0));
              const anchorY = Math.max(relY, Math.min(relY + boxH, 0));
              const tiltTag = idx % 2 === 0 ? -0.9 : 0.8;

              return (
                <g key={`${pin.label}-${idx}`} transform={`translate(${pt[0]}, ${pt[1]})`} opacity={pop}>
                  <line x1={0} y1={0} x2={anchorX} y2={anchorY} stroke="#FFFDF7" strokeWidth={2.2} strokeOpacity={0.85} />
                  <circle cx={0} cy={0} r={24 * pulse} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={1.8} />
                  <circle cx={2} cy={4} r={9.5} fill="rgba(0,0,0,0.45)" />
                  <circle cx={0} cy={0} r={9.5} fill={col} stroke="#FFFDF7" strokeWidth={2.6} />
                  <circle cx={-2.5} cy={-2.5} r={2.5} fill="rgba(255,255,255,0.65)" />
                  <g transform={`translate(${relX}, ${relY}) rotate(${tiltTag})`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={boxW} height={boxH} rx={2} fill={palette.paperTagBg} />
                    <rect x={0} y={0} width={6} height={boxH} fill={col} />
                    <text x={16} y={24} fill={palette.paperTagText} fontSize={18} fontWeight={900} fontFamily={V5_FONTS.sans}>
                      {pin.label}
                    </text>
                    {pin.tag && (
                      <text
                        x={16}
                        y={44}
                        fill={pin.isDanger ? "#B91C1C" : palette.paperTagMuted}
                        fontSize={12.5}
                        fontWeight={800}
                        letterSpacing={0.9}
                        fontFamily={V5_FONTS.mono}
                      >
                        {pin.tag}
                      </text>
                    )}
                  </g>
                </g>
              );
            });

            const routeTagNodes = routes.map((r, rIdx) => {
              if (!r.label || routeProgress <= 0.45) return null;
              const p1 = proj(r.from);
              const p2 = proj(r.to);
              if (!p1 || !p2) return null;
              const pVia = r.via ? proj(r.via) : [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 54];
              if (!pVia) return null;
              const strokeColor = r.color || palette.danger;
              const rw = Math.max(176, Math.ceil(r.label.length * 10.4 + 28));
              const rh = 32;
              const best = placeNonOverlapping(pVia[0], pVia[1], rw, rh);
              return (
                <g
                  key={`rtag-${rIdx}`}
                  opacity={interpolate(routeProgress, [0.45, 0.9], [0, 1], { extrapolateRight: "clamp" })}
                >
                  <line
                    x1={pVia[0]}
                    y1={pVia[1]}
                    x2={best.x + rw / 2}
                    y2={best.y + rh / 2}
                    stroke={strokeColor}
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    strokeOpacity={0.7}
                  />
                  <g transform={`translate(${best.x}, ${best.y}) rotate(-0.8)`} filter="url(#paper-tag-shadow)">
                    <rect x={0} y={0} width={rw} height={rh} rx={2} fill={palette.paperTagBg} />
                    <rect x={0} y={0} width={5} height={rh} fill={strokeColor} />
                    <text x={rw / 2 + 2} y={21} textAnchor="middle" fill={palette.paperTagText} fontSize={15} fontWeight={800} fontFamily={V5_FONTS.sans}>
                      {r.label}
                    </text>
                  </g>
                </g>
              );
            });

            return (
              <>
                {pinNodes}
                {routeTagNodes}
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
