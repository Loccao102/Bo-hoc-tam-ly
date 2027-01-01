import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ChubbyStickRig, ToonAction, ToonMood, ToonProp, ToonViseme } from "./ChubbyStickRig";
import { ReactionPop } from "./CartoonStage";
import { resolveToonCast } from "./castPresets";

const INK = "#1A1411";

export type ToonShotType =
  | "wide_stage"
  | "closeup_bust"
  | "ots_left"
  | "ots_right"
  | "split_vs"
  | "map_pip"
  | "spotlight_stage"
  | "crowd_march"
  | "comic_triptych"
  // Edutainment / Storytelling v3 shots
  | "chapter_card"
  | "chalkboard_sketch"
  | "timeline_scroll"
  | "relation_graph"
  | "animated_chart_host"
  | "flashback_sepia"
  | "side_scroll_chase"
  | "court_tribunal"
  | "peephole_pov"
  | "archive_desk"
  | "thought_bubble"
  | "metaphor_scale"
  | "retro_tv_news"
  | "custom_scene"
  // Geo & Sport Embedded Pro Shots (v6)
  | "geo_real_map"
  | "sport_tactical_pitch"
  | "sport_hero_stage"
  // First-Person Legend Animated Action Cinema (v7)
  | "football_action";

export type ToonTransitionType = "cut" | "whip_left" | "whip_right" | "pop_zoom" | "flash" | "iris";

export interface ToonPanelSpec {
  bgColor: string;
  accentColor?: string;
  caption?: string;
  sfxText?: string;
  sfxColor?: string;
  actors: Array<{
    preset: string;
    label?: string;
    flagText?: string;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    facing?: 1 | -1;
    /** Offset X inside panel (-1..1 around center) */
    dx?: number;
    /** Offset Y adjustment */
    dy?: number;
    scale?: number;
    talk?: boolean;
    seed?: number;
  }>;
}

export interface SplitVsSpec {
  leftBg?: string;
  rightBg?: string;
  leftTitle?: string;
  rightTitle?: string;
  badgeText?: string;
  leftActor: {
    preset: string;
    label?: string;
    flagText?: string;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    talk?: boolean;
    seed?: number;
  };
  rightActor: {
    preset: string;
    label?: string;
    flagText?: string;
    mood?: ToonMood;
    action?: ToonAction;
    prop?: ToonProp;
    talk?: boolean;
    seed?: number;
  };
}

/** Crisp SVG halftone dot texture for classic comic-book punch */
export const HalftoneOverlay: React.FC<{
  color?: string;
  opacity?: number;
  spacing?: number;
  id?: string;
}> = ({ color = "#1A1411", opacity = 0.08, spacing = 22, id = "ht-dots" }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
    <defs>
      <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
        <circle cx={spacing / 2} cy={spacing / 2} r={spacing * 0.14} fill={color} />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

/** Radial sunburst background for dramatic close-up reactions */
export const CloseupBurstStage: React.FC<{
  width: number;
  height: number;
  bgColor?: string;
  rayColor?: string;
  cx?: number;
  cy?: number;
}> = ({ width, height, bgColor = "#F59E0B", rayColor = "#FDE047", cx, cy }) => {
  const frame = useCurrentFrame();
  const centerX = cx ?? width / 2;
  const centerY = cy ?? height * 0.54;
  const rot = frame * 0.35;
  const outer = Math.hypot(width, height);
  const rays = 18;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <rect x={-300} y={-300} width={width + 600} height={height + 600} fill={bgColor} />
      <g transform={`translate(${centerX}, ${centerY}) rotate(${rot})`}>
        {Array.from({ length: rays }).map((_, i) => {
          const a0 = (i / rays) * Math.PI * 2;
          const a1 = a0 + Math.PI / rays;
          return (
            <path
              key={i}
              d={`M 0 0 L ${Math.cos(a0) * outer} ${Math.sin(a0) * outer} L ${Math.cos(a1) * outer} ${Math.sin(a1) * outer} Z`}
              fill={rayColor}
              opacity={0.45}
            />
          );
        })}
      </g>
      <HalftoneOverlay color={INK} opacity={0.07} spacing={24} id="cu-ht" />
      <radialGradient id="cu-vig" cx="50%" cy="50%" r="72%">
        <stop offset="52%" stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(26,20,17,0.42)" />
      </radialGradient>
      <rect x={-200} y={-200} width={width + 400} height={height + 400} fill="url(#cu-vig)" />
    </svg>
  );
};

/** Moody theater spotlight with floating dust motes (great for monologue / twist / heartbreak) */
export const SpotlightOverlay: React.FC<{
  width: number;
  height: number;
  targetX: number;
  beamColor?: string;
}> = ({ width, height, targetX, beamColor = "#FEF3C7" }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.045) * 18;
  const tx = targetX + sway;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="spot-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={beamColor} stopOpacity="0.42" />
          <stop offset="70%" stopColor={beamColor} stopOpacity="0.16" />
          <stop offset="100%" stopColor={beamColor} stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id="spot-dark" cx={`${(tx / width) * 100}%`} cy="58%" r="58%">
          <stop offset="0%" stopColor="rgba(10,10,16,0.08)" />
          <stop offset="52%" stopColor="rgba(10,10,16,0.52)" />
          <stop offset="100%" stopColor="rgba(8,8,14,0.88)" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={width} height={height} fill="url(#spot-dark)" />
      <polygon points={`${width / 2 - 48},-40 ${width / 2 + 48},-40 ${tx + 310},${height + 40} ${tx - 310},${height + 40}`} fill="url(#spot-beam)" />
      {/* Ground spotlight puddle */}
      <ellipse cx={tx} cy={height * 0.77} rx={250} ry={42} fill={beamColor} opacity={0.18} />
      {/* Floating dust motes inside beam */}
      {Array.from({ length: 14 }).map((_, i) => {
        const seed = i * 97.3;
        const dx = tx + Math.sin(frame * 0.02 + seed) * (130 + (i % 5) * 28);
        const dy = ((frame * (0.65 + (i % 4) * 0.22) + i * 130) % (height * 0.72)) + height * 0.08;
        return (
          <circle
            key={i}
            cx={dx}
            cy={dy}
            r={2.5 + (i % 3) * 1.6}
            fill="#FFFBEB"
            opacity={0.32 + Math.sin(frame * 0.09 + seed) * 0.2}
          />
        );
      })}
    </svg>
  );
};

const readableLabelColor = (hex: string): string => {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return INK;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? INK : hex;
};

/** Diagonal comic-panel split-screen VS showdown */
export const DiagonalSplitVs: React.FC<{
  spec: SplitVsSpec;
  localFrame: number;
  width: number;
  height: number;
  computeViseme: (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;
}> = ({ spec, localFrame, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const slam = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const leftBg = spec.leftBg || "#991B1B";
  const rightBg = spec.rightBg || "#1E3A8A";
  const leftCfg = resolveToonCast(spec.leftActor.preset, {
    ...(spec.leftActor.label ? { label: spec.leftActor.label } : {}),
    ...(spec.leftActor.flagText ? { flagText: spec.leftActor.flagText } : {}),
  });
  const rightCfg = resolveToonCast(spec.rightActor.preset, {
    ...(spec.rightActor.label ? { label: spec.rightActor.label } : {}),
    ...(spec.rightActor.flagText ? { flagText: spec.rightActor.flagText } : {}),
  });

  // Portrait (9:16): horizontal diagonal slash top-vs-bottom for giant expressive busts!
  // Landscape (16:9): classic vertical diagonal slash left-vs-right!
  const topPoly = isLong
    ? `0,0 ${width * 0.56},0 ${width * 0.44},${height} 0,${height}`
    : `0,0 ${width},0 ${width},${height * 0.46} 0,${height * 0.56}`;
  const botPoly = isLong
    ? `${width * 0.56},0 ${width},0 ${width},${height} ${width * 0.44},${height}`
    : `0,${height * 0.56} ${width},${height * 0.46} ${width},${height} 0,${height}`;

  const slashCoords = isLong
    ? { x1: width * 0.56, y1: 0, x2: width * 0.44, y2: height }
    : { x1: 0, y1: height * 0.56, x2: width, y2: height * 0.46 };

  const slideA = interpolate(slam, [0, 1], [-220, 0]);
  const slideB = interpolate(slam, [0, 1], [220, 0]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="split-clip-a"><polygon points={topPoly} /></clipPath>
          <clipPath id="split-clip-b"><polygon points={botPoly} /></clipPath>
        </defs>

        {/* PANEL A */}
        <g clipPath="url(#split-clip-a)">
          <rect x={0} y={0} width={width} height={height} fill={leftBg} />
          {/* Action stripes */}
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={i * 180 - 120} y={-80} width={52} height={height + 160} fill="#FFFFFF" opacity={0.07} transform="rotate(-18 540 540)" />
          ))}
          <g transform={`translate(${slideA}, 0)`}>
            <ChubbyStickRig
              config={leftCfg}
              x={isLong ? width * 0.27 : width * 0.34}
              y={isLong ? height * 0.96 : height * 0.555}
              scale={isLong ? 2.48 : 2.38}
              facing={1}
              mood={spec.leftActor.mood ?? "angry"}
              action={spec.leftActor.action ?? "point_up"}
              prop={spec.leftActor.prop ?? "none"}
              viseme={computeViseme(spec.leftActor.mood, spec.leftActor.talk, spec.leftActor.seed ?? 1)}
              hideShadow
              seed={spec.leftActor.seed ?? 1}
            />
          </g>
        </g>

        {/* PANEL B */}
        <g clipPath="url(#split-clip-b)">
          <rect x={0} y={0} width={width} height={height} fill={rightBg} />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={i * 180 - 80} y={-80} width={44} height={height + 160} fill="#FEF08A" opacity={0.08} transform="rotate(14 540 960)" />
          ))}
          <g transform={`translate(${slideB}, 0)`}>
            <ChubbyStickRig
              config={rightCfg}
              x={isLong ? width * 0.73 : width * 0.66}
              y={isLong ? height * 0.96 : height * 0.865}
              scale={isLong ? 2.48 : 2.28}
              facing={-1}
              mood={spec.rightActor.mood ?? "smug"}
              action={spec.rightActor.action ?? "talk"}
              prop={spec.rightActor.prop ?? "none"}
              viseme={computeViseme(spec.rightActor.mood, spec.rightActor.talk, spec.rightActor.seed ?? 2)}
              hideShadow
              seed={spec.rightActor.seed ?? 2}
            />
          </g>
        </g>

        {/* Bold comic divider slash */}
        <line x1={slashCoords.x1} y1={slashCoords.y1} x2={slashCoords.x2} y2={slashCoords.y2} stroke={INK} strokeWidth={24} strokeLinecap="square" />
        <line x1={slashCoords.x1} y1={slashCoords.y1} x2={slashCoords.x2} y2={slashCoords.y2} stroke="#FDE047" strokeWidth={8} strokeLinecap="square" />

        {/* Center VS Badge */}
        <g transform={`translate(${width / 2}, ${isLong ? height / 2 : height * 0.51}) scale(${interpolate(slam, [0, 1], [0.4, 1])}) rotate(-8)`}>
          <polygon points="0,-78 24,-22 82,-32 34,8 66,64 2,34 -56,74 -34,12 -86,-22 -24,-24" fill="#FACC15" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <text x={0} y={18} textAnchor="middle" fill="#B91C1C" stroke="#FFFDF7" strokeWidth={5} paintOrder="stroke fill" fontFamily="Be Vietnam Pro, sans-serif" fontSize={54} fontWeight={900}>
            {spec.badgeText || "VS"}
          </text>
        </g>
      </svg>

      {/* Crisp character name tags tucked cleanly inside each panel */}
      <div
        style={{
          position: "absolute",
          top: isLong ? 110 : 168,
          right: isLong ? undefined : 46,
          left: isLong ? 54 : undefined,
          backgroundColor: "#FFFDF7",
          border: `5px solid ${INK}`,
          borderRadius: 18,
          padding: "10px 24px",
          fontSize: 28,
          fontWeight: 900,
          color: readableLabelColor(leftBg),
          boxShadow: "0 8px 0 rgba(26,20,17,0.35)",
          maxWidth: isLong ? 460 : 420,
          textAlign: isLong ? "left" : "right",
        }}
      >
        {spec.leftTitle || leftCfg.label}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: isLong ? 185 : 275,
          left: isLong ? undefined : 46,
          right: isLong ? 54 : undefined,
          backgroundColor: "#FFFDF7",
          border: `5px solid ${INK}`,
          borderRadius: 18,
          padding: "10px 24px",
          fontSize: 28,
          fontWeight: 900,
          color: readableLabelColor(rightBg),
          boxShadow: "0 8px 0 rgba(26,20,17,0.35)",
          maxWidth: isLong ? 460 : 420,
          textAlign: isLong ? "right" : "left",
        }}
      >
        {spec.rightTitle || rightCfg.label}
      </div>

      <HalftoneOverlay color="#FFFFFF" opacity={0.05} spacing={20} id="vs-ht" />
    </AbsoluteFill>
  );
};

/** 3-Panel Dynamic Sequential Comic Strip / Manga Layout */
export const ComicTriptychStage: React.FC<{
  panels: ToonPanelSpec[];
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  computeViseme: (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;
}> = ({ panels, localFrame, durationFrames, width, height, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const usePanels = panels.slice(0, 3);
  const gap = 20;
  const padX = isLong ? 56 : 52;
  const topY = isLong ? 112 : 168;
  const areaH = isLong ? height - 315 : 1290;
  const areaW = width - padX * 2;

  const panelW = isLong ? (areaW - gap * 2) / 3 : areaW;
  const panelH = isLong ? areaH : (areaH - gap * 2) / 3;
  const stagger = Math.max(12, Math.floor((durationFrames * 0.56) / Math.max(1, usePanels.length)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1411", overflow: "hidden" }}>
      <HalftoneOverlay color="#F59E0B" opacity={0.09} spacing={26} id="trip-bg-ht" />
      {usePanels.map((p, idx) => {
        const appear = spring({ frame: Math.max(0, localFrame - idx * stagger), fps, config: { damping: 12, stiffness: 150 } });
        const px = isLong ? padX + idx * (panelW + gap) : padX;
        const py = isLong ? topY : topY + idx * (panelH + gap);
        const tilt = idx === 1 ? (isLong ? 1.4 : -0.9) : idx === 0 ? -0.8 : 0.8;
        const clipId = `trip-panel-${idx}`;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: panelW,
              height: panelH,
              transform: `scale(${interpolate(appear, [0, 1], [0.78, 1])}) rotate(${tilt}deg)`,
              opacity: interpolate(appear, [0, 0.25], [0, 1], { extrapolateRight: "clamp" }),
              border: `8px solid ${INK}`,
              outline: `4px solid #FFFDF7`,
              borderRadius: 24,
              backgroundColor: p.bgColor,
              overflow: "hidden",
              boxShadow: "0 14px 0 rgba(0,0,0,0.45)",
            }}
          >
            <svg width={panelW} height={panelH} viewBox={`0 0 ${panelW} ${panelH}`}>
              <defs>
                <clipPath id={clipId}><rect x={0} y={0} width={panelW} height={panelH} rx={16} /></clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                {/* Diagonal speed stripe accent inside panel */}
                <rect x={-60} y={-40} width={panelW + 120} height={panelH + 80} fill={p.bgColor} />
                <polygon
                  points={`0,${panelH * 0.65} ${panelW},${panelH * 0.35} ${panelW},${panelH} 0,${panelH}`}
                  fill={p.accentColor || "#FFFFFF"}
                  opacity={0.14}
                />

                {p.actors.map((act, ai) => {
                  const cfg = resolveToonCast(act.preset, {
                    ...(act.label ? { label: act.label } : {}),
                    ...(act.flagText ? { flagText: act.flagText } : {}),
                  });
                  const ax = panelW * 0.5 + (act.dx ?? (p.actors.length === 1 ? 0 : ai === 0 ? -0.25 : 0.25)) * panelW;
                  const useScale = act.scale ?? (isLong ? 1.55 : p.actors.length === 1 ? 1.38 : 1.24);
                  const ay = (isLong ? panelH * 0.56 : panelH * 0.56) + 182 * useScale + (act.dy ?? 0);
                  return (
                    <ChubbyStickRig
                      key={ai}
                      config={cfg}
                      x={ax}
                      y={ay}
                      scale={useScale}
                      facing={act.facing ?? (ai % 2 === 0 ? 1 : -1)}
                      mood={act.mood ?? "happy"}
                      action={act.action ?? "talk"}
                      prop={act.prop ?? "none"}
                      viseme={computeViseme(act.mood, act.talk, act.seed ?? idx * 10 + ai + 1)}
                      hideShadow
                      seed={act.seed ?? idx * 10 + ai + 1}
                    />
                  );
                })}

                {p.sfxText && (
                  <ReactionPop
                    x={isLong ? panelW * 0.5 : panelW * 0.78}
                    y={isLong ? 88 : 96}
                    text={p.sfxText}
                    color={p.sfxColor || "#DC2626"}
                    scale={isLong ? 0.92 : 1.05}
                  />
                )}
              </g>
            </svg>

            {p.caption && (
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  left: 18,
                  maxWidth: isLong ? panelW - 36 : panelW * 0.56,
                  backgroundColor: "#FFFDF7",
                  border: `4.5px solid ${INK}`,
                  borderRadius: 14,
                  padding: "8px 18px",
                  fontSize: isLong ? 22 : 25,
                  fontWeight: 900,
                  color: INK,
                  boxShadow: "0 5px 0 rgba(26,20,17,0.3)",
                }}
              >
                {p.caption}
              </div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Circular comic host presenter sticker for map_pip shots */
export const CornerPresenterBadge: React.FC<{
  preset: string;
  label?: string;
  mood?: ToonMood;
  action?: ToonAction;
  prop?: ToonProp;
  viseme: ToonViseme;
  accent?: string;
  side?: "left" | "right";
  isLong?: boolean;
  seed?: number;
}> = ({ preset, label, mood = "happy", action = "point_up", prop = "pointer", viseme, accent = "#F59E0B", side = "left", isLong = false, seed = 9 }) => {
  const cfg = resolveToonCast(preset, label ? { label } : undefined);
  const size = isLong ? 290 : 230;
  return (
    <div
      style={{
        position: "absolute",
        bottom: isLong ? 196 : 515,
        left: side === "left" ? (isLong ? 54 : 44) : undefined,
        right: side === "right" ? (isLong ? 54 : 44) : undefined,
        width: size,
        height: size,
        zIndex: 12,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: "#FEF3C7",
          border: `8px solid ${INK}`,
          outline: `5px solid ${accent}`,
          boxShadow: "0 14px 0 rgba(26,20,17,0.34)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={size / 2} fill="#FEF3C7" />
          <ChubbyStickRig
            config={cfg}
            x={size / 2}
            y={size * 0.44 + 182 * 1.38}
            scale={1.38}
            facing={side === "left" ? 1 : -1}
            mood={mood}
            action={action}
            prop={prop}
            viseme={viseme}
            hideShadow
            seed={seed}
          />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: -14,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: INK,
          color: "#FEF08A",
          border: `3.5px solid ${accent}`,
          borderRadius: 99,
          padding: "5px 18px",
          fontSize: 18,
          fontWeight: 900,
          whiteSpace: "nowrap",
        }}
      >
        {label || cfg.label}
      </div>
    </div>
  );
};
