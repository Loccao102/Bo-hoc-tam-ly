import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChubbyStickRig, ToonAction, ToonMood, ToonProp, ToonViseme } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { ToonChannelTheme } from "./channelThemes";
import { HalftoneOverlay } from "./ToonShotLayouts";

type VisemeFn = (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;

export interface EdutainmentActorLite {
  preset: string;
  label?: string;
  mood?: ToonMood;
  action?: ToonAction;
  prop?: ToonProp;
  facing?: 1 | -1;
  talk?: boolean;
  seed?: number;
}

export interface TimelineNode {
  year: string;
  label: string;
  detail?: string;
  isHighlight?: boolean;
}

export interface RelationNode {
  id: string;
  label: string;
  role?: string;
  x: number; // 0..1 relative
  y: number; // 0..1 relative
  color?: string;
  preset?: string;
}

export interface RelationEdge {
  from: string;
  to: string;
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface ChartBarSpec {
  label: string;
  value: number;
  display: string;
  color?: string;
  highlight?: boolean;
}

/** Authentic Channel Material Surface (Scroll Ink / Notebook Wash / Atlas Radar) */
export const ChannelMaterialSurface: React.FC<{
  theme: ToonChannelTheme;
  width: number;
  height: number;
  dark?: boolean;
}> = ({ theme, width, height, dark = false }) => {
  const bg = dark ? theme.boardBg : theme.paperBg;

  if (theme.material === "scroll_ink") {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`scroll-vig-${dark ? "d" : "l"}`} cx="50%" cy="50%" r="72%">
            <stop offset="55%" stopColor={bg} />
            <stop offset="100%" stopColor={dark ? "#110B07" : "#D6BD8D"} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill={`url(#scroll-vig-${dark ? "d" : "l"})`} />
        {/* Classical scroll border frame */}
        <rect x={28} y={24} width={width - 56} height={height - 48} rx={12} fill="none" stroke={dark ? "#D97706" : "#7C2D12"} strokeOpacity={0.35} strokeWidth={4} />
        <rect x={40} y={36} width={width - 80} height={height - 72} rx={8} fill="none" stroke={dark ? "#D97706" : "#7C2D12"} strokeOpacity={0.22} strokeWidth={1.8} strokeDasharray="10 8" />
        {/* Subtle ink-wash corner clouds */}
        <circle cx={90} cy={90} r={140} fill={dark ? "#D97706" : "#78350F"} opacity={0.05} />
        <circle cx={width - 80} cy={height - 80} r={180} fill={dark ? "#991B1B" : "#78350F"} opacity={0.06} />
      </svg>
    );
  }

  if (theme.material === "notebook_wash") {
    const step = 44;
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <rect width={width} height={height} fill={bg} />
        {/* Authentic Vietnamese school ô ly grid */}
        {Array.from({ length: Math.ceil(width / step) }).map((_, i) => (
          <line key={`v${i}`} x1={i * step} y1={0} x2={i * step} y2={height} stroke={dark ? "rgba(255,255,255,0.06)" : theme.lineColor} strokeWidth={1.4} />
        ))}
        {Array.from({ length: Math.ceil(height / step) }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * step} x2={width} y2={i * step} stroke={dark ? "rgba(255,255,255,0.06)" : theme.lineColor} strokeWidth={1.4} />
        ))}
        {/* Vertical red margin line */}
        {!dark && <line x1={116} y1={0} x2={116} y2={height} stroke="rgba(220, 38, 38, 0.34)" strokeWidth={3} />}
        {/* Ink wash accent blotches */}
        <circle cx={width - 140} cy={130} r={190} fill={dark ? "#38BDF8" : "#FDE68A"} opacity={dark ? 0.06 : 0.16} />
        <circle cx={160} cy={height - 120} r={170} fill={dark ? "#F59E0B" : "#FCA5A5"} opacity={dark ? 0.05 : 0.09} />
      </svg>
    );
  }

  if (theme.material === "tactical_turf") {
    const stripe = 96;
    const grid = 64;
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <rect width={width} height={height} fill={bg} />
        {/* Alternating mowed-turf stripes */}
        {Array.from({ length: Math.ceil(width / stripe) }).map((_, i) =>
          i % 2 === 0 ? (
            <rect
              key={`st${i}`}
              x={i * stripe}
              y={0}
              width={stripe}
              height={height}
              fill={dark ? "rgba(255,255,255,0.032)" : "rgba(16,185,129,0.07)"}
            />
          ) : null
        )}
        {/* Crisp tactical grid */}
        {Array.from({ length: Math.ceil(width / grid) }).map((_, i) => (
          <line key={`v${i}`} x1={i * grid} y1={0} x2={i * grid} y2={height} stroke={dark ? "rgba(132,204,22,0.09)" : theme.lineColor} strokeWidth={1.3} />
        ))}
        {Array.from({ length: Math.ceil(height / grid) }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * grid} x2={width} y2={i * grid} stroke={dark ? "rgba(132,204,22,0.09)" : theme.lineColor} strokeWidth={1.3} />
        ))}
        {/* Faint center tactical pitch circle */}
        <circle cx={width * 0.5} cy={height * 0.5} r={Math.min(width, height) * 0.24} fill="none" stroke={dark ? "rgba(240,253,244,0.12)" : "rgba(4,120,87,0.12)"} strokeWidth={3} />
        <line x1={width * 0.5} y1={0} x2={width * 0.5} y2={height} stroke={dark ? "rgba(240,253,244,0.09)" : "rgba(4,120,87,0.10)"} strokeWidth={2.5} />
      </svg>
    );
  }

  // atlas_radar
  const grid = 64;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
      <rect width={width} height={height} fill={bg} />
      {Array.from({ length: Math.ceil(width / grid) }).map((_, i) => (
        <line key={`v${i}`} x1={i * grid} y1={0} x2={i * grid} y2={height} stroke={dark ? "rgba(56,189,248,0.12)" : theme.lineColor} strokeWidth={1.6} />
      ))}
      {Array.from({ length: Math.ceil(height / grid) }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * grid} x2={width} y2={i * grid} stroke={dark ? "rgba(56,189,248,0.12)" : theme.lineColor} strokeWidth={1.6} />
      ))}
      {/* Subtle concentric radar rings */}
      {[180, 340, 520].map((r) => (
        <circle key={r} cx={width * 0.5} cy={height * 0.5} r={r} fill="none" stroke={dark ? "rgba(56,189,248,0.16)" : "rgba(2,132,199,0.12)"} strokeWidth={2} strokeDasharray="8 8" />
      ))}
    </svg>
  );
};

/** 1. Minimalist OverSimplified-style Chapter Title Card (black screen, crisp white serif) */
export const ChapterCardShot: React.FC<{
  kicker?: string;
  title: string;
  subtitle?: string;
  localFrame: number;
  width: number;
  height: number;
}> = ({ kicker, title, subtitle, localFrame, width, height }) => {
  const { fps } = useVideoConfig();
  const fade = interpolate(localFrame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 120 } });
  const isLong = width > height;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0D", justifyContent: "center", alignItems: "center", padding: isLong ? "0 180px" : "0 72px", textAlign: "center" }}>
      <div style={{ opacity: fade, transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})` }}>
        {kicker && (
          <div style={{ color: "#9CA3AF", fontSize: isLong ? 24 : 26, fontWeight: 800, letterSpacing: 6, marginBottom: 22 }}>
            {kicker}
          </div>
        )}
        <div style={{ fontFamily: "Noto Serif, serif", color: "#FFFFFF", fontSize: isLong ? 74 : 68, fontWeight: 900, lineHeight: 1.22 }}>
          {title}
        </div>
        <div style={{ width: interpolate(pop, [0, 1], [0, isLong ? 220 : 180]), height: 4, backgroundColor: "#F59E0B", margin: "28px auto" }} />
        {subtitle && (
          <div style={{ color: "#D1D5DB", fontSize: isLong ? 30 : 30, fontWeight: 600, lineHeight: 1.4 }}>
            {subtitle}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** 2. Chalkboard / Sketch Notebook Explainer with animated bullets & host pointing */
export const ChalkboardSketchShot: React.FC<{
  theme: ToonChannelTheme;
  title: string;
  subtitle?: string;
  bullets: string[];
  host?: EdutainmentActorLite;
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, title, subtitle, bullets, host, localFrame, durationFrames, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const hostCfg = resolveToonCast(host?.preset || "bo_van_host", host?.label ? { label: host.label } : undefined);
  const step = Math.max(18, Math.floor((durationFrames * 0.65) / Math.max(1, bullets.length)));

  const boardW = isLong ? width * 0.62 : width - 96;
  const boardH = isLong ? height - 320 : 540;
  const boardX = isLong ? 72 : 48;
  const boardY = isLong ? 112 : 418;

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} dark={false} />
      {/* Board / Chalkboard / Sketch Pad */}
      <div
        style={{
          position: "absolute",
          left: boardX,
          top: boardY,
          width: boardW,
          height: boardH,
          backgroundColor: theme.boardBg,
          border: `10px solid ${theme.deskBg}`,
          outline: `5px solid ${theme.ink}`,
          borderRadius: 26,
          padding: isLong ? "42px 52px" : "24px 30px",
          boxShadow: "0 18px 0 rgba(26,20,17,0.24)",
          color: theme.boardText,
          overflow: "hidden",
        }}
      >
        <div style={{ fontSize: isLong ? 20 : 17, fontWeight: 900, color: theme.accent, letterSpacing: 2.2, marginBottom: isLong ? 10 : 6 }}>
          {subtitle || "GHI NHỚ NHANH · HỒ SƠ HỌC TẬP"}
        </div>
        <div style={{ fontFamily: theme.headingFont, fontSize: isLong ? 46 : 34, fontWeight: 900, lineHeight: 1.2, marginBottom: isLong ? 24 : 16, borderBottom: `3px dashed ${theme.accent}`, paddingBottom: isLong ? 16 : 10 }}>
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: isLong ? 22 : 12 }}>
          {bullets.map((b, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * step), fps, config: { damping: 14, stiffness: 120 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: isLong ? 18 : 14, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)` }}>
                <div style={{ minWidth: isLong ? 40 : 34, height: isLong ? 40 : 34, borderRadius: "50%", backgroundColor: theme.accent, color: theme.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: isLong ? 22 : 18, marginTop: 2 }}>
                  {i + 1}
                </div>
                <div style={{ fontSize: isLong ? 30 : 24, fontWeight: 700, lineHeight: 1.32 }}>{b}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Animated Host Pointing at the Board */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ChubbyStickRig
          config={hostCfg}
          x={isLong ? width * 0.82 : width * 0.5}
          y={isLong ? height - 285 : 1320}
          scale={isLong ? 1.62 : 1.08}
          facing={isLong ? -1 : 1}
          mood={host?.mood ?? "happy"}
          action={host?.action ?? "point_up"}
          prop={host?.prop ?? "pointer"}
          viseme={computeViseme(host?.mood, host?.talk ?? true, host?.seed ?? 3)}
          showLabel
          seed={host?.seed ?? 3}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 3. Animated Timeline Scroll */
export const TimelineScrollShot: React.FC<{
  theme: ToonChannelTheme;
  title: string;
  nodes: TimelineNode[];
  host?: EdutainmentActorLite;
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, title, nodes, host, localFrame, durationFrames, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const prog = Math.min(1, localFrame / Math.max(1, durationFrames * 0.78));
  const useNodes = nodes.slice(0, 5);
  const hostCfg = resolveToonCast(host?.preset || "su_gia_host");

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      {/* Heading */}
      <div style={{ position: "absolute", top: isLong ? 108 : 458, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", backgroundColor: theme.badgeBg, color: "#FEF3C7", padding: "8px 26px", borderRadius: 99, fontSize: 20, fontWeight: 900, letterSpacing: 2, border: `4px solid ${theme.accent}` }}>
          DÒNG THỜI GIAN
        </div>
        <div style={{ fontFamily: theme.headingFont, fontSize: isLong ? 46 : 42, fontWeight: 900, color: theme.ink, marginTop: 10 }}>
          {title}
        </div>
      </div>

      {isLong ? (
        <div style={{ position: "absolute", top: 280, left: 96, right: 96, height: 350 }}>
          <div style={{ position: "absolute", top: 150, left: 0, right: 0, height: 10, backgroundColor: "rgba(26,20,17,0.18)", borderRadius: 99 }} />
          <div style={{ position: "absolute", top: 150, left: 0, width: `${prog * 100}%`, height: 10, backgroundColor: theme.accent2, borderRadius: 99 }} />
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            {useNodes.map((n, i) => {
              const p = spring({ frame: Math.max(0, localFrame - i * 16), fps, config: { damping: 12, stiffness: 130 } });
              const topSide = i % 2 === 0;
              return (
                <div key={i} style={{ width: `${92 / Math.max(1, useNodes.length)}%`, display: "flex", flexDirection: "column", alignItems: "center", opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(p, [0, 1], [0.75, 1])})` }}>
                  <div style={{ height: 120, display: "flex", flexDirection: "column", justifyContent: "flex-end", marginBottom: 14 }}>
                    {topSide && (
                      <div style={{ backgroundColor: n.isHighlight ? theme.accent2 : "#FFFDF7", color: n.isHighlight ? "#FEF08A" : theme.ink, border: `4px solid ${theme.ink}`, borderRadius: 16, padding: "10px 14px", textAlign: "center", boxShadow: "0 6px 0 rgba(26,20,17,0.22)" }}>
                        <div style={{ fontSize: 24, fontWeight: 900 }}>{n.year}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.25 }}>{n.label}</div>
                      </div>
                    )}
                  </div>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", backgroundColor: n.isHighlight ? theme.accent2 : theme.accent, border: `6px solid ${theme.ink}`, boxShadow: "0 4px 0 rgba(26,20,17,0.25)" }} />
                  <div style={{ height: 160, marginTop: 14 }}>
                    {!topSide && (
                      <div style={{ backgroundColor: n.isHighlight ? theme.accent2 : "#FFFDF7", color: n.isHighlight ? "#FEF08A" : theme.ink, border: `4px solid ${theme.ink}`, borderRadius: 16, padding: "10px 14px", textAlign: "center", boxShadow: "0 6px 0 rgba(26,20,17,0.22)" }}>
                        <div style={{ fontSize: 24, fontWeight: 900 }}>{n.year}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.25 }}>{n.label}</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 645, left: 74, right: 74, bottom: 600 }}>
          <div style={{ position: "absolute", left: 32, top: 0, bottom: 0, width: 10, backgroundColor: "rgba(26,20,17,0.18)", borderRadius: 99 }} />
          <div style={{ position: "absolute", left: 32, top: 0, height: `${prog * 100}%`, width: 10, backgroundColor: theme.accent2, borderRadius: 99 }} />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            {useNodes.map((n, i) => {
              const p = spring({ frame: Math.max(0, localFrame - i * 16), fps, config: { damping: 12, stiffness: 130 } });
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transform: `translateX(${interpolate(p, [0, 1], [-20, 0])}px)` }}>
                  <div style={{ minWidth: 38, height: 38, borderRadius: "50%", marginLeft: 18, backgroundColor: n.isHighlight ? theme.accent2 : theme.accent, border: `5px solid ${theme.ink}` }} />
                  <div style={{ flex: 1, backgroundColor: n.isHighlight ? theme.accent2 : "#FFFDF7", color: n.isHighlight ? "#FEF08A" : theme.ink, border: `5px solid ${theme.ink}`, borderRadius: 20, padding: "14px 22px", boxShadow: "0 7px 0 rgba(26,20,17,0.22)" }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>{n.year} — {n.label}</div>
                    {n.detail && <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4, opacity: 0.9 }}>{n.detail}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Host strolling cleanly above subtitles inside middle 60% safe-zone */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ChubbyStickRig
          config={hostCfg}
          x={interpolate(prog, [0, 1], [isLong ? 220 : 250, isLong ? width - 220 : width - 250])}
          y={isLong ? height - 260 : 1385}
          scale={isLong ? 1.12 : 0.96}
          facing={1}
          headView="side"
          mood="happy"
          action="walk"
          prop="pointer"
          viseme={computeViseme("happy", true, 5)}
          seed={5}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 4. Character Relation Graph / Power Pyramid / Family Tree */
export const RelationGraphShot: React.FC<{
  theme: ToonChannelTheme;
  title: string;
  nodes: RelationNode[];
  edges: RelationEdge[];
  localFrame: number;
  width: number;
  height: number;
}> = ({ theme, title, nodes, edges, localFrame, width, height }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const padX = isLong ? 150 : 120;
  const topY = isLong ? 200 : 285;
  const areaW = width - padX * 2;
  const areaH = isLong ? height - 385 : 1140;
  const mapById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      <div style={{ position: "absolute", top: isLong ? 108 : 458, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ fontFamily: theme.headingFont, fontSize: isLong ? 46 : 42, fontWeight: 900, color: theme.ink }}>
          {title}
        </div>
      </div>

      {/* SVG Relationship Arrows */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          {edges.map((e, i) => {
            const strokeColor = e.color || theme.accent2;
            return (
              <marker key={i} id={`rel-arrow-${i}`} markerWidth="14" markerHeight="10" refX="11" refY="5" orient="auto">
                <polygon points="0 0, 14 5, 0 10" fill={strokeColor} />
              </marker>
            );
          })}
        </defs>
        {edges.map((e, i) => {
          const a = mapById[e.from];
          const b = mapById[e.to];
          if (!a || !b) return null;
          const x1 = padX + a.x * areaW;
          const y1 = topY + a.y * areaH;
          const x2 = padX + b.x * areaW;
          const y2 = topY + b.y * areaH;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const strokeColor = e.color || theme.accent2;

          // Detect reverse sibling edge (A->B paired with B->A) and curve opposite sides so paths & labels never collide
          const hasReverse = edges.some((o, oi) => oi !== i && o.from === e.to && o.to === e.from);
          const curveOffset = hasReverse ? (isLong ? 140 : 120) : 0;
          const nx = -dy / len;
          const ny = dx / len;
          const cx = (x1 + x2) / 2 + nx * curveOffset;
          const cy = (y1 + y2) / 2 + ny * curveOffset;

          // Pull arrowhead slightly back along incoming tangent so it peeks cleanly outside the target node card
          const endPull = Math.min(isLong ? 104 : 96, len * 0.24);
          const tx = x2 - (hasReverse ? cx : x1);
          const ty = y2 - (hasReverse ? cy : y1);
          const tLen = Math.hypot(tx, ty) || 1;
          const ax2 = x2 - (tx / tLen) * endPull;
          const ay2 = y2 - (ty / tLen) * endPull;

          const labelW = e.label ? e.label.length * 11.4 + 34 : 0;
          const rawMx = hasReverse ? 0.25 * x1 + 0.5 * cx + 0.25 * x2 : (x1 + x2) / 2;
          const rawMy = hasReverse ? 0.25 * y1 + 0.5 * cy + 0.25 * y2 : (y1 + y2) / 2;
          const mx = e.label ? Math.max(labelW / 2 + 28, Math.min(width - labelW / 2 - 28, rawMx)) : rawMx;
          const my = rawMy;
          const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 14, stiffness: 120 } });
          return (
            <g key={i} opacity={interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })}>
              {hasReverse ? (
                <path
                  d={`M ${x1} ${y1} Q ${cx} ${cy} ${ax2} ${ay2}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={6}
                  strokeDasharray={e.dashed ? "10 8" : undefined}
                  markerEnd={`url(#rel-arrow-${i})`}
                />
              ) : (
                <line
                  x1={x1}
                  y1={y1}
                  x2={ax2}
                  y2={ay2}
                  stroke={strokeColor}
                  strokeWidth={6}
                  strokeDasharray={e.dashed ? "10 8" : undefined}
                  markerEnd={`url(#rel-arrow-${i})`}
                />
              )}
              {e.label && (
                <g transform={`translate(${mx}, ${my})`}>
                  <rect x={-labelW / 2} y={-19} width={labelW} height={38} rx={12} fill="#FFFDF7" stroke={strokeColor} strokeWidth={3.5} />
                  <text x={0} y={6} textAnchor="middle" fill={strokeColor} fontFamily="Be Vietnam Pro, sans-serif" fontSize={17} fontWeight={900}>
                    {e.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Nodes (with optional mini cartoon character badge!) */}
      {nodes.map((n, i) => {
        const cx = padX + n.x * areaW;
        const cy = topY + n.y * areaH;
        const p = spring({ frame: Math.max(0, localFrame - i * 8), fps, config: { damping: 12, stiffness: 135 } });
        const boxW = isLong ? 250 : 255;
        return (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: cx - boxW / 2,
              top: cy - 68,
              width: boxW,
              transform: `scale(${interpolate(p, [0, 1], [0.72, 1])})`,
              backgroundColor: n.color || "#FFFDF7",
              border: `5.5px solid ${theme.ink}`,
              borderRadius: 22,
              padding: "12px 14px",
              textAlign: "center",
              boxShadow: "0 10px 0 rgba(26,20,17,0.25)",
            }}
          >
            {n.preset && (
              <div style={{ width: 68, height: 68, borderRadius: "50%", backgroundColor: "#FEF3C7", border: `4px solid ${theme.ink}`, margin: "-46px auto 6px", overflow: "hidden" }}>
                <svg width={68} height={68} viewBox="0 0 68 68">
                  <ChubbyStickRig config={resolveToonCast(n.preset)} x={34} y={34 + 182 * 0.28} scale={0.28} hideShadow seed={i + 1} mood="idle" viseme="X" />
                </svg>
              </div>
            )}
            <div style={{ fontSize: 23, fontWeight: 900, color: theme.ink }}>{n.label}</div>
            {n.role && <div style={{ fontSize: 16, fontWeight: 800, color: theme.accent2, marginTop: 2 }}>{n.role}</div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 5. Animated Bar Chart with Interactive Host */
export const AnimatedChartHostShot: React.FC<{
  theme: ToonChannelTheme;
  title: string;
  subtitle?: string;
  bars: ChartBarSpec[];
  host?: EdutainmentActorLite;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, title, subtitle, bars, host, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const maxV = Math.max(1, ...bars.map((b) => b.value));
  const hostCfg = resolveToonCast(host?.preset || "bo_dia_ly");

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      <div
        style={{
          position: "absolute",
          top: isLong ? 112 : 458,
          left: isLong ? 74 : 52,
          width: isLong ? width * 0.64 : width - 104,
          backgroundColor: "#FFFDF7",
          border: `7px solid ${theme.ink}`,
          borderRadius: 30,
          padding: isLong ? "34px 42px" : "30px 30px",
          boxShadow: "0 14px 0 rgba(26,20,17,0.22)",
        }}
      >
        <div style={{ fontSize: 19, fontWeight: 900, color: theme.accent2, letterSpacing: 1.8 }}>{subtitle || "SỐ LIỆU MINH HỌA"}</div>
        <div style={{ fontFamily: theme.headingFont, fontSize: isLong ? 42 : 36, fontWeight: 900, color: theme.ink, marginTop: 6, marginBottom: 28 }}>
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {bars.map((b, i) => {
            const p = spring({ frame: Math.max(0, localFrame - i * 10), fps, config: { damping: 14, stiffness: 100 } });
            const pct = Math.max(8, (b.value / maxV) * 100) * p;
            return (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 900, color: theme.ink, marginBottom: 8 }}>
                  <span>{b.label}</span>
                  <span style={{ color: b.highlight ? theme.accent2 : theme.ink }}>{b.display}</span>
                </div>
                <div style={{ width: "100%", height: 42, backgroundColor: "#E5E7EB", borderRadius: 12, border: `4px solid ${theme.ink}`, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", backgroundColor: b.color || (b.highlight ? theme.accent2 : theme.accent) }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ChubbyStickRig
          config={hostCfg}
          x={isLong ? width * 0.82 : width * 0.5}
          y={isLong ? height - 285 : 1320}
          scale={isLong ? 1.62 : 1.08}
          facing={isLong ? -1 : 1}
          mood={host?.mood ?? "shocked"}
          action={host?.action ?? "point_up"}
          prop={host?.prop ?? "pointer"}
          viseme={computeViseme(host?.mood, host?.talk ?? true, host?.seed ?? 7)}
          showLabel
          seed={host?.seed ?? 7}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 6. Sepia Flashback Cinema Frame (aged film + sprockets + dust + year stamp) */
export const FlashbackOverlay: React.FC<{
  yearTag: string;
  width: number;
  height: number;
}> = ({ yearTag, width, height }) => {
  const frame = useCurrentFrame();
  const flicker = 0.04 + (Math.sin(frame * 1.9) * 0.02);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(120, 74, 34, 0.34)", mixBlendMode: "multiply" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle, rgba(0,0,0,0) 48%, rgba(28,16,8,0.68) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#FEF3C7", opacity: flicker }} />
      {/* Film sprocket edges */}
      {[0, width - 38].map((sx, idx) => (
        <div key={idx} style={{ position: "absolute", left: sx, top: 0, width: 38, height, backgroundColor: "#140D08" }}>
          {Array.from({ length: 18 }).map((_, hi) => (
            <div key={hi} style={{ width: 20, height: 30, backgroundColor: "#E7D3B0", opacity: 0.35, borderRadius: 4, margin: "28px auto" }} />
          ))}
        </div>
      ))}
      <div style={{ position: "absolute", top: width > height ? 132 : 418, right: 62, backgroundColor: "#2C1D11", color: "#FDE68A", border: "4px solid #F59E0B", borderRadius: 12, padding: "8px 22px", fontSize: 26, fontWeight: 900, letterSpacing: 2 }}>
        HỒI ỨC · {yearTag}
      </div>
    </AbsoluteFill>
  );
};

/** 7. Side-Scroll Chase / Action Scene */
export const SideScrollChaseShot: React.FC<{
  theme: ToonChannelTheme;
  chaser: EdutainmentActorLite;
  runner: EdutainmentActorLite;
  bannerText?: string;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, chaser, runner, bannerText, localFrame, width, height, computeViseme }) => {
  const isLong = width > height;
  const scroll = (localFrame * 14) % 240;
  const floorY = isLong ? 775 : 1440;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        {/* Scrolling distant hills (move left->right so characters run right->left) */}
        <path
          d={`M ${-240 + scroll} ${floorY - 120} Q ${80 + scroll} ${floorY - 300} ${380 + scroll} ${floorY - 120} T ${980 + scroll} ${floorY - 120} T ${1580 + scroll} ${floorY - 120} T ${2180 + scroll} ${floorY - 120} L ${width + 240} ${floorY} L -240 ${floorY} Z`}
          fill={theme.accent}
          opacity={0.22}
        />
        {/* Scrolling road */}
        <rect x={0} y={floorY - 14} width={width} height={height - floorY + 80} fill="#9A7248" stroke={theme.ink} strokeWidth={6} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={i * 240 - 240 + scroll} y={floorY + 34} width={110} height={14} rx={7} fill="#FEF3C7" opacity={0.45} />
        ))}
        {/* Speed dust lines (move left->right matching right->left run!) */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={((localFrame * 28 + i * 280) % (width + 200)) - 100} y1={floorY - 260 + i * 68} x2={((localFrame * 28 + i * 280) % (width + 200)) + 140} y2={floorY - 260 + i * 68} stroke={theme.ink} strokeOpacity={0.2} strokeWidth={5} strokeLinecap="round" />
        ))}
        <ChubbyStickRig
          config={resolveToonCast(runner.preset, runner.label ? { label: runner.label } : undefined)}
          x={isLong ? width * 0.30 : 285}
          y={floorY + 6}
          scale={isLong ? 1.56 : 1.52}
          facing={-1}
          headView="side"
          mood={runner.mood ?? "sweat_panic"}
          action="run"
          prop={runner.prop ?? "none"}
          viseme={computeViseme(runner.mood, runner.talk, 2)}
          showLabel
          seed={2}
        />
        <ChubbyStickRig
          config={resolveToonCast(chaser.preset, chaser.label ? { label: chaser.label } : undefined)}
          x={isLong ? width * 0.70 : 790}
          y={floorY + 6}
          scale={isLong ? 1.56 : 1.52}
          facing={-1}
          headView="side"
          mood={chaser.mood ?? "angry"}
          action="run"
          prop={chaser.prop ?? "sword"}
          viseme={computeViseme(chaser.mood, chaser.talk, 1)}
          showLabel
          seed={1}
        />
      </svg>
      {bannerText && (
        <div style={{ position: "absolute", top: isLong ? 112 : 458, left: "50%", transform: "translateX(-50%)", backgroundColor: theme.accent2, color: "#FEF08A", border: `5px solid ${theme.ink}`, borderRadius: 99, padding: "12px 34px", fontSize: 30, fontWeight: 900, whiteSpace: "nowrap" }}>
          {bannerText}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 8. Elevated Court / Royal Tribunal / Village Council Shot */
export const CourtTribunalShot: React.FC<{
  theme: ToonChannelTheme;
  judge: EdutainmentActorLite;
  accused: EdutainmentActorLite;
  headline?: string;
  verdictBadge?: string;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, judge, accused, headline, verdictBadge, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const slam = spring({ frame: Math.max(0, localFrame - 18), fps, config: { damping: 10, stiffness: 180 } });

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} dark />
      {/* Grand red/gold pillars */}
      {[isLong ? 120 : 64, isLong ? width - 170 : width - 114].map((px, i) => (
        <div key={i} style={{ position: "absolute", left: px, top: 0, width: 52, height, backgroundColor: theme.accent2, borderLeft: `6px solid ${theme.ink}`, borderRight: `6px solid ${theme.ink}`, opacity: 0.72 }} />
      ))}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Elevated judge dais */}
        <rect x={isLong ? width * 0.25 : 150} y={isLong ? 416 : 678} width={isLong ? width * 0.5 : width - 300} height={isLong ? 104 : 160} rx={16} fill="#5C3A21" stroke={theme.ink} strokeWidth={8} />
        <ChubbyStickRig
          config={resolveToonCast(judge.preset, judge.label ? { label: judge.label } : undefined)}
          x={width * 0.5}
          y={isLong ? 452 : 720}
          scale={isLong ? 1.12 : 1.58}
          mood={judge.mood ?? "smug"}
          action={judge.action ?? "point_up"}
          prop={judge.prop ?? "fan"}
          viseme={computeViseme(judge.mood, judge.talk ?? true, 1)}
          hideShadow
          seed={1}
        />
        <rect x={isLong ? width * 0.27 : 170} y={isLong ? 444 : 712} width={isLong ? width * 0.46 : width - 340} height={78} rx={12} fill="#7C4F2C" stroke={theme.ink} strokeWidth={7} />
        {/* Lower floor & defendant */}
        <rect x={0} y={isLong ? 720 : 1380} width={width} height={height} fill="#362417" stroke={theme.ink} strokeWidth={6} />
        <ChubbyStickRig
          config={resolveToonCast(accused.preset, accused.label ? { label: accused.label } : undefined)}
          x={width * 0.5}
          y={isLong ? 816 : 1495}
          scale={isLong ? 1.24 : 1.62}
          mood={accused.mood ?? "shocked"}
          action={accused.action ?? "panic_wave"}
          prop={accused.prop ?? "none"}
          viseme={computeViseme(accused.mood, accused.talk, 2)}
          showLabel
          seed={2}
        />
      </svg>
      {headline && (
        <div style={{ position: "absolute", top: isLong ? 106 : 458, left: "50%", transform: "translateX(-50%)", maxWidth: isLong ? width - 320 : width - 160, backgroundColor: "#FFFDF7", border: `5px solid ${theme.ink}`, borderRadius: 20, padding: "8px 28px", fontSize: 25, fontWeight: 900, color: theme.ink, textAlign: "center", lineHeight: 1.25 }}>
          {headline}
        </div>
      )}
      {verdictBadge && (
        <div style={{ position: "absolute", top: isLong ? 330 : 865, left: isLong ? "63%" : "50%", transform: `${isLong ? "" : "translateX(-50%) "}scale(${interpolate(slam, [0, 1], [1.9, 1])}) rotate(-6deg)`, opacity: Math.min(1, slam * 2), backgroundColor: "rgba(185,28,28,0.95)", color: "#FEF08A", border: "6px solid #FEF08A", borderRadius: 16, padding: "10px 30px", fontSize: isLong ? 33 : 36, fontWeight: 900, letterSpacing: 3, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(0,0,0,0.42)" }}>
          {verdictBadge}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 9. Peephole / Window / Mirror POV Shot */
export const PeepholePovOverlay: React.FC<{
  label?: string;
  width: number;
  height: number;
}> = ({ label, width, height }) => {
  const isLong = width > height;
  const cx = width / 2;
  const cy = isLong ? height * 0.49 : height * 0.65;
  const r = isLong ? height * 0.32 : Math.min(width, height) * 0.39;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <defs>
          <mask id="peep-mask">
            <rect width={width} height={height} fill="white" />
            <circle cx={cx} cy={cy} r={r} fill="black" />
          </mask>
        </defs>
        <rect width={width} height={height} fill="#0F0B08" opacity={0.95} mask="url(#peep-mask)" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F59E0B" strokeWidth={12} />
        <circle cx={cx} cy={cy} r={r - 12} fill="none" stroke="#1A1411" strokeWidth={6} />
      </svg>
      {label && (
        <div style={{ position: "absolute", top: Math.max(isLong ? 104 : 168, cy - r - 64), left: "50%", transform: "translateX(-50%)", backgroundColor: "rgba(15,11,8,0.88)", border: "3px solid #F59E0B", borderRadius: 99, padding: "6px 24px", color: "#FDE68A", fontSize: 23, fontWeight: 900, letterSpacing: 2, whiteSpace: "nowrap" }}>
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 10. Real Archival Photo / Document on Wooden Desk + Cartoon Host + Red Stamp! */
export const ArchiveDeskShot: React.FC<{
  theme: ToonChannelTheme;
  imageSrc: string;
  photoTitle: string;
  sourceLabel: string;
  stampText?: string;
  noteText?: string;
  host?: EdutainmentActorLite;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, imageSrc, photoTitle, sourceLabel, stampText, noteText, host, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const stampPop = spring({ frame: Math.max(0, localFrame - 20), fps, config: { damping: 9, stiffness: 200 } });
  const slideIn = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 110 } });
  const hostCfg = resolveToonCast(host?.preset || "bo_van_host");

  const cardW = isLong ? 640 : 680;
  const imgH = isLong ? 410 : 370;

  return (
    <AbsoluteFill>
      {/* Rich wooden archival table / map glass desk */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: theme.deskBg }} />
      <HalftoneOverlay color="#FFFFFF" opacity={0.04} spacing={30} id="desk-ht" />

      {/* Physical Taped Polaroid / Archival Print */}
      <div
        style={{
          position: "absolute",
          left: isLong ? 120 : (width - cardW) / 2,
          top: isLong ? 124 : 458,
          width: cardW,
          transform: `rotate(-2.2deg) translateY(${interpolate(slideIn, [0, 1], [-80, 0])}px)`,
          backgroundColor: "#FFFDF7",
          border: `6px solid ${theme.ink}`,
          borderRadius: 12,
          padding: "22px 22px 28px",
          boxShadow: "0 24px 38px rgba(0,0,0,0.48)",
        }}
      >
        {/* Masking tape strips */}
        <div style={{ position: "absolute", top: -18, left: 68, width: 120, height: 34, backgroundColor: "rgba(253,230,138,0.82)", transform: "rotate(-6deg)", border: "1px solid rgba(0,0,0,0.12)" }} />
        <div style={{ position: "absolute", top: -18, right: 68, width: 120, height: 34, backgroundColor: "rgba(253,230,138,0.82)", transform: "rotate(5deg)", border: "1px solid rgba(0,0,0,0.12)" }} />

        <div style={{ position: "relative", width: "100%", height: imgH, overflow: "hidden", borderRadius: 6, border: `3px solid ${theme.ink}`, backgroundColor: "#1F1B18" }}>
          <Img src={staticFile(imageSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          {/* Slammed Red Rubber Stamp anchored cleanly in upper-right image corner so it never covers captions below */}
          <div
            style={{
              position: "absolute",
              right: 16,
              top: 18,
              transform: `scale(${interpolate(stampPop, [0, 1], [2.4, 1])}) rotate(-11deg)`,
              opacity: Math.min(1, stampPop * 2.5),
              border: `6px solid ${theme.accent2}`,
              color: theme.accent2,
              backgroundColor: "rgba(255,253,247,0.92)",
              padding: "6px 18px",
              borderRadius: 10,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 2.5,
              boxShadow: "0 6px 14px rgba(0,0,0,0.28)",
            }}
          >
            {stampText || theme.defaultStamp}
          </div>
        </div>
        <div style={{ fontFamily: theme.headingFont, fontSize: 28, fontWeight: 900, color: theme.ink, marginTop: 14, lineHeight: 1.25 }}>
          {photoTitle}
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#57534E", marginTop: 4 }}>
          Nguồn: {sourceLabel}
        </div>
      </div>

      {/* Handwritten Sticky Note */}
      {noteText && (
        <div
          style={{
            position: "absolute",
            right: isLong ? 90 : 56,
            top: isLong ? 124 : 985,
            width: isLong ? 470 : 490,
            transform: "rotate(2.4deg)",
            backgroundColor: "#FEF08A",
            border: `5px solid ${theme.ink}`,
            borderRadius: 10,
            padding: "20px 26px",
            fontFamily: "Be Vietnam Pro, sans-serif",
            fontSize: 24,
            fontWeight: 800,
            color: theme.ink,
            lineHeight: 1.38,
            boxShadow: "0 14px 24px rgba(0,0,0,0.36)",
          }}
        >
          📌 {noteText}
        </div>
      )}

      {/* Cartoon Host Interacting With the Desk! */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ChubbyStickRig
          config={hostCfg}
          x={isLong ? width * 0.78 : 255}
          y={isLong ? height - 285 : 1350}
          scale={isLong ? 1.58 : 1.24}
          facing={isLong ? -1 : 1}
          headView="three_quarter"
          mood={host?.mood ?? "smug"}
          action={host?.action ?? "point_up"}
          prop={host?.prop ?? "pointer"}
          viseme={computeViseme(host?.mood, host?.talk ?? true, host?.seed ?? 8)}
          showLabel
          seed={host?.seed ?? 8}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 11. Thought Bubble / Dream Cloud (shows a mini scene inside character's mind!) */
export const ThoughtBubbleShot: React.FC<{
  theme: ToonChannelTheme;
  thinker: EdutainmentActorLite;
  dreamActor?: EdutainmentActorLite;
  bubbleText: string;
  bubbleStyle?: "thought" | "dream";
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, thinker, dreamActor, bubbleText, bubbleStyle = "dream", localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 120 } });
  const floatY = Math.sin(localFrame * 0.08) * 10;

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      {/* Giant Dream / Thought Cloud (generous rounded pill shape so Vietnamese quotes never clip!) */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 120 : 458,
          left: isLong ? width * 0.31 : 64,
          width: isLong ? 1080 : width - 128,
          minHeight: isLong ? 420 : 520,
          maxHeight: isLong ? 540 : 680,
          transform: `translateY(${floatY}px) scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
          backgroundColor: bubbleStyle === "dream" ? "#FFF7ED" : "#FFFFFF",
          border: `8px solid ${theme.ink}`,
          borderRadius: bubbleStyle === "dream" ? 72 : 52,
          boxShadow: "0 18px 0 rgba(26,20,17,0.22)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isLong ? "34px 64px" : "42px 54px",
          boxSizing: "border-box",
          textAlign: "center",
        }}
      >
        {dreamActor && (
          <svg width={220} height={200} viewBox="0 0 220 200" style={{ flexShrink: 0 }}>
            <ChubbyStickRig
              config={resolveToonCast(dreamActor.preset, dreamActor.label ? { label: dreamActor.label } : undefined)}
              x={110}
              y={108 + 182 * 0.8}
              scale={0.8}
              mood={dreamActor.mood ?? "happy"}
              action={dreamActor.action ?? "jump"}
              prop={dreamActor.prop ?? "none"}
              viseme="X"
              hideShadow
              seed={4}
            />
          </svg>
        )}
        <div
          style={{
            fontFamily: theme.headingFont,
            fontSize: isLong ? 34 : 36,
            fontWeight: 900,
            color: theme.ink,
            marginTop: 10,
            lineHeight: 1.32,
            maxWidth: "100%",
            wordWrap: "break-word",
            overflowWrap: "break-word",
          }}
        >
          “{bubbleText}”
        </div>
      </div>

      {/* Rising mini bubble dots */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <circle cx={isLong ? width * 0.295 : 370} cy={isLong ? 515 : 880} r={26} fill="#FFFFFF" stroke={theme.ink} strokeWidth={6} />
        <circle cx={isLong ? width * 0.25 : 320} cy={isLong ? 575 : 970} r={18} fill="#FFFFFF" stroke={theme.ink} strokeWidth={5} />
        <ChubbyStickRig
          config={resolveToonCast(thinker.preset, thinker.label ? { label: thinker.label } : undefined)}
          x={isLong ? width * 0.17 : 260}
          y={isLong ? height - 285 : 1320}
          scale={isLong ? 1.62 : 1.08}
          facing={1}
          mood={thinker.mood ?? "thinking"}
          action={thinker.action ?? "idle"}
          prop={thinker.prop ?? "none"}
          viseme={computeViseme(thinker.mood, thinker.talk, 1)}
          showLabel
          seed={1}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 12. Metaphor Balance Scale (weighing 2 forces / evidence / perspectives) */
export const MetaphorScaleShot: React.FC<{
  theme: ToonChannelTheme;
  title: string;
  leftLabel: string;
  rightLabel: string;
  /** Positive tilts RIGHT heavier, negative tilts LEFT heavier (-1..1) */
  tilt?: number;
  localFrame: number;
  width: number;
  height: number;
}> = ({ theme, title, leftLabel, rightLabel, tilt = 0.65, localFrame, width, height }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const p = spring({ frame: localFrame, fps, config: { damping: 9, stiffness: 65 } });
  const deg = interpolate(p, [0, 1], [0, tilt * 16]);
  const cx = width / 2;
  const pivotY = isLong ? 375 : 740;
  const beamW = isLong ? 860 : 680;

  return (
    <AbsoluteFill>
      <ChannelMaterialSurface theme={theme} width={width} height={height} />
      <div style={{ position: "absolute", top: isLong ? 112 : 458, left: 60, right: 60, textAlign: "center", fontFamily: theme.headingFont, fontSize: isLong ? 48 : 44, fontWeight: 900, color: theme.ink }}>
        {title}
      </div>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Center Pillar */}
        <rect x={cx - 18} y={pivotY} width={36} height={isLong ? 290 : 420} rx={8} fill="#78350F" stroke={theme.ink} strokeWidth={7} />
        <rect x={cx - 140} y={pivotY + (isLong ? 270 : 400)} width={280} height={38} rx={12} fill="#451A03" stroke={theme.ink} strokeWidth={7} />
        {/* Tilting beam */}
        <g transform={`translate(${cx}, ${pivotY}) rotate(${deg})`}>
          <rect x={-beamW / 2} y={-14} width={beamW} height={28} rx={14} fill={theme.accent} stroke={theme.ink} strokeWidth={7} />
          {/* Left tray */}
          <g transform={`translate(${-beamW / 2 + 24}, 12) rotate(${-deg})`}>
            <line x1={0} y1={0} x2={-78} y2={130} stroke={theme.ink} strokeWidth={5} />
            <line x1={0} y1={0} x2={78} y2={130} stroke={theme.ink} strokeWidth={5} />
            <rect x={-165} y={130} width={330} height={92} rx={18} fill="#FEF3C7" stroke={theme.ink} strokeWidth={6} />
            <text x={0} y={184} textAnchor="middle" fill={theme.ink} fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={900}>
              {leftLabel}
            </text>
          </g>
          {/* Right tray */}
          <g transform={`translate(${beamW / 2 - 24}, 12) rotate(${-deg})`}>
            <line x1={0} y1={0} x2={-78} y2={130} stroke={theme.ink} strokeWidth={5} />
            <line x1={0} y1={0} x2={78} y2={130} stroke={theme.ink} strokeWidth={5} />
            <rect x={-165} y={130} width={330} height={92} rx={18} fill={theme.accent2} stroke={theme.ink} strokeWidth={6} />
            <text x={0} y={184} textAnchor="middle" fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={900}>
              {rightLabel}
            </text>
          </g>
        </g>
        <circle cx={cx} cy={pivotY} r={24} fill="#FEF08A" stroke={theme.ink} strokeWidth={7} />
      </svg>
    </AbsoluteFill>
  );
};

/** 13. Retro CRT TV Breaking News Broadcast */
export const RetroTvNewsShot: React.FC<{
  theme: ToonChannelTheme;
  anchor: EdutainmentActorLite;
  headline: string;
  ticker: string;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: VisemeFn;
}> = ({ theme, anchor, headline, ticker, localFrame, width, height, computeViseme }) => {
  const isLong = width > height;
  const tvW = isLong ? 1140 : 920;
  const tvH = isLong ? 650 : 860;
  const scrollX = -((localFrame * 4.5) % 900);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E293B", justifyContent: "center", alignItems: "center" }}>
      <HalftoneOverlay color="#FFFFFF" opacity={0.04} spacing={24} id="tv-ht" />
      <div style={{ width: tvW, height: tvH, backgroundColor: "#6B4226", border: `10px solid ${theme.ink}`, borderRadius: 48, padding: 34, boxShadow: "0 24px 0 rgba(0,0,0,0.45)", marginTop: isLong ? -42 : -110 }}>
        {/* CRT Glass Screen */}
        <div style={{ width: "100%", height: "100%", backgroundColor: "#0F172A", border: `8px solid ${theme.ink}`, borderRadius: 34, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 24, left: 26, backgroundColor: "#DC2626", color: "#FFFFFF", padding: "8px 22px", borderRadius: 10, fontSize: 24, fontWeight: 900, letterSpacing: 2 }}>
            ● BẢN TIN NÓNG
          </div>
          <svg width={tvW - 68} height={tvH - 68} style={{ position: "absolute", inset: 0 }}>
            <ChubbyStickRig
              config={resolveToonCast(anchor.preset, anchor.label ? { label: anchor.label } : undefined)}
              x={(tvW - 68) / 2}
              y={isLong ? 455 : 620}
              scale={isLong ? 1.82 : 2.05}
              mood={anchor.mood ?? "shocked"}
              action={anchor.action ?? "talk"}
              prop={anchor.prop ?? "none"}
              viseme={computeViseme(anchor.mood, true, 3)}
              hideShadow
              seed={3}
            />
          </svg>
          {/* Headline banner */}
          <div style={{ position: "absolute", bottom: 68, left: 0, right: 0, backgroundColor: "rgba(255,253,247,0.95)", color: theme.ink, padding: "10px 24px", fontSize: isLong ? 26 : 27, fontWeight: 900, lineHeight: 1.24, borderTop: `5px solid ${theme.accent2}` }}>
            {headline}
          </div>
          {/* Scrolling breaking ticker */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 68, backgroundColor: "#B91C1C", color: "#FEF08A", display: "flex", alignItems: "center", overflow: "hidden" }}>
            <div style={{ whiteSpace: "nowrap", fontSize: 26, fontWeight: 900, transform: `translateX(${scrollX}px)` }}>
              {ticker} &nbsp;&nbsp;•&nbsp;&nbsp; {ticker} &nbsp;&nbsp;•&nbsp;&nbsp; {ticker}
            </div>
          </div>
          {/* Subtle CRT scanlines */}
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 6px)", pointerEvents: "none" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
