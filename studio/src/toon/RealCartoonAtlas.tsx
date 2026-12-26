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

const RIVERS: Array<{ coords: Array<[number, number]> }> = [
  // Sông Hồng
  {
    coords: [
      [103.97, 22.5],
      [104.88, 21.72],
      [105.4, 21.31],
      [105.85, 21.03],
      [106.25, 20.62],
      [106.56, 20.28],
    ],
  },
  // Sông Cầu / Lục Đầu
  {
    coords: [
      [105.82, 22.15],
      [105.85, 21.59],
      [106.07, 21.22],
      [106.31, 21.11],
      [106.62, 20.99],
    ],
  },
  // Sông Bạch Đằng
  {
    coords: [
      [106.58, 21.01],
      [106.76, 20.93],
      [106.84, 20.84],
    ],
  },
  // Sông Mê Kông
  {
    coords: [
      [105.12, 10.9],
      [105.43, 10.38],
      [105.78, 10.04],
      [106.58, 9.68],
    ],
  },
];

// Accurate real-world coordinates for both Archipelagos
const HOANG_SA: Array<[number, number]> = [
  [111.61, 16.53],
  [112.33, 16.84],
  [112.73, 16.65],
  [112.02, 16.32],
  [111.2, 16.05],
];

const TRUONG_SA: Array<[number, number]> = [
  [111.92, 8.64],
  [114.22, 10.38],
  [114.62, 9.88],
  [113.0, 10.2],
  [115.5, 10.7],
  [113.8, 8.95],
];

const COMPASS_ROSE = (x: number, y: number, r = 34) => (
  <g transform={`translate(${x}, ${y})`}>
    <circle cx={0} cy={0} r={r} fill="#FFF8E7" stroke={INK} strokeWidth={3} opacity={0.94} />
    <circle cx={0} cy={0} r={r - 6} fill="none" stroke="#9C7A52" strokeWidth={1.2} strokeDasharray="3 3" />
    {/* Cardinal needle */}
    <polygon points={`0,${-r + 5} 6,0 0,${r - 5} -6,0`} fill="#B91C1C" stroke={INK} strokeWidth={1.4} />
    <polygon points={`${-r + 5},0 0,-6 ${r - 5},0 0,6`} fill="#FFF8E7" stroke={INK} strokeWidth={1.4} />
    <polygon points={`0,${-r + 5} 6,0 0,0`} fill="#DC2626" />
    <polygon points={`0,${r - 5} -6,0 0,0`} fill={INK} />
    <text x={0} y={-r - 6} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900}>
      B
    </text>
  </g>
);

export const RealCartoonAtlas: React.FC<{
  width?: number;
  height?: number;
  mode: "binh_than" | "campaign_1285";
  progress: number;
}> = ({ width = 900, height = 700, mode, progress }) => {
  const drawProg = interpolate(progress, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Main real geographic Mercator projection of Vietnam + Biển Đông
  const { mainPath, mainProj, insetPath, insetProj } = useMemo(() => {
    const mp = geoMercator()
      .center([108.8, 16.0])
      .scale(1520)
      .translate([width * 0.44, height * 0.51]);
    const mPath = geoPath(mp);

    // Zoomed Northern Red River Delta tactical inset (calibrated so ALL pins stay centered below header!)
    const ip =
      mode === "binh_than"
        ? geoMercator().center([106.08, 21.07]).scale(19000).translate([179, 138])
        : geoMercator().center([105.94, 20.88]).scale(22000).translate([179, 138]);
    const iPath = geoPath(ip);

    return { mainPath: mPath, mainProj: mp, insetPath: iPath, insetProj: ip };
  }, [width, height, mode]);

  // Split countries into Vietnam vs neighbors for instant visual hierarchy
  const vietnamFeature = COUNTRIES.find((c) => String(c.id) === "704");
  const neighborFeatures = useMemo(
    () =>
      COUNTRIES.filter((c) => {
        const id = String(c.id);
        return id !== "704" && ["116", "418", "156", "764", "104", "458", "608", "360", "096", "158"].includes(id);
      }),
    []
  );

  const vnPathStr = vietnamFeature ? mainPath(vietnamFeature as any) || "" : "";
  const gratStr = mainPath(GRATICULE as any) || "";

  // Projected anchor points
  const hsCenter = mainProj([112.33, 16.45]) || [0, 0];
  const tsCenter = mainProj([114.1, 9.75]) || [0, 0];
  const northFocus = mainProj([106.08, 20.95]) || [0, 0];
  const hnMain = mainProj([105.85, 21.03]) || [0, 0];

  // Zoomed inset tactical points
  const iThangLong = insetProj([105.85, 21.03]) || [0, 0];
  const iBinhThan = insetProj([106.32, 21.13]) || [0, 0];
  const iHamTu = insetProj([105.95, 20.80]) || [0, 0];
  const iChuongDuong = insetProj([105.91, 20.86]) || [0, 0];
  const iTayKet = insetProj([105.99, 20.72]) || [0, 0];

  const insetX = width - 384;
  const insetY = 26;
  const insetW = 358;
  const insetH = 238;

  // Animated route path length
  const btRoute = `M ${iThangLong[0].toFixed(1)} ${iThangLong[1].toFixed(1)} Q ${((iThangLong[0] + iBinhThan[0]) / 2 + 4).toFixed(1)} ${(iThangLong[1] - 32).toFixed(1)} ${iBinhThan[0].toFixed(1)} ${iBinhThan[1].toFixed(1)}`;
  const campRoute = `M ${iTayKet[0].toFixed(1)} ${iTayKet[1].toFixed(1)} Q ${iHamTu[0].toFixed(1)} ${iHamTu[1].toFixed(1)} ${iChuongDuong[0].toFixed(1)} ${iChuongDuong[1].toFixed(1)} T ${iThangLong[0].toFixed(1)} ${iThangLong[1].toFixed(1)}`;

  const dashOffset = (1 - drawProg) * 280;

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
          <radialGradient id="atlas-sea" cx="56%" cy="54%" r="72%">
            <stop offset="0%" stopColor="#94C8E3" />
            <stop offset="65%" stopColor="#65A1C4" />
            <stop offset="100%" stopColor="#467E9F" />
          </radialGradient>
          <linearGradient id="vn-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7A2" />
            <stop offset="55%" stopColor="#F5C76A" />
            <stop offset="100%" stopColor="#E6A647" />
          </linearGradient>
          <filter id="vn-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="4" dy="6" stdDeviation="3" floodColor="#1E3A5F" floodOpacity="0.4" />
          </filter>
          <clipPath id="inset-clip">
            <rect x={0} y={0} width={insetW} height={insetH} rx={18} />
          </clipPath>
        </defs>

        {/* Illustrated Deep-Coastal Ocean */}
        <rect x={0} y={0} width={width} height={height} fill="url(#atlas-sea)" />

        {/* Soft vintage graticule grid */}
        <path d={gratStr} fill="none" stroke="rgba(255, 250, 235, 0.22)" strokeWidth={1.1} strokeDasharray="4 4" />

        {/* Neighboring countries (muted warm parchment) */}
        {neighborFeatures.map((nf, i) => {
          const d = mainPath(nf as any);
          if (!d) return null;
          return (
            <path
              key={String(nf.id || i)}
              d={d}
              fill="#DFD4BC"
              stroke="rgba(58, 43, 30, 0.45)"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          );
        })}

        {/* Bathymetry coastal halo around Vietnam */}
        {vnPathStr && (
          <>
            <path d={vnPathStr} fill="none" stroke="rgba(224, 242, 254, 0.55)" strokeWidth={16} strokeLinejoin="round" />
            <path d={vnPathStr} fill="none" stroke="rgba(224, 242, 254, 0.3)" strokeWidth={28} strokeLinejoin="round" />
          </>
        )}

        {/* VIETNAM (ISO 704) — Real high-accuracy border with bold ink cartoon outline! */}
        {vnPathStr && (
          <path
            d={vnPathStr}
            fill="url(#vn-land)"
            stroke={INK}
            strokeWidth={3.6}
            strokeLinejoin="round"
            filter="url(#vn-shadow)"
          />
        )}

        {/* Major Vietnamese rivers projected accurately */}
        {RIVERS.map((rv, i) => {
          const d = mainPath({ type: "LineString", coordinates: rv.coords } as any);
          if (!d) return null;
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#2F80B8"
              strokeWidth={i === 0 || i === 3 ? 2.6 : 1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.78}
            />
          );
        })}

        {/* Sea Label (cleanly centered in open East Sea!) */}
        <text
          x={hsCenter[0] + 2}
          y={hsCenter[1] + 148}
          textAnchor="middle"
          fill="rgba(255,252,240,0.78)"
          fontFamily="Noto Serif, serif"
          fontStyle="italic"
          fontSize={22}
          fontWeight={700}
          letterSpacing={4}
        >
          BIỂN ĐÔNG
        </text>

        {/* Subtle Neighbor Country Labels */}
        {[
          { txt: "TRUNG QUỐC", lon: 109.2, lat: 23.0 },
          { txt: "LÀO", lon: 102.6, lat: 18.6 },
          { txt: "CAMPUCHIA", lon: 104.8, lat: 12.6 },
        ].map((lb) => {
          const p = mainProj([lb.lon, lb.lat]) || [0, 0];
          return (
            <text
              key={lb.txt}
              x={p[0]}
              y={p[1]}
              textAnchor="middle"
              fill="#6B5A45"
              fontFamily="Be Vietnam Pro, sans-serif"
              fontSize={12.5}
              fontWeight={800}
              letterSpacing={1.4}
              opacity={0.8}
            >
              {lb.txt}
            </text>
          );
        })}

        {/* QUẦN ĐẢO HOÀNG SA (Accurate projected coordinates!) */}
        <g>
          {HOANG_SA.map(([lon, lat], i) => {
            const [px, py] = mainProj([lon, lat]) || [0, 0];
            return <circle key={i} cx={px} cy={py} r={4.2} fill="#F59E0B" stroke={INK} strokeWidth={2} />;
          })}
          <rect x={hsCenter[0] - 86} y={hsCenter[1] + 22} width={172} height={40} rx={12} fill="rgba(255,248,231,0.92)" stroke={INK} strokeWidth={2.2} />
          <text x={hsCenter[0]} y={hsCenter[1] + 39} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
            Quần đảo Hoàng Sa
          </text>
          <text x={hsCenter[0]} y={hsCenter[1] + 55} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={10.5} fontWeight={800}>
            (Việt Nam)
          </text>
        </g>

        {/* QUẦN ĐẢO TRƯỜNG SA (Accurate projected coordinates!) */}
        <g>
          {TRUONG_SA.map(([lon, lat], i) => {
            const [px, py] = mainProj([lon, lat]) || [0, 0];
            return <circle key={i} cx={px} cy={py} r={3.8} fill="#F59E0B" stroke={INK} strokeWidth={1.9} />;
          })}
          <rect x={tsCenter[0] - 86} y={tsCenter[1] + 32} width={172} height={40} rx={12} fill="rgba(255,248,231,0.92)" stroke={INK} strokeWidth={2.2} />
          <text x={tsCenter[0]} y={tsCenter[1] + 49} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
            Quần đảo Trường Sa
          </text>
          <text x={tsCenter[0]} y={tsCenter[1] + 65} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={10.5} fontWeight={800}>
            (Việt Nam)
          </text>
        </g>

        {/* Thăng Long capital star on main map */}
        <circle cx={hnMain[0]} cy={hnMain[1]} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.2} />

        {/* Dashed zoom spotlight ring over Northern Delta */}
        <circle cx={northFocus[0]} cy={northFocus[1]} r={38} fill="rgba(220, 38, 38, 0.14)" stroke="#DC2626" strokeWidth={3.2} strokeDasharray="7 5" />
        <line x1={northFocus[0] + 34} y1={northFocus[1] - 16} x2={insetX} y2={insetY + insetH * 0.45} stroke="#DC2626" strokeWidth={3.2} strokeDasharray="6 5" />

        {/* ZOOMED REAL GEOGRAPHIC INSET BOX (Northern Red River Delta) */}
        <g transform={`translate(${insetX}, ${insetY})`}>
          {/* Shadow */}
          <rect x={5} y={7} width={insetW} height={insetH} rx={18} fill="rgba(26,20,17,0.3)" />
          <g clipPath="url(#inset-clip)">
            <rect x={0} y={0} width={insetW} height={insetH} fill="#88C0DD" />
            {vietnamFeature && (
              <path d={insetPath(vietnamFeature as any) || ""} fill="#FCE7A2" stroke={INK} strokeWidth={2.5} />
            )}
            {/* Neighboring coastline in inset */}
            {neighborFeatures.map((nf, idx) => {
              const d = insetPath(nf as any);
              if (!d) return null;
              return <path key={idx} d={d} fill="#DDD1B7" stroke="rgba(58,43,30,0.4)" strokeWidth={1.5} />;
            })}
            {/* Real Red River, Cầu River, Bạch Đằng in inset */}
            {RIVERS.slice(0, 3).map((rv, i) => {
              const d = insetPath({ type: "LineString", coordinates: rv.coords } as any);
              if (!d) return null;
              return <path key={i} d={d} fill="none" stroke="#2D7DB5" strokeWidth={i === 0 ? 7.5 : 5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
            })}

            {/* Tactical Route + Pins */}
            {mode === "binh_than" ? (
              <>
                <path
                  d={btRoute}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeDasharray="280"
                  strokeDashoffset={dashOffset}
                />
                {/* Thăng Long */}
                <circle cx={iThangLong[0]} cy={iThangLong[1]} r={8.5} fill="#F59E0B" stroke={INK} strokeWidth={3} />
                <rect x={iThangLong[0] - 58} y={iThangLong[1] + 15} width={116} height={26} rx={8} fill="#FFFDF7" stroke={INK} strokeWidth={2.2} />
                <text x={iThangLong[0]} y={iThangLong[1] + 33} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
                  Thăng Long
                </text>
                {/* Bến Bình Than */}
                <circle cx={iBinhThan[0]} cy={iBinhThan[1]} r={10.5} fill="#DC2626" stroke="#FEF08A" strokeWidth={3} />
                <rect x={iBinhThan[0] - 74} y={iBinhThan[1] + 16} width={144} height={28} rx={9} fill="#B91C1C" stroke={INK} strokeWidth={2.2} />
                <text x={iBinhThan[0] - 2} y={iBinhThan[1] + 35} textAnchor="middle" fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
                  Bến Bình Than ★
                </text>
              </>
            ) : (
              <>
                <path
                  d={campRoute}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="280"
                  strokeDashoffset={dashOffset}
                />
                {[
                  { pt: iThangLong, label: "THĂNG LONG", lx: iThangLong[0] + 16, ly: iThangLong[1] - 11, w: 108, bg: INK },
                  { pt: iChuongDuong, label: "CHƯƠNG DƯƠNG", lx: iChuongDuong[0] - 134, ly: iChuongDuong[1] - 11, w: 120, bg: "#B91C1C" },
                  { pt: iHamTu, label: "HÀM TỬ", lx: iHamTu[0] + 16, ly: iHamTu[1] - 11, w: 84, bg: "#B91C1C" },
                  { pt: iTayKet, label: "TÂY KẾT", lx: iTayKet[0] + 16, ly: iTayKet[1] - 11, w: 84, bg: "#B91C1C" },
                ].map((m, idx) => (
                  <g key={idx}>
                    <circle cx={m.pt[0]} cy={m.pt[1]} r={idx === 0 ? 8.5 : 7.5} fill={idx === 0 ? "#F59E0B" : "#DC2626"} stroke="#FFFFFF" strokeWidth={2.2} />
                    <rect x={m.lx} y={m.ly} width={m.w} height={22} rx={6} fill={m.bg} stroke="#FFFDF7" strokeWidth={1.6} />
                    <text
                      x={m.lx + m.w / 2}
                      y={m.ly + 15}
                      textAnchor="middle"
                      fill="#FEF08A"
                      fontFamily="Be Vietnam Pro, sans-serif"
                      fontSize={10.5}
                      fontWeight={900}
                    >
                      {m.label}
                    </text>
                  </g>
                ))}
              </>
            )}

            {/* Inset Top Header Strip rendered LAST so no pin ever overlaps the title! */}
            <rect x={0} y={0} width={insetW} height={38} fill={INK} />
            <text x={insetW / 2} y={25} textAnchor="middle" fill="#FCD34D" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900} letterSpacing={0.8}>
              {mode === "binh_than" ? "CẬN CẢNH · BẾN BÌNH THAN (1282)" : "CẬN CẢNH · PHẢN CÔNG SÔNG HỒNG (1285)"}
            </text>
          </g>
          {/* Crisp Outer Frame */}
          <rect x={0} y={0} width={insetW} height={insetH} rx={18} fill="none" stroke={INK} strokeWidth={4.5} />
        </g>

        {/* Compass Rose */}
        {COMPASS_ROSE(64, 72, 32)}

        {/* Scale / Legend Pill bottom-left */}
        <g transform={`translate(22, ${height - 76})`}>
          <rect x={0} y={0} width={316} height={54} rx={16} fill={INK} opacity={0.93} />
          <text x={158} y={24} textAnchor="middle" fill="#FCD34D" fontFamily="Be Vietnam Pro, sans-serif" fontSize={13} fontWeight={900} letterSpacing={0.6}>
            BẢN ĐỒ ĐỊA LÝ THỰC (D3-GEO · 50M)
          </text>
          <text x={158} y={43} textAnchor="middle" fill="#FFFDF7" fontFamily="Be Vietnam Pro, sans-serif" fontSize={11.5} fontWeight={700}>
            Nguồn biên giới: Natural Earth / world-atlas
          </text>
        </g>
      </svg>
    </div>
  );
};
