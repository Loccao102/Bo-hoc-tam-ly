import React, { useMemo } from "react";
import { interpolate } from "remotion";
import { geoGraticule10, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas50m from "world-atlas/countries-50m.json";

const INK = "#1A1411";

type CountryFeature = {
  id?: string | number;
  properties?: { name?: string };
  geometry: any;
};

const COUNTRIES: CountryFeature[] = (() => {
  const topo = worldAtlas50m as any;
  const fc = feature(topo, topo.objects.countries) as any;
  return (fc?.features || []) as CountryFeature[];
})();

const GRATICULE = geoGraticule10();

const VN_RIVERS: Array<Array<[number, number]>> = [
  // Sông Hồng
  [[103.97, 22.5], [104.88, 21.72], [105.4, 21.31], [105.85, 21.03], [106.25, 20.62], [106.56, 20.28]],
  // Sông Cầu / Lục Đầu
  [[105.82, 22.15], [105.85, 21.59], [106.07, 21.22], [106.31, 21.11], [106.62, 20.99]],
  // Sông Bạch Đằng
  [[106.58, 21.01], [106.76, 20.93], [106.84, 20.84]],
  // Sông Mê Kông
  [[105.12, 10.9], [105.43, 10.38], [105.78, 10.04], [106.58, 9.68]],
];

const HOANG_SA: Array<[number, number]> = [
  [111.61, 16.53], [112.33, 16.84], [112.73, 16.65], [112.02, 16.32], [111.2, 16.05],
];

const TRUONG_SA: Array<[number, number]> = [
  [111.92, 8.64], [114.22, 10.38], [114.62, 9.88], [113.0, 10.2], [115.5, 10.7], [113.8, 8.95],
];

export type ToonAtlasPin = {
  label: string;
  lon: number;
  lat: number;
  isDanger?: boolean;
  dx?: number;
  dy?: number;
};

export interface ToonAtlasProps {
  region?: "vietnam" | "malacca" | "red_river" | "saigon";
  center?: [number, number];
  scale?: number;
  highlightIsoCodes?: string[];
  dangerIsoCodes?: string[];
  showVietnamIslands?: boolean;
  pins?: ToonAtlasPin[];
  route?: Array<[number, number]>;
  routeColor?: string;
  titleBadge?: string;
  sourceNote?: string;
  inset?: {
    title: string;
    center: [number, number];
    scale: number;
    pins: ToonAtlasPin[];
    route?: Array<[number, number]>;
  };
  width?: number;
  height?: number;
  progress?: number;
}

const REGION_DEFAULTS = {
  vietnam: { center: [108.8, 16.0] as [number, number], scale: 1520, tx: 0.44, ty: 0.51, highlight: ["704"], neighbors: ["116", "418", "156", "764", "104", "458", "608", "360", "096", "158"], seaLabel: "BIỂN ĐÔNG", islands: true },
  malacca: { center: [104.2, 9.6] as [number, number], scale: 1020, tx: 0.52, ty: 0.47, highlight: ["704"], neighbors: ["116", "418", "156", "764", "104", "458", "360", "702", "608", "096", "356", "158"], seaLabel: "BIỂN ĐÔNG", islands: true },
  red_river: { center: [106.15, 20.95] as [number, number], scale: 8200, tx: 0.48, ty: 0.52, highlight: ["704"], neighbors: ["156", "418"], seaLabel: "VỊNH BẮC BỘ", islands: false },
  saigon: { center: [106.5, 10.6] as [number, number], scale: 4200, tx: 0.46, ty: 0.5, highlight: ["704"], neighbors: ["116", "418"], seaLabel: "BIỂN ĐÔNG", islands: false },
};

const COMPASS = (x: number, y: number, r = 30) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle cx={0} cy={0} r={r} fill="#FFF8E7" stroke={INK} strokeWidth={3} opacity={0.94} />
    <circle cx={0} cy={0} r={r - 6} fill="none" stroke="#9C7A52" strokeWidth={1.2} strokeDasharray="3 3" />
    <polygon points={`0,${-r + 5} 6,0 0,${r - 5} -6,0`} fill="#B91C1C" stroke={INK} strokeWidth={1.3} />
    <polygon points={`${-r + 5},0 0,-6 ${r - 5},0 0,6`} fill="#FFF8E7" stroke={INK} strokeWidth={1.3} />
    <polygon points={`0,${-r + 5} 6,0 0,0`} fill="#DC2626" />
    <polygon points={`0,${r - 5} -6,0 0,0`} fill={INK} />
    <text x={0} y={-r - 5} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={13.5} fontWeight={900}>B</text>
  </g>
);

export const ToonAtlas: React.FC<ToonAtlasProps> = ({
  region = "vietnam",
  center,
  scale,
  highlightIsoCodes,
  dangerIsoCodes = [],
  showVietnamIslands,
  pins = [],
  route = [],
  routeColor = "#B91C1C",
  titleBadge = "BẢN ĐỒ ĐỊA LÝ THỰC (D3-GEO · 50M)",
  sourceNote = "Nguồn biên giới: Natural Earth / world-atlas",
  inset,
  width = 900,
  height = 680,
  progress = 1,
}) => {
  const def = REGION_DEFAULTS[region];
  const useCenter = center || def.center;
  const useScale = scale || def.scale;
  const hiCodes = highlightIsoCodes || def.highlight;
  const drawIslands = showVietnamIslands ?? def.islands;
  const drawProg = interpolate(progress, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const insetW = 356;
  const insetH = 236;
  const insetX = width - insetW - 24;
  const insetY = 24;

  const { mainPath, mainProj, insetPath, insetProj } = useMemo(() => {
    const mp = geoMercator()
      .center(useCenter)
      .scale(useScale)
      .translate([width * def.tx, height * def.ty]);
    const ip = inset
      ? geoMercator().center(inset.center).scale(inset.scale).translate([insetW / 2, insetH * 0.58])
      : null;
    return {
      mainPath: geoPath(mp),
      mainProj: mp,
      insetPath: ip ? geoPath(ip) : null,
      insetProj: ip,
    };
  }, [useCenter[0], useCenter[1], useScale, width, height, def.tx, def.ty, inset]);

  const drawCountries = useMemo(() => {
    const allowed = new Set([...hiCodes, ...dangerIsoCodes, ...def.neighbors]);
    return COUNTRIES.filter((c) => allowed.has(String(c.id)));
  }, [hiCodes.join(","), dangerIsoCodes.join(","), def.neighbors.join(",")]);

  const vnFeature = COUNTRIES.find((c) => String(c.id) === "704");
  const vnPathStr = vnFeature ? mainPath(vnFeature as any) || "" : "";
  const gratStr = mainPath(GRATICULE as any) || "";

  const mainRouteD =
    route.length >= 2
      ? mainPath({ type: "LineString", coordinates: route } as any) || ""
      : "";
  const insetRouteD =
    inset?.route && inset.route.length >= 2 && insetPath
      ? insetPath({ type: "LineString", coordinates: inset.route } as any) || ""
      : "";

  const hsCenter = mainProj([112.33, 16.45]) || [0, 0];
  const tsCenter = mainProj([114.1, 9.75]) || [0, 0];
  const seaPos = region === "malacca" ? mainProj([115.0, 11.95]) || [0, 0] : [hsCenter[0] + 2, hsCenter[1] + 148];
  const insetTarget = inset ? mainProj(inset.center) || [0, 0] : [0, 0];

  const dashOffset = (1 - drawProg) * 900;

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: "#6BA8C9",
        border: `6px solid ${INK}`,
        borderRadius: 28,
        boxShadow: "0 14px 0 rgba(26, 20, 17, 0.28)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id={`sea-${region}`} cx="56%" cy="54%" r="72%">
            <stop offset="0%" stopColor="#94C8E3" />
            <stop offset="65%" stopColor="#65A1C4" />
            <stop offset="100%" stopColor="#467E9F" />
          </radialGradient>
          <linearGradient id={`vn-${region}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7A2" />
            <stop offset="55%" stopColor="#F5C76A" />
            <stop offset="100%" stopColor="#E6A647" />
          </linearGradient>
          <filter id="ta-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="4" dy="6" stdDeviation="3" floodColor="#1E3A5F" floodOpacity="0.38" />
          </filter>
          <clipPath id="ta-inset-clip">
            <rect x={0} y={0} width={insetW} height={insetH} rx={18} />
          </clipPath>
        </defs>

        <rect x={0} y={0} width={width} height={height} fill={`url(#sea-${region})`} />
        <path d={gratStr} fill="none" stroke="rgba(255,250,235,0.22)" strokeWidth={1.1} strokeDasharray="4 4" />

        {/* Neighboring Countries */}
        {drawCountries
          .filter((c) => !hiCodes.includes(String(c.id)) && !dangerIsoCodes.includes(String(c.id)))
          .map((nf, i) => {
            const d = mainPath(nf as any);
            return d ? (
              <path key={i} d={d} fill="#DFD4BC" stroke="rgba(58,43,30,0.45)" strokeWidth={1.8} strokeLinejoin="round" />
            ) : null;
          })}

        {/* Danger-tinted countries (e.g., Chokepoint neighbor highlight) */}
        {drawCountries
          .filter((c) => dangerIsoCodes.includes(String(c.id)))
          .map((df, i) => {
            const d = mainPath(df as any);
            return d ? (
              <path key={i} d={d} fill="#FCA5A5" stroke="#991B1B" strokeWidth={2.4} strokeLinejoin="round" />
            ) : null;
          })}

        {/* Coastal bathymetry halo around highlighted country (Vietnam) */}
        {vnPathStr && hiCodes.includes("704") && (
          <>
            <path d={vnPathStr} fill="none" stroke="rgba(224,242,254,0.52)" strokeWidth={14} strokeLinejoin="round" />
            <path d={vnPathStr} fill="none" stroke="rgba(224,242,254,0.26)" strokeWidth={26} strokeLinejoin="round" />
            <path d={vnPathStr} fill={`url(#vn-${region})`} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" filter="url(#ta-shadow)" />
          </>
        )}

        {/* Rivers */}
        {VN_RIVERS.map((coords, i) => {
          const d = mainPath({ type: "LineString", coordinates: coords } as any);
          return d ? (
            <path key={i} d={d} fill="none" stroke="#2F80B8" strokeWidth={i === 0 || i === 3 ? 2.5 : 1.8} strokeLinecap="round" opacity={0.8} />
          ) : null;
        })}

        {/* Sea Label */}
        <text
          x={seaPos[0]}
          y={seaPos[1]}
          textAnchor="middle"
          fill="rgba(255,252,240,0.78)"
          fontFamily="Noto Serif, serif"
          fontStyle="italic"
          fontSize={region === "malacca" ? 20 : 22}
          fontWeight={700}
          letterSpacing={4}
        >
          {def.seaLabel}
        </text>

        {/* Main route animation (shipping lane / marching route) */}
        {mainRouteD && (
          <>
            <path d={mainRouteD} fill="none" stroke="#FEF08A" strokeWidth={10} strokeLinecap="round" opacity={0.5} strokeDasharray="900" strokeDashoffset={dashOffset} />
            <path d={mainRouteD} fill="none" stroke={routeColor} strokeWidth={5.5} strokeLinecap="round" strokeDasharray="900" strokeDashoffset={dashOffset} />
          </>
        )}

        {/* Hoàng Sa & Trường Sa (Always accurate & visible on Vietnam / Malacca!) */}
        {drawIslands && (
          <>
            <g>
              {HOANG_SA.map(([lon, lat], i) => {
                const [px, py] = mainProj([lon, lat]) || [0, 0];
                return <circle key={i} cx={px} cy={py} r={4} fill="#F59E0B" stroke={INK} strokeWidth={1.8} />;
              })}
              <rect x={hsCenter[0] - 80} y={hsCenter[1] + 20} width={160} height={36} rx={10} fill="rgba(255,248,231,0.92)" stroke={INK} strokeWidth={2} />
              <text x={hsCenter[0]} y={hsCenter[1] + 36} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={11.5} fontWeight={900}>Quần đảo Hoàng Sa</text>
              <text x={hsCenter[0]} y={hsCenter[1] + 50} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={10} fontWeight={800}>(Việt Nam)</text>
            </g>
            <g>
              {TRUONG_SA.map(([lon, lat], i) => {
                const [px, py] = mainProj([lon, lat]) || [0, 0];
                return <circle key={i} cx={px} cy={py} r={3.6} fill="#F59E0B" stroke={INK} strokeWidth={1.8} />;
              })}
              <rect x={tsCenter[0] - 80} y={tsCenter[1] + 24} width={160} height={36} rx={10} fill="rgba(255,248,231,0.92)" stroke={INK} strokeWidth={2} />
              <text x={tsCenter[0]} y={tsCenter[1] + 40} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={11.5} fontWeight={900}>Quần đảo Trường Sa</text>
              <text x={tsCenter[0]} y={tsCenter[1] + 54} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={10} fontWeight={800}>(Việt Nam)</text>
            </g>
          </>
        )}

        {/* Main pins */}
        {pins.map((pin, idx) => {
          const [px, py] = mainProj([pin.lon, pin.lat]) || [0, 0];
          const w = Math.max(92, pin.label.length * 8.2 + 24);
          const lx = px + (pin.dx ?? -w / 2);
          const ly = py + (pin.dy ?? -38);
          return (
            <g key={idx}>
              <circle cx={px} cy={py} r={pin.isDanger ? 9.5 : 7.5} fill={pin.isDanger ? "#DC2626" : "#F59E0B"} stroke="#FFFDF7" strokeWidth={2.5} />
              <rect x={lx} y={ly} width={w} height={26} rx={8} fill={pin.isDanger ? "#B91C1C" : "#FFFDF7"} stroke={INK} strokeWidth={2.2} />
              <text x={lx + w / 2} y={ly + 17.5} textAnchor="middle" fill={pin.isDanger ? "#FEF08A" : INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={12} fontWeight={900}>
                {pin.label}
              </text>
            </g>
          );
        })}

        {/* Optional Zoomed Inset Box */}
        {inset && insetPath && insetProj && (
          <>
            <circle cx={insetTarget[0]} cy={insetTarget[1]} r={34} fill="rgba(220,38,38,0.14)" stroke="#DC2626" strokeWidth={3} strokeDasharray="6 5" />
            <line x1={insetTarget[0] + 30} y1={insetTarget[1] - 14} x2={insetX} y2={insetY + insetH * 0.45} stroke="#DC2626" strokeWidth={3} strokeDasharray="6 5" />
            <g transform={`translate(${insetX}, ${insetY})`}>
              <rect x={5} y={7} width={insetW} height={insetH} rx={18} fill="rgba(26,20,17,0.3)" />
              <g clipPath="url(#ta-inset-clip)">
                <rect x={0} y={0} width={insetW} height={insetH} fill="#88C0DD" />
                {vnFeature && <path d={insetPath(vnFeature as any) || ""} fill="#FCE7A2" stroke={INK} strokeWidth={2.4} />}
                {VN_RIVERS.slice(0, 3).map((coords, i) => {
                  const d = insetPath({ type: "LineString", coordinates: coords } as any);
                  return d ? <path key={i} d={d} fill="none" stroke="#2D7DB5" strokeWidth={i === 0 ? 7 : 4.5} strokeLinecap="round" opacity={0.85} /> : null;
                })}
                {insetRouteD && (
                  <path d={insetRouteD} fill="none" stroke={routeColor} strokeWidth={5.5} strokeLinecap="round" strokeDasharray="400" strokeDashoffset={(1 - drawProg) * 400} />
                )}
                {inset.pins.map((pin, idx) => {
                  const [px, py] = insetProj([pin.lon, pin.lat]) || [0, 0];
                  const w = Math.max(84, pin.label.length * 7.8 + 22);
                  const lx = px + (pin.dx ?? -w / 2);
                  const ly = py + (pin.dy ?? 14);
                  return (
                    <g key={idx}>
                      <circle cx={px} cy={py} r={pin.isDanger ? 9 : 7.5} fill={pin.isDanger ? "#DC2626" : "#F59E0B"} stroke="#FFFDF7" strokeWidth={2.2} />
                      <rect x={lx} y={ly} width={w} height={24} rx={7} fill={pin.isDanger ? "#B91C1C" : INK} stroke="#FFFDF7" strokeWidth={1.6} />
                      <text x={lx + w / 2} y={ly + 16} textAnchor="middle" fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif" fontSize={11} fontWeight={900}>
                        {pin.label}
                      </text>
                    </g>
                  );
                })}
                {/* Header strip drawn LAST so zero overlaps! */}
                <rect x={0} y={0} width={insetW} height={38} fill={INK} />
                <text x={insetW / 2} y={24} textAnchor="middle" fill="#FCD34D" fontFamily="Be Vietnam Pro, sans-serif" fontSize={13.5} fontWeight={900}>
                  {inset.title}
                </text>
              </g>
              <rect x={0} y={0} width={insetW} height={insetH} rx={18} fill="none" stroke={INK} strokeWidth={4.5} />
            </g>
          </>
        )}

        {COMPASS(62, 70, 30)}

        <g transform={`translate(22, ${height - 74})`}>
          <rect x={0} y={0} width={316} height={52} rx={16} fill={INK} opacity={0.93} />
          <text x={158} y={23} textAnchor="middle" fill="#FCD34D" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
            {titleBadge}
          </text>
          <text x={158} y={41} textAnchor="middle" fill="#FFFDF7" fontFamily="Be Vietnam Pro, sans-serif" fontSize={11} fontWeight={700}>
            {sourceNote}
          </text>
        </g>
      </svg>
    </div>
  );
};
