import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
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
  from: [number, number]; // [lon, lat]
  via?: [number, number]; // [lon, lat]
  to: [number, number]; // [lon, lat]
  label?: string;
  color?: string;
  dashed?: boolean;
  movingIcon?: "arrow" | "ship" | "army" | "dot";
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
  showVietnamIslands?: boolean;
  showVietnamRivers?: boolean;
  compact?: boolean;
}

const PRESET_STYLES = {
  parchment: {
    ocean: "#D9CEB8",
    land: "#EFE7D6",
    landStroke: "#6B6254",
    river: "#5B8FA8",
    highlight: "#D97706",
    danger: "#DC2626",
    graticule: "rgba(28, 25, 23, 0.14)",
    frameBg: "#E8E1D5",
    frameBorder: "#C5B9A0",
    headerText: "#1C1917",
    kicker: "#DC2626",
    pillBg: "rgba(24, 21, 19, 0.92)",
    pillText: "#F5EFE6",
  },
  dark_intel: {
    ocean: "#0C131D",
    land: "#1D2838",
    landStroke: "#475569",
    river: "#38BDF8",
    highlight: "#0EA5E9",
    danger: "#EF4444",
    graticule: "rgba(148, 163, 184, 0.12)",
    frameBg: "#111827",
    frameBorder: "rgba(56, 189, 248, 0.35)",
    headerText: "#F8FAFC",
    kicker: "#38BDF8",
    pillBg: "rgba(11, 17, 32, 0.92)",
    pillText: "#F8FAFC",
  },
  lacquer_history: {
    ocean: "#132029",
    land: "#33261B",
    landStroke: "#B45309",
    river: "#38BDF8",
    highlight: "#D97706",
    danger: "#DC2626",
    graticule: "rgba(217, 119, 6, 0.14)",
    frameBg: "#201812",
    frameBorder: "rgba(217, 119, 6, 0.45)",
    headerText: "#FEF3C7",
    kicker: "#F59E0B",
    pillBg: "rgba(23, 18, 14, 0.94)",
    pillText: "#FEF3C7",
  },
  ocean_vn: {
    ocean: "#0C2233",
    land: "#1E3A52",
    landStroke: "#38BDF8",
    river: "#7DD3FC",
    highlight: "#0EA5E9",
    danger: "#F43F5E",
    graticule: "rgba(56, 189, 248, 0.14)",
    frameBg: "#0B1622",
    frameBorder: "rgba(56, 189, 248, 0.32)",
    headerText: "#F8FAFC",
    kicker: "#38BDF8",
    pillBg: "rgba(11, 22, 34, 0.92)",
    pillText: "#F8FAFC",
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

/** High-precision strategic waterways for Vietnam geography & military history */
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

export const GeoMapV5: React.FC<GeoMapV5Props> = ({
  stylePreset = "parchment",
  projection = "mercator",
  regionTitle = "STRATEGIC CARTOGRAPHIC SURVEY",
  subtitle = "NATURAL EARTH 50M PROJECTION",
  fromCenter,
  center,
  fromScale,
  scale,
  highlightIsoCodes = [],
  dangerIsoCodes = [],
  pins = [],
  routes = [],
  showVietnamIslands = false,
  showVietnamRivers = true,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = PRESET_STYLES[stylePreset];

  const isVietnam = projection === "vietnam";
  const targetCenter: [number, number] = center || (isVietnam ? [107.8, 16.2] : [33.7, 21.8]);
  const startCenter: [number, number] = fromCenter || [targetCenter[0] - 7, targetCenter[1] + 3.5];
  const targetScale = scale || (isVietnam ? 1950 : projection === "orthographic" ? 390 : 780);
  const startScale = fromScale || targetScale * 0.74;

  const camSpring = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 24, stiffness: 42 },
  });

  const curLon = interpolate(camSpring, [0, 1], [startCenter[0], targetCenter[0]]);
  const curLat = interpolate(camSpring, [0, 1], [startCenter[1], targetCenter[1]]);
  const curScale = interpolate(camSpring, [0, 1], [startScale, targetScale]);

  const W = 900;
  const H = compact ? 760 : 620;

  const { proj, pathGen } = useMemo(() => {
    const p =
      projection === "orthographic"
        ? geoOrthographic()
            .scale(curScale)
            .translate([W / 2, H / 2])
            .rotate([-curLon, -curLat, 0])
            .clipAngle(90)
        : geoMercator()
            .center([curLon, curLat])
            .scale(curScale)
            .translate([W / 2, H / 2]);
    return { proj: p, pathGen: geoPath(p) };
  }, [projection, curLon, curLat, curScale, W, H]);

  const highlightSet = useMemo(() => new Set(highlightIsoCodes.map((c) => String(c).padStart(3, "0"))), [highlightIsoCodes]);
  const dangerSet = useMemo(() => new Set(dangerIsoCodes.map((c) => String(c).padStart(3, "0"))), [dangerIsoCodes]);

  const routeProgress = interpolate(frame, [8, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 1 + Math.sin(frame * 0.16) * 0.28;
  const highlightPulse = 0.54 + Math.sin(frame * 0.1) * 0.1;

  const shouldShowVnIslands = showVietnamIslands || isVietnam || highlightSet.has("704");
  const shouldShowVnRivers = showVietnamRivers && (isVietnam || highlightSet.has("704"));
  const showHeader = Boolean(regionTitle || subtitle);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: palette.frameBg,
        border: `2px solid ${palette.frameBorder}`,
        borderRadius: 14,
        padding: showHeader ? (compact ? 14 : 18) : 0,
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
        position: "relative",
        overflow: "hidden",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {showHeader && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1.5px solid ${palette.frameBorder}`,
            paddingBottom: 8,
            marginBottom: 10,
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2.2, color: palette.kicker, textTransform: "uppercase" }}>
              {subtitle}
            </div>
            <div
              style={{
                fontSize: compact ? 21 : 25,
                fontFamily: stylePreset === "lacquer_history" ? V5_FONTS.serifHistory : V5_FONTS.serifEditorial,
                fontWeight: 900,
                color: palette.headerText,
                marginTop: 2,
              }}
            >
              {regionTitle}
            </div>
          </div>
          <div
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              border: `1px solid ${palette.frameBorder}`,
              backgroundColor: palette.pillBg,
              color: palette.pillText,
              fontFamily: V5_FONTS.mono,
              fontSize: 11.5,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {curLat >= 0 ? `${curLat.toFixed(2)}°N` : `${Math.abs(curLat).toFixed(2)}°S`} ·{" "}
            {curLon >= 0 ? `${curLon.toFixed(2)}°E` : `${Math.abs(curLon).toFixed(2)}°W`}
          </div>
        </div>
      )}

      <div style={{ flex: 1, position: "relative", borderRadius: showHeader ? 10 : 0, overflow: "hidden", border: showHeader ? `1px solid ${palette.frameBorder}` : "none" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <radialGradient id={`globe-shade-${stylePreset}`} cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
            </radialGradient>
            <filter id="geo-glow-v6" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x={0} y={0} width={W} height={H} fill={palette.ocean} />

          {projection === "orthographic" && (
            <circle cx={W / 2} cy={H / 2} r={curScale} fill={palette.ocean} stroke={palette.frameBorder} strokeWidth={2} />
          )}

          <path d={pathGen(GRATICULE) || ""} fill="none" stroke={palette.graticule} strokeWidth={1} />

          {/* Natural Earth 50m Countries */}
          <g>
            {WORLD_COUNTRIES_50M.map((country, idx) => {
              const iso = String(country.id ?? "").padStart(3, "0");
              const d = pathGen(country as any);
              if (!d) return null;
              const isDanger = dangerSet.has(iso);
              const isHighlighted = highlightSet.has(iso);
              const fill = isDanger ? palette.danger : isHighlighted ? palette.highlight : palette.land;
              const fillOpacity = isDanger ? highlightPulse : isHighlighted ? highlightPulse : 1;

              return (
                <path
                  key={`${iso}-${idx}`}
                  d={d}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke={isDanger || isHighlighted ? "#FFFFFF" : palette.landStroke}
                  strokeWidth={isDanger || isHighlighted ? 1.8 : 0.85}
                  strokeLinejoin="round"
                />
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
                  strokeWidth={curScale > 3000 ? 3.2 : 2}
                  strokeOpacity={0.68}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

          {/* Sovereign Vietnam Archipelagos */}
          {shouldShowVnIslands &&
            VIETNAM_ARCHIPELAGOS.map((isl) => {
              const pt = proj([isl.lon, isl.lat]);
              if (!pt) return null;
              return (
                <g key={isl.name} transform={`translate(${pt[0]}, ${pt[1]})`}>
                  <circle cx={0} cy={0} r={4.5} fill={palette.highlight} stroke="#FFFFFF" strokeWidth={1.4} />
                  <circle cx={9} cy={5} r={3} fill={palette.highlight} opacity={0.85} />
                  <text
                    x={0}
                    y={20}
                    textAnchor="middle"
                    fill={palette.pillText}
                    fontSize={12}
                    fontWeight={800}
                    style={{ textShadow: "0 1px 4px rgba(0,0,0,0.85)" }}
                  >
                    {isl.name}
                  </text>
                </g>
              );
            })}

          {/* Tangent-Rotated Animated Routes powered by @remotion/paths */}
          {routes.map((r, idx) => {
            const p1 = proj(r.from);
            const p2 = proj(r.to);
            if (!p1 || !p2) return null;
            const pVia = r.via ? proj(r.via) : [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 42];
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
                  stroke={strokeColor}
                  strokeWidth={4.6}
                  strokeLinecap="round"
                  strokeDasharray={r.dashed ? "10 8" : evolved.strokeDasharray}
                  strokeDashoffset={r.dashed ? (1 - routeProgress) * 160 : evolved.strokeDashoffset}
                  filter="url(#geo-glow-v6)"
                />
                {routeProgress > 0.04 && (
                  <g transform={`translate(${headPt.x}, ${headPt.y}) rotate(${angleDeg})`}>
                    <polygon points="11,0 -7,-7 -4,0 -7,7" fill={strokeColor} stroke="#FFFFFF" strokeWidth={1.6} />
                  </g>
                )}
                {r.label && routeProgress > 0.5 && (
                  <g transform={`translate(${pVia[0]}, ${pVia[1] - 18})`} opacity={interpolate(routeProgress, [0.5, 1], [0, 1])}>
                    <rect
                      x={-Math.max(74, r.label.length * 4.3)}
                      y={-14}
                      width={Math.max(148, r.label.length * 8.6)}
                      height={24}
                      rx={5}
                      fill={palette.pillBg}
                      stroke={strokeColor}
                      strokeWidth={1.3}
                    />
                    <text x={0} y={2} textAnchor="middle" fill={palette.pillText} fontSize={12} fontWeight={800}>
                      {r.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Location Pins */}
          {pins.map((pin, idx) => {
            const pt = proj([pin.lon, pin.lat]);
            if (!pt) return null;
            const pop = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 115 } });
            const col = pin.isDanger ? palette.danger : palette.highlight;
            const boxW = Math.max(118, pin.label.length * 8.4 + 22);

            return (
              <g key={`${pin.label}-${idx}`} transform={`translate(${pt[0]}, ${pt[1]})`} opacity={pop}>
                <circle cx={0} cy={0} r={18 * pulse} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={1.5} />
                <circle cx={0} cy={0} r={7} fill={col} stroke="#FFFFFF" strokeWidth={2.2} />
                <g transform="translate(14, -20)">
                  <rect x={0} y={0} width={boxW} height={pin.tag ? 38 : 24} rx={5} fill={palette.pillBg} stroke={col} strokeWidth={1.4} />
                  <text x={9} y={16} fill={palette.pillText} fontSize={13} fontWeight={800}>
                    {pin.label}
                  </text>
                  {pin.tag && (
                    <text x={9} y={31} fill={pin.isDanger ? "#FCA5A5" : "#FCD34D"} fontSize={10.5} fontWeight={800}>
                      {pin.tag}
                    </text>
                  )}
                </g>
              </g>
            );
          })}

          {projection === "orthographic" && (
            <circle cx={W / 2} cy={H / 2} r={curScale} fill={`url(#globe-shade-${stylePreset})`} pointerEvents="none" />
          )}
        </svg>
      </div>
    </div>
  );
};
