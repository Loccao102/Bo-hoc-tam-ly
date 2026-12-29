import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import {
  ChubbyStickRig,
  ToonAction,
  ToonCharacterView,
  ToonMood,
  ToonProp,
  ToonViseme,
} from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { ToonChannelTheme } from "./channelThemes";
import { ChannelMaterialSurface, EdutainmentActorLite } from "./ToonEdutainmentShots";
import { GeoMapV5, GeoMapV5Props } from "../v5/engines/geo/GeoMapV5";
import { GeoCrossSectionV6, GeoCrossSectionV6Props } from "../v5/engines/geo/GeoCrossSectionV6";

const INK = "#1A1411";

type VisemeFn = (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;

/* ========================================================================== */
/* 1. TOON GEO REAL MAP / CROSS-SECTION SHOT (Bò Học Địa Lý Embedded Engine)  */
/* ========================================================================== */

export interface ToonGeoRealMapSpec {
  mode: "map" | "cross_section";
  badge?: string;
  title?: string;
  kicker?: string;
  statBig?: string;
  statNote?: string;
  mapProps?: Omit<GeoMapV5Props, "compact">;
  crossSectionProps?: Omit<GeoCrossSectionV6Props, "compact">;
  host?: EdutainmentActorLite & { headView?: ToonCharacterView };
}

export const ToonGeoRealMapShot: React.FC<{
  theme: ToonChannelTheme;
  spec: ToonGeoRealMapSpec;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, spec, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const pop = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 110 } });

  const hostSpec = spec.host || {
    preset: "bo_dia_ly",
    mood: "happy" as ToonMood,
    action: "talk" as ToonAction,
    prop: (spec.mode === "cross_section" ? "magnifying_glass" : "compass") as ToonProp,
    talk: true,
    seed: 7,
  };
  const hostCfg = resolveToonCast(hostSpec.preset, hostSpec.label ? { label: hostSpec.label } : undefined);

  // Strict 16:9 box ratio so GeoMapV5 (1920x1080) & GeoCrossSectionV6 (compact=false) fill edge-to-edge!
  const boxW = isLong ? 1248 : 968;
  const boxH = isLong ? 702 : 546;
  const boxLeft = isLong ? 56 : 56;
  const boxTop = isLong ? 112 : 416;

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} dark />

      {/* Framed Real Esri/d3-geo Map OR Animated 2D Geological Cross-Section */}
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          width: boxW,
          height: boxH,
          borderRadius: 24,
          border: `6px solid ${INK}`,
          boxShadow: "0 14px 0 rgba(7, 16, 28, 0.55), 0 0 0 3px rgba(56, 189, 248, 0.45)",
          overflow: "hidden",
          backgroundColor: "#08121E",
          transform: `scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
          opacity: pop,
        }}
      >
        {spec.mode === "map" ? (
          <GeoMapV5
            stylePreset="ocean_vn"
            projection="mercator"
            center={[107.8, 16.0]}
            scale={2200}
            highlightIsoCodes={["704"]}
            showVietnamIslands={true}
            showVietnamRivers={true}
            enable3DTilt={true}
            {...spec.mapProps}
            compact={false}
          />
        ) : (
          <GeoCrossSectionV6
            preset="flood_subsidence"
            {...spec.crossSectionProps}
            compact={false}
          />
        )}

        {/* Crisp corner map mode pill (map mode only; cross_section has its own built-in header!) */}
        {spec.mode === "map" && (
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 18,
              backgroundColor: "rgba(8, 18, 30, 0.88)",
              border: "2.5px solid #38BDF8",
              borderRadius: 999,
              padding: "6px 16px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              zIndex: 10,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#38BDF8",
                boxShadow: "0 0 8px #38BDF8",
              }}
            />
            <span
              style={{
                fontFamily: "Be Vietnam Pro, sans-serif",
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: 1.2,
                color: "#E0F2FE",
                textTransform: "uppercase",
              }}
            >
              {spec.badge || "BẢN ĐỒ ĐỊA HÌNH 3D"}
            </span>
          </div>
        )}
      </div>

      {/* Data / Insight Callout Card beside or below the Map */}
      {(spec.title || spec.statBig) && (
        <div
          style={{
            position: "absolute",
            left: isLong ? 1344 : 56,
            top: isLong ? 116 : 990,
            width: isLong ? 520 : 570,
            backgroundColor: "rgba(11, 30, 45, 0.94)",
            border: "4.5px solid #38BDF8",
            borderRadius: 22,
            padding: isLong ? "22px 26px" : "18px 22px",
            boxShadow: "0 10px 0 rgba(7, 16, 28, 0.55)",
            fontFamily: "Be Vietnam Pro, sans-serif",
            opacity: pop,
          }}
        >
          {spec.kicker && (
            <div
              style={{
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 1.4,
                color: "#38BDF8",
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              {spec.kicker}
            </div>
          )}
          {spec.title && (
            <div
              style={{
                fontSize: isLong ? 27 : 24,
                fontWeight: 900,
                color: "#F8FAFC",
                lineHeight: 1.25,
              }}
            >
              {spec.title}
            </div>
          )}
          {spec.statBig && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 14 }}>
              <div
                style={{
                  fontSize: isLong ? 42 : 38,
                  fontWeight: 900,
                  color: "#FBBF24",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {spec.statBig}
              </div>
              {spec.statNote && (
                <div style={{ fontSize: 17, fontWeight: 700, color: "#BAE6FD", lineHeight: 1.3 }}>
                  {spec.statNote}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bò Địa Lý Cartoon Presenter pointing cleanly to the Real Map */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <ChubbyStickRig
          config={hostCfg}
          x={isLong ? 1608 : 835}
          y={isLong ? 820 : 1385}
          scale={isLong ? 1.45 : 1.26}
          facing={hostSpec.facing ?? -1}
          headView={hostSpec.headView ?? "three_quarter"}
          mood={hostSpec.mood ?? "happy"}
          action={hostSpec.action ?? "talk"}
          prop={hostSpec.prop ?? "compass"}
          viseme={computeViseme(hostSpec.mood, hostSpec.talk ?? true, hostSpec.seed ?? 7)}
          showLabel
          seed={hostSpec.seed ?? 7}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/* 2. TOON SPORT TACTICAL PITCH SHOT (2D/2.5D Pitch + Animated Tokens + Pep)  */
/* ========================================================================== */

export interface SportPitchZone {
  x: number; // 0..100 %
  y: number; // 0..100 %
  w: number; // 0..100 %
  h: number; // 0..100 %
  label?: string;
  labelPos?: "top" | "bottom";
  color?: string;
}

export interface SportPitchPlayer {
  number: string | number;
  label?: string;
  team: "home" | "away";
  from: [number, number]; // [x%, y%]
  to?: [number, number];
  highlight?: boolean;
}

export interface SportPitchArrow {
  from: [number, number];
  to: [number, number];
  curve?: number; // perpendicular curve offset in SVG px
  color?: string;
  dashed?: boolean;
  label?: string;
}

export interface ToonSportPitchSpec {
  title: string;
  formation?: string;
  kicker?: string;
  takeaway?: string;
  statBig?: string;
  homeColor?: string;
  awayColor?: string;
  zones?: SportPitchZone[];
  players: SportPitchPlayer[];
  arrows?: SportPitchArrow[];
  ball?: { from: [number, number]; to: [number, number] };
  coach?: EdutainmentActorLite & { headView?: ToonCharacterView };
}

export const ToonSportPitchShot: React.FC<{
  theme: ToonChannelTheme;
  spec: ToonSportPitchSpec;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, spec, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const moveP = spring({ frame: Math.max(0, localFrame - 6), fps, config: { damping: 18, stiffness: 65 } });
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 110 } });

  const boxW = isLong ? 1248 : 968;
  const boxH = isLong ? 702 : 552;
  const boxLeft = 56;
  const boxTop = isLong ? 112 : 416;

  // Pitch internal coordinate system
  const pw = 1000;
  const ph = 620;
  const padX = 48;
  const padY = 44;
  const innerW = pw - padX * 2;
  const innerH = ph - padY * 2;
  const px = (pct: number) => padX + (pct / 100) * innerW;
  const py = (pct: number) => padY + (pct / 100) * innerH;

  const homeColor = spec.homeColor || "#38BDF8";
  const awayColor = spec.awayColor || "#EF4444";

  const coachSpec = spec.coach || {
    preset: "pep_guardiola",
    mood: "smug" as ToonMood,
    action: "coach_tactic" as ToonAction,
    prop: "tactics_board" as ToonProp,
    talk: true,
    seed: 5,
  };
  const coachCfg = resolveToonCast(coachSpec.preset, coachSpec.label ? { label: coachSpec.label } : undefined);

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} dark />

      {/* Main Broadcast Tactical Pitch Board */}
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          width: boxW,
          height: boxH,
          borderRadius: 24,
          border: `6px solid ${INK}`,
          boxShadow: "0 14px 0 rgba(2, 20, 16, 0.65), 0 0 0 3px rgba(132, 204, 22, 0.5)",
          backgroundColor: "#053B2E",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          opacity: pop,
        }}
      >
        {/* Top Broadcast Bar inside Board */}
        <div
          style={{
            height: 62,
            backgroundColor: "#022C22",
            borderBottom: "3px solid rgba(132, 204, 22, 0.45)",
            padding: "0 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            fontFamily: "Be Vietnam Pro, sans-serif",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                backgroundColor: "#84CC16",
                color: "#022C22",
                fontWeight: 900,
                fontSize: 16,
                padding: "4px 12px",
                borderRadius: 8,
                letterSpacing: 0.8,
              }}
            >
              {spec.formation || "SA BÀN 2D"}
            </span>
            <span style={{ color: "#F0FDF4", fontWeight: 900, fontSize: isLong ? 23 : 20, letterSpacing: 0.2 }}>
              {spec.title}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#A3E635" }} />
            <span style={{ color: "#BEF264", fontWeight: 800, fontSize: 14, letterSpacing: 1.1 }}>
              TACTICAL BOARD
            </span>
          </div>
        </div>

        {/* Crisp Animated Mowed-Turf SVG Pitch */}
        <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
          <svg viewBox={`0 0 ${pw} ${ph}`} preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%", display: "block" }}>
            <defs>
              <radialGradient id="pitchGlow" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#065F46" />
                <stop offset="100%" stopColor="#043A2C" />
              </radialGradient>
            </defs>

            <rect x={0} y={0} width={pw} height={ph} fill="url(#pitchGlow)" />

            {/* Mowed Grass Stripes */}
            {Array.from({ length: 12 }).map((_, si) =>
              si % 2 === 0 ? (
                <rect
                  key={si}
                  x={padX + (si * innerW) / 12}
                  y={padY}
                  width={innerW / 12}
                  height={innerH}
                  fill="rgba(255,255,255,0.045)"
                />
              ) : null
            )}

            {/* Crisp White Pitch Markings */}
            <g fill="none" stroke="rgba(240, 253, 244, 0.78)" strokeWidth={3.2}>
              {/* Outer boundary */}
              <rect x={padX} y={padY} width={innerW} height={innerH} />
              {/* Halfway line & center circle */}
              <line x1={pw / 2} y1={padY} x2={pw / 2} y2={padY + innerH} />
              <circle cx={pw / 2} cy={ph / 2} r={74} />
              <circle cx={pw / 2} cy={ph / 2} r={5} fill="#F0FDF4" />
              {/* Left Penalty & 6-yard box */}
              <rect x={padX} y={ph / 2 - 146} width={144} height={292} />
              <rect x={padX} y={ph / 2 - 68} width={54} height={136} />
              <path d={`M ${padX + 144} ${ph / 2 - 58} A 72 72 0 0 1 ${padX + 144} ${ph / 2 + 58}`} />
              <circle cx={padX + 102} cy={ph / 2} r={4} fill="#F0FDF4" />
              {/* Left Goal */}
              <rect x={padX - 18} y={ph / 2 - 42} width={18} height={84} fill="rgba(255,255,255,0.09)" />
              {/* Right Penalty & 6-yard box */}
              <rect x={padX + innerW - 144} y={ph / 2 - 146} width={144} height={292} />
              <rect x={padX + innerW - 54} y={ph / 2 - 68} width={54} height={136} />
              <path d={`M ${padX + innerW - 144} ${ph / 2 - 58} A 72 72 0 0 0 ${padX + innerW - 144} ${ph / 2 + 58}`} />
              <circle cx={padX + innerW - 102} cy={ph / 2} r={4} fill="#F0FDF4" />
              {/* Right Goal */}
              <rect x={padX + innerW} y={ph / 2 - 42} width={18} height={84} fill="rgba(255,255,255,0.09)" />
            </g>

            {/* Illuminated Tactical Zones (Half-Space / Box Midfield) */}
            {(spec.zones || []).map((z, zi) => {
              const zx = px(z.x);
              const zy = py(z.y);
              const zw = (z.w / 100) * innerW;
              const zh = (z.h / 100) * innerH;
              const col = z.color || "#FACC15";
              return (
                <g key={zi} opacity={interpolate(moveP, [0, 1], [0.25, 0.92])}>
                  <rect
                    x={zx}
                    y={zy}
                    width={zw}
                    height={zh}
                    rx={14}
                    fill={col}
                    fillOpacity={0.18}
                    stroke={col}
                    strokeWidth={3}
                    strokeDasharray="10 7"
                  />
                  {z.label && (
                    <text
                      x={zx + zw / 2}
                      y={z.labelPos === "bottom" ? zy + zh - 12 : zy + 24}
                      textAnchor="middle"
                      fill={col}
                      fontFamily="Be Vietnam Pro, sans-serif"
                      fontWeight={900}
                      fontSize={16}
                      letterSpacing="1.1"
                    >
                      {z.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Animated Curved Tactical Arrows */}
            {(spec.arrows || []).map((a, ai) => {
              const x1 = px(a.from[0]);
              const y1 = py(a.from[1]);
              const x2 = px(a.to[0]);
              const y2 = py(a.to[1]);
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2;
              const dx = x2 - x1;
              const dy = y2 - y1;
              const len = Math.hypot(dx, dy) || 1;
              const curve = a.curve ?? -34;
              const cx = mx + (-dy / len) * curve;
              const cy = my + (dx / len) * curve;
              const col = a.color || "#FDE047";
              const ang = Math.atan2(y2 - cy, x2 - cx) * (180 / Math.PI);
              return (
                <g key={ai} opacity={interpolate(moveP, [0, 1], [0.2, 1])}>
                  <path
                    d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                    fill="none"
                    stroke={col}
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    strokeDasharray={a.dashed === false ? undefined : "12 8"}
                  />
                  <g transform={`translate(${x2}, ${y2}) rotate(${ang})`}>
                    <polygon points="4,0 -14,-9 -10,0 -14,9" fill={col} stroke={INK} strokeWidth={1.8} />
                  </g>
                  {a.label && (() => {
                    const pillW = Math.max(132, Math.round(a.label.length * 8.6 + 26));
                    return (
                      <g transform={`translate(${cx}, ${cy - 14})`}>
                        <rect x={-pillW / 2} y={-14} width={pillW} height={25} rx={12.5} fill="rgba(2, 44, 34, 0.94)" stroke={col} strokeWidth={2} />
                        <text
                          x={0}
                          y={3.5}
                          textAnchor="middle"
                          fill="#FEF9C3"
                          fontFamily="Be Vietnam Pro, sans-serif"
                          fontWeight={900}
                          fontSize={13}
                        >
                          {a.label}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              );
            })}

            {/* Animated Numbered Player Tokens */}
            {spec.players.map((pl, pi) => {
              const tx = pl.to ? interpolate(moveP, [0, 1], [pl.from[0], pl.to[0]]) : pl.from[0];
              const ty = pl.to ? interpolate(moveP, [0, 1], [pl.from[1], pl.to[1]]) : pl.from[1];
              const cx = px(tx);
              const cy = py(ty);
              const fill = pl.team === "home" ? homeColor : awayColor;
              const pulseR = 26 + Math.sin(localFrame * 0.22 + pi) * 4;
              return (
                <g key={pi} transform={`translate(${cx}, ${cy})`}>
                  {pl.highlight && (
                    <circle cx={0} cy={0} r={pulseR} fill="none" stroke="#FDE047" strokeWidth={3.5} opacity={0.85} />
                  )}
                  <circle cx={0} cy={4} r={20} fill="rgba(0,0,0,0.38)" />
                  <circle cx={0} cy={0} r={20} fill={fill} stroke={INK} strokeWidth={4} />
                  <text
                    x={0}
                    y={6}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Be Vietnam Pro, sans-serif"
                    fontWeight={900}
                    fontSize={17}
                  >
                    {pl.number}
                  </text>
                  {pl.label && (
                    <g transform="translate(0, 32)">
                      <rect x={-38} y={-10} width={76} height={19} rx={9} fill="rgba(2, 26, 20, 0.9)" />
                      <text
                        x={0}
                        y={4}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontFamily="Be Vietnam Pro, sans-serif"
                        fontWeight={800}
                        fontSize={12}
                      >
                        {pl.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Optional Animated Ball */}
            {spec.ball && (
              <g
                transform={`translate(${px(interpolate(moveP, [0, 1], [spec.ball.from[0], spec.ball.to[0]]))}, ${py(
                  interpolate(moveP, [0, 1], [spec.ball.from[1], spec.ball.to[1]])
                )})`}
              >
                <circle cx={0} cy={0} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
                <polygon points="0,-4 4,-1 2,3 -2,3 -4,-1" fill="#18181B" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Tactical Key Insight Card */}
      {(spec.takeaway || spec.statBig) && (
        <div
          style={{
            position: "absolute",
            left: isLong ? 1344 : 56,
            top: isLong ? 116 : 994,
            width: isLong ? 520 : 570,
            backgroundColor: "rgba(2, 44, 34, 0.94)",
            border: "4.5px solid #84CC16",
            borderRadius: 22,
            padding: isLong ? "22px 26px" : "18px 22px",
            boxShadow: "0 10px 0 rgba(2, 20, 16, 0.6)",
            fontFamily: "Be Vietnam Pro, sans-serif",
            opacity: pop,
          }}
        >
          {spec.kicker && (
            <div style={{ fontSize: 16, fontWeight: 900, letterSpacing: 1.4, color: "#A3E635", textTransform: "uppercase", marginBottom: 6 }}>
              {spec.kicker}
            </div>
          )}
          {spec.takeaway && (
            <div style={{ fontSize: isLong ? 26 : 24, fontWeight: 900, color: "#F8FAFC", lineHeight: 1.28 }}>
              {spec.takeaway}
            </div>
          )}
          {spec.statBig && (
            <div style={{ fontSize: isLong ? 44 : 40, fontWeight: 900, color: "#FDE047", marginTop: 10, lineHeight: 1 }}>
              {spec.statBig}
            </div>
          )}
        </div>
      )}

      {/* Coach / Analyst ChubbyStickRig (Pep Guardiola / Bò Sa Bàn) */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <ChubbyStickRig
          config={coachCfg}
          x={isLong ? 1612 : 835}
          y={isLong ? 825 : 1385}
          scale={isLong ? 1.48 : 1.26}
          facing={coachSpec.facing ?? -1}
          headView={coachSpec.headView ?? "three_quarter"}
          mood={coachSpec.mood ?? "smug"}
          action={coachSpec.action ?? "coach_tactic"}
          prop={coachSpec.prop ?? "tactics_board"}
          viseme={computeViseme(coachSpec.mood, coachSpec.talk ?? true, coachSpec.seed ?? 5)}
          showLabel
          seed={coachSpec.seed ?? 5}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/* 3. TOON SPORT HERO STAGE (Floodlit Night Stadium + SIUUU! Impact Burst)    */
/* ========================================================================== */

export interface ToonSportHeroStageSpec {
  heroText: string;
  eraTag?: string;
  subTag?: string;
  accentColor?: string;
  secondaryColor?: string;
  crowdFlash?: boolean;
  actors?: Array<{
    preset: string;
    label?: string;
    x?: number;
    y?: number;
    scale?: number;
    facing?: 1 | -1;
    headView?: ToonCharacterView;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    talk?: boolean;
    showLabel?: boolean;
    seed?: number;
  }>;
}

export const ToonSportHeroStage: React.FC<{
  spec: ToonSportHeroStageSpec;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
  fallbackActors?: ToonSportHeroStageSpec["actors"];
}> = ({ spec, localFrame, width, height, computeViseme, fallbackActors }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const pop = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 140 } });
  const accent = spec.accentColor || "#FDE047";
  const accent2 = spec.secondaryColor || "#A855F7";
  const beamSway = Math.sin(localFrame * 0.08) * 3.2;

  const floorY = isLong ? 820 : 1315;
  const actors = spec.actors && spec.actors.length > 0 ? spec.actors : fallbackActors || [];

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#030712" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="stadiumNightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="56%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#062E22" />
          </linearGradient>
          <linearGradient id="floodBeamL" x1="0%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.42" />
            <stop offset="45%" stopColor={accent} stopOpacity="0.16" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="floodBeamR" x1="100%" y1="0%" x2="20%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.42" />
            <stop offset="45%" stopColor={accent2} stopOpacity="0.18" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="heroSpotlight" cx="50%" cy="52%" r="48%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
            <stop offset="55%" stopColor={accent2} stopOpacity="0.12" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Midnight Stadium Sky */}
        <rect width={width} height={height} fill="url(#stadiumNightSky)" />

        {/* Terraced Stadium Stands Silhouette */}
        <path
          d={`M 0 ${floorY - 260} Q ${width * 0.5} ${floorY - 340} ${width} ${floorY - 260} L ${width} ${floorY} L 0 ${floorY} Z`}
          fill="#0B1324"
          stroke="#1E293B"
          strokeWidth={4}
        />
        {/* Crowd Bokeh & Camera Flashes */}
        {Array.from({ length: 42 }).map((_, bi) => {
          const bx = ((bi * 173 + 67) % (width - 80)) + 40;
          const by = floorY - 255 + ((bi * 59) % 175);
          const twinkle = 0.22 + 0.72 * Math.abs(Math.sin(localFrame * 0.19 + bi * 1.37));
          const isFlash = spec.crowdFlash !== false && bi % 7 === 0;
          return (
            <circle
              key={bi}
              cx={bx}
              cy={by}
              r={isFlash ? 5.5 : 3.2}
              fill={isFlash ? "#FFFFFF" : bi % 3 === 0 ? accent : "#94A3B8"}
              opacity={twinkle * (isFlash ? 0.9 : 0.45)}
            />
          );
        })}

        {/* Floodlight Towers & Volumetric Diagonal Light Beams */}
        <g transform={`rotate(${beamSway}, 120, ${isLong ? 40 : 390})`}>
          <polygon
            points={`${isLong ? 90 : 50},${isLong ? 30 : 385} ${isLong ? 220 : 150},${isLong ? 30 : 385} ${width * 0.72},${floorY + 120} ${width * 0.14},${floorY + 120}`}
            fill="url(#floodBeamL)"
          />
        </g>
        <g transform={`rotate(${-beamSway}, ${width - 120}, ${isLong ? 40 : 390})`}>
          <polygon
            points={`${width - (isLong ? 220 : 150)},${isLong ? 30 : 385} ${width - (isLong ? 90 : 50)},${isLong ? 30 : 385} ${width * 0.86},${floorY + 120} ${width * 0.28},${floorY + 120}`}
            fill="url(#floodBeamR)"
          />
        </g>

        {/* Stadium Floodlight Fixtures */}
        {[isLong ? 145 : 96, width - (isLong ? 145 : 96)].map((fx, fi) => (
          <g key={fi} transform={`translate(${fx}, ${isLong ? 54 : 412})`}>
            <rect x={-52} y={-18} width={104} height={34} rx={8} fill="#1E293B" stroke="#475569" strokeWidth={3} />
            {[-34, -12, 12, 34].map((lx, li) => (
              <circle key={li} cx={lx} cy={0} r={8} fill="#FFFFFF" opacity={0.95} />
            ))}
          </g>
        ))}

        {/* Radiant Energy Burst & Hero Center Glow */}
        <rect width={width} height={height} fill="url(#heroSpotlight)" />
        <g transform={`translate(${width / 2}, ${floorY - 190})`} opacity={0.22}>
          {Array.from({ length: 16 }).map((_, ri) => {
            const ang = (ri / 16) * 360 + localFrame * 0.5;
            return (
              <polygon
                key={ri}
                points="0,0 -28,-620 28,-620"
                fill={ri % 2 === 0 ? accent : "#FFFFFF"}
                transform={`rotate(${ang})`}
              />
            );
          })}
        </g>

        {/* Floodlit Emerald Grass Foreground */}
        <rect x={0} y={floorY - 76} width={width} height={height - floorY + 76} fill="#064E3B" />
        {Array.from({ length: 8 }).map((_, gi) =>
          gi % 2 === 0 ? (
            <rect
              key={gi}
              x={0}
              y={floorY - 76 + gi * 44}
              width={width}
              height={44}
              fill="rgba(16, 185, 129, 0.14)"
            />
          ) : null
        )}
        {/* Crisp White Pitch Touchline & Center Arc */}
        <line x1={0} y1={floorY - 74} x2={width} y2={floorY - 74} stroke="#ECFDF5" strokeWidth={5} opacity={0.8} />
        <ellipse cx={width / 2} cy={floorY + 12} rx={isLong ? 340 : 250} ry={58} fill="none" stroke="rgba(236, 253, 245, 0.45)" strokeWidth={4} />
      </svg>

      {/* Massive Dramatic Background Typography Behind Hero */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 118 : 445,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none",
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          opacity: pop,
        }}
      >
        {spec.eraTag && (
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: `3px solid ${accent}`,
              color: accent,
              padding: "6px 22px",
              borderRadius: 999,
              fontSize: isLong ? 22 : 20,
              fontWeight: 900,
              letterSpacing: 2.2,
              textTransform: "uppercase",
              marginBottom: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
            }}
          >
            {spec.eraTag}
          </div>
        )}
        <div
          style={{
            fontFamily: "Be Vietnam Pro, sans-serif",
            fontSize: isLong ? 186 : 132,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 0.92,
            letterSpacing: -3,
            color: accent,
            WebkitTextStroke: isLong ? "8px #1A1411" : "6px #1A1411",
            paintOrder: "stroke fill",
            textShadow: `0 14px 36px rgba(0, 0, 0, 0.72), 0 0 42px ${accent}55`,
          }}
        >
          {spec.heroText}
        </div>
        {spec.subTag && (
          <div
            style={{
              marginTop: 8,
              fontSize: isLong ? 26 : 22,
              fontWeight: 800,
              color: "#E2E8F0",
              letterSpacing: 1.4,
              textShadow: "0 4px 14px rgba(0,0,0,0.85)",
            }}
          >
            {spec.subTag}
          </div>
        )}
      </div>

      {/* Hero Actors on the Floodlit Pitch */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {actors.map((act, i) => {
          const cfg = resolveToonCast(act.preset, act.label ? { label: act.label } : undefined);
          const ax = act.x ?? width / 2;
          const ay = act.y ?? floorY + 12;
          const aScale = act.scale ?? (isLong ? 1.88 : 1.72);
          return (
            <ChubbyStickRig
              key={i}
              config={cfg}
              x={ax}
              y={ay}
              scale={aScale}
              facing={act.facing ?? 1}
              headView={act.headView}
              mood={act.mood ?? "happy"}
              action={act.action ?? "siuuu"}
              prop={act.prop ?? "none"}
              viseme={computeViseme(act.mood, act.talk ?? false, act.seed ?? i + 1)}
              frameOverride={localFrame}
              showLabel={act.showLabel ?? true}
              seed={act.seed ?? i + 1}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
