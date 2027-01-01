import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import { ChubbyStickRig, ToonMood, ToonViseme } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { ToonWorldStage, hasWorldStage } from "./ToonWorldStages";
import { ExtraFootballActionMode, renderExtraFootballScene } from "./ToonFootballScenesExtra";

const INK = "#1A1411";

type VisemeFn = (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;

export type FootballActionMode =
  | "street_rain_futsal"
  | "brutal_era_tackles"
  | "dribble_slalom_run"
  | "curved_goal_shot"
  | "keeper_round_finish"
  | "injury_collapse_medics"
  | "hotel_hospital_crisis"
  | "rehab_crutches_gym"
  | "tunnel_locker_tension"
  | "trophy_confetti_glory"
  | "bus_fare_farewell"
  | "scout_discovery"
  | "standing_ovation_pitch"
  | ExtraFootballActionMode;

const BASE_FOOTBALL_MODES = new Set<string>([
  "street_rain_futsal",
  "brutal_era_tackles",
  "dribble_slalom_run",
  "curved_goal_shot",
  "keeper_round_finish",
  "injury_collapse_medics",
  "hotel_hospital_crisis",
  "rehab_crutches_gym",
  "tunnel_locker_tension",
  "trophy_confetti_glory",
  "bus_fare_farewell",
  "scout_discovery",
  "standing_ovation_pitch",
]);

export interface TimedDialogueBubble {
  speaker: "hero" | "partner" | "defender" | "keeper";
  text: string;
  fromPct?: number; // 0..1
  toPct?: number; // 0..1
}

export interface FootballActionSpec {
  mode: FootballActionMode;
  choreoId?: string;
  heroPreset: string;
  heroMood?: ToonMood;
  heroTalk?: boolean;
  heroLabel?: string;
  keeperPreset?: string;
  defenderPresets?: string[];
  partnerPreset?: string;
  supportPresets?: string[];
  weather?: "clear" | "rain" | "night_lights" | "golden" | "overcast";
  scoreFlash?: string; // e.g. "2 - 0"
  dayCounter?: string; // e.g. "NGÀY 730"
  dialogueBubbles?: TimedDialogueBubble[];
  direction?: "ltr" | "rtl";
}

const CartoonBall: React.FC<{
  x: number;
  y: number;
  r?: number;
  rotDeg?: number;
  rag?: boolean;
}> = ({ x, y, r = 17, rotDeg = 0, rag = false }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})`}>
    <ellipse cx={2} cy={r + 4} rx={r * 0.9} ry={5} fill="rgba(15,10,8,0.28)" />
    {rag ? (
      <>
        <circle cx={0} cy={0} r={r} fill="#D6C5A3" stroke={INK} strokeWidth={3.8} />
        <path d={`M ${-r * 0.65} ${-r * 0.35} Q 0 0 ${r * 0.65} ${-r * 0.45}`} fill="none" stroke="#78350F" strokeWidth={2.5} />
        <path d={`M ${-r * 0.7} ${r * 0.25} Q 0 ${r * 0.6} ${r * 0.7} ${r * 0.2}`} fill="none" stroke="#78350F" strokeWidth={2.5} />
        <path d={`M ${-r * 0.2} ${-r * 0.8} Q ${r * 0.2} 0 ${-r * 0.3} ${r * 0.8}`} fill="none" stroke="#B91C1C" strokeWidth={2.1} strokeDasharray="4 3" />
      </>
    ) : (
      <>
        <circle cx={0} cy={0} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={3.8} />
        <polygon points={`0,${-r * 0.42} ${r * 0.4},${-r * 0.1} ${r * 0.24},${r * 0.36} ${-r * 0.24},${r * 0.36} ${-r * 0.4},${-r * 0.1}`} fill="#18181B" />
        <path d={`M 0 ${-r * 0.42} L 0 ${-r * 0.9} M ${r * 0.4} ${-r * 0.1} L ${r * 0.85} ${-r * 0.28} M ${-r * 0.4} ${-r * 0.1} L ${-r * 0.85} ${-r * 0.28}`} stroke="#18181B" strokeWidth={2.2} />
      </>
    )}
  </g>
);

const GoalPostAnimated: React.FC<{
  x: number;
  floorY: number;
  scale?: number;
  ripple?: number; // 0..1
  facingLeft?: boolean;
}> = ({ x, floorY, scale = 1, ripple = 0, facingLeft = true }) => {
  const dir = facingLeft ? 1 : -1;
  const w = 128 * scale;
  const h = 250 * scale;
  const sway = Math.sin(ripple * Math.PI * 5) * ripple * 22;
  return (
    <g transform={`translate(${x}, ${floorY})`}>
      {/* Back rippling net mesh */}
      <path
        d={`M 0 ${-h} L ${dir * w} ${-h + 22} Q ${dir * (w + sway)} ${-h * 0.45} ${dir * (w - 8)} 0 L 0 0 Z`}
        fill="rgba(255,255,255,0.16)"
        stroke="rgba(241,245,249,0.75)"
        strokeWidth={2.5}
      />
      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={`nv-${f}`}
          x1={dir * w * f}
          y1={-h + 22 * f}
          x2={dir * (w * f + sway * f)}
          y2={0}
          stroke="rgba(241,245,249,0.6)"
          strokeWidth={1.8}
        />
      ))}
      {[0.2, 0.4, 0.6, 0.8].map((f) => (
        <path
          key={`nh-${f}`}
          d={`M 0 ${-h * f} Q ${dir * (w * 0.55 + sway * 0.7)} ${-h * f + 6} ${dir * (w + sway * 0.4)} ${-h * f + 18}`}
          fill="none"
          stroke="rgba(241,245,249,0.6)"
          strokeWidth={1.8}
        />
      ))}
      {/* Crisp white crossbar & front post */}
      <path d={`M 0 0 L 0 ${-h} L ${dir * w * 0.35} ${-h + 6}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M 0 0 L 0 ${-h} L ${dir * w * 0.35} ${-h + 6}`} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const RainLayer: React.FC<{ width: number; height: number; frame: number; count?: number }> = ({
  width,
  height,
  frame,
  count = 42,
}) => (
  <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: count }).map((_, i) => {
      const rx = ((i * 173 + frame * 11) % (width + 200)) - 100;
      const ry = ((i * 97 + frame * 36) % (height + 160)) - 80;
      return (
        <line
          key={i}
          x1={rx}
          y1={ry}
          x2={rx - 14}
          y2={ry + 44}
          stroke="rgba(186,230,253,0.42)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

const ConfettiLayer: React.FC<{ width: number; height: number; frame: number }> = ({ width, height, frame }) => {
  const palette = ["#FACC15", "#15803D", "#38BDF8", "#F8FAFC", "#F59E0B"];
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 56 }).map((_, i) => {
        const cx = ((i * 137 + Math.sin(frame * 0.08 + i) * 32) % width + width) % width;
        const cy = ((i * 89 + frame * (5 + (i % 4))) % (height + 60)) - 30;
        const rot = (frame * (4 + (i % 5)) + i * 31) % 360;
        return (
          <rect
            key={i}
            x={cx}
            y={cy}
            width={10 + (i % 6)}
            height={6 + (i % 4)}
            rx={1.5}
            fill={palette[i % palette.length]}
            transform={`rotate(${rot} ${cx} ${cy})`}
            opacity={0.92}
          />
        );
      })}
    </svg>
  );
};

const MicroSpeechBubble: React.FC<{
  x: number;
  y: number;
  text: string;
  opacity?: number;
}> = ({ x, y, text, opacity = 1 }) => {
  if (opacity <= 0.02 || !text.trim()) return null;
  const clampedX = Math.max(220, Math.min(1700, x));
  return (
    <div
      style={{
        position: "absolute",
        left: clampedX,
        top: Math.max(120, y),
        transform: `translate(-50%, -100%) scale(${0.92 + 0.08 * opacity})`,
        opacity,
        backgroundColor: "#FFFDF7",
        color: INK,
        border: `4.5px solid ${INK}`,
        borderRadius: 22,
        padding: "10px 22px",
        fontFamily: "Be Vietnam Pro, sans-serif",
        fontSize: 24,
        fontWeight: 900,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 0 rgba(15,10,8,0.28)",
        zIndex: 20,
        pointerEvents: "none",
      }}
    >
      {text}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -14,
          transform: "translateX(-50%)",
          width: 0,
          height: 0,
          borderLeft: "11px solid transparent",
          borderRight: "11px solid transparent",
          borderTop: `14px solid ${INK}`,
        }}
      />
    </div>
  );
};

export const ToonFootballAction: React.FC<{
  spec: FootballActionSpec;
  worldStageId: string;
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  floorY: number;
  computeViseme: VisemeFn;
}> = ({ spec, worldStageId, localFrame, durationFrames, width, height, floorY, computeViseme }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const prog = Math.min(1, localFrame / Math.max(1, durationFrames));
  const sc = isLong ? 1.38 : 1.06;
  const sx = (px1920: number) => (isLong ? px1920 : width * 0.5 + (px1920 - 960) * 0.58);
  const reverse = spec.direction === "rtl";
  const fx = (px1920: number) => (reverse ? width - sx(px1920) : sx(px1920));
  const faceDir: 1 | -1 = reverse ? -1 : 1;

  const heroCfg = resolveToonCast(spec.heroPreset, spec.heroLabel ? { label: spec.heroLabel } : undefined);
  const keeperCfg = resolveToonCast(spec.keeperPreset || "oliver_kahn_2002");
  const partnerCfg = resolveToonCast(spec.partnerPreset || "roberto_carlos_brazil");
  const defPresets = spec.defenderPresets?.length
    ? spec.defenderPresets
    : ["serie_a_butcher_defender", "serie_a_butcher_defender"];
  const defCfgs = defPresets.map((p) => resolveToonCast(p));

  const heroPos = { x: width * 0.5, y: floorY - 260 };
  const partnerPos = { x: fx(1320), y: floorY - 260 };
  const defPos = { x: fx(1140), y: floorY - 250 };
  const keeperPos = { x: fx(1580), y: floorY - 250 };

  const renderStage = () => (
    <ToonWorldStage
      stageId={hasWorldStage(worldStageId) ? worldStageId : "sport_stadium_night"}
      width={width}
      height={height}
      floorY={floorY}
      localFrame={localFrame}
      durationFrames={durationFrames}
    />
  );

  const renderContent = () => {
    if (!BASE_FOOTBALL_MODES.has(spec.mode)) {
      return renderExtraFootballScene({
        mode: spec.mode as ExtraFootballActionMode,
        scoreFlash: spec.scoreFlash,
        heroMood: spec.heroMood,
        heroTalk: spec.heroTalk,
        localFrame,
        durationFrames,
        width,
        height,
        floorY,
        prog,
        sc,
        fx,
        faceDir,
        heroCfg,
        partnerCfg,
        keeperCfg,
        defCfgs,
        computeViseme,
        heroPos,
        partnerPos,
        defPos,
        keeperPos,
      });
    }
    switch (spec.mode) {
      case "street_rain_futsal": {
        const hx = fx(interpolate(prog, [0, 1], [340, 1180]));
        const busX = interpolate(prog, [0, 1], [width + 380, -480]);
        const bx = hx + faceDir * (56 + Math.sin(localFrame * 0.45) * 14);
        const by = floorY - 12 - Math.abs(Math.sin(localFrame * 0.35)) * 18;
        heroPos.x = hx;
        heroPos.y = floorY - 230;
        partnerPos.x = fx(1470);
        partnerPos.y = floorY - 250;
        return (
          <>
            {/* Passing weathered Rio city bus in background */}
            <g transform={`translate(${busX}, ${floorY - 255})`} opacity={0.86}>
              <rect x={0} y={0} width={440} height={190} rx={24} fill="#1E3A8A" stroke={INK} strokeWidth={6} />
              <rect x={0} y={108} width={440} height={24} fill="#FACC15" />
              {[34, 118, 202, 286, 360].map((wx) => (
                <rect key={wx} x={wx} y={24} width={66} height={62} rx={8} fill="#93C5FD" stroke={INK} strokeWidth={4} />
              ))}
              <circle cx={96} cy={190} r={34} fill="#18181B" stroke={INK} strokeWidth={6} />
              <circle cx={344} cy={190} r={34} fill="#18181B" stroke={INK} strokeWidth={6} />
              <circle cx={96} cy={190} r={14} fill="#94A3B8" />
              <circle cx={344} cy={190} r={14} fill="#94A3B8" />
            </g>
            {/* Concrete rain puddles */}
            {[460, 880, 1290].map((px, i) => (
              <ellipse
                key={i}
                cx={fx(px)}
                cy={floorY + 18}
                rx={92 + Math.sin(localFrame * 0.25 + i) * 14}
                ry={14}
                fill="rgba(125,211,252,0.28)"
                stroke="rgba(186,230,253,0.45)"
                strokeWidth={2.5}
              />
            ))}
            {/* Partner (e.g. Mother Sonia cheering from doorway) */}
            {spec.partnerPreset && (
              <ChubbyStickRig
                config={partnerCfg}
                x={partnerPos.x}
                y={floorY + 4}
                scale={sc * 1.02}
                facing={-faceDir as 1 | -1}
                mood="happy"
                action="nod"
                viseme={computeViseme("happy", true, 5)}
                seed={5}
              />
            )}
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 4}
              scale={sc}
              facing={faceDir}
              mood={spec.heroMood ?? "happy"}
              action="dribble_sprint"
              viseme={computeViseme(spec.heroMood ?? "happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={bx} y={by} r={16} rotDeg={localFrame * 18 * faceDir} rag />
          </>
        );
      }

      case "brutal_era_tackles": {
        const hx = fx(interpolate(prog, [0, 1], [460, 1260]));
        const d1x = fx(interpolate(prog, [0, 0.55, 1], [1160, 860, 740]));
        const d2x = fx(interpolate(prog, [0, 0.72, 1], [1480, 1180, 1020]));
        const impactOn = prog > 0.38 && prog < 0.7;
        heroPos.x = hx;
        defPos.x = d1x;
        return (
          <>
            {/* Mud clods & impact shock rings */}
            {impactOn && (
              <g transform={`translate(${fx(840)}, ${floorY - 38})`}>
                <circle cx={0} cy={0} r={interpolate(prog, [0.38, 0.7], [18, 120])} fill="none" stroke="#EF4444" strokeWidth={8} opacity={interpolate(prog, [0.38, 0.7], [0.95, 0])} />
                {[[-42, -54], [24, -72], [58, -32], [-18, -86]].map(([dx, dy], i) => (
                  <ellipse key={i} cx={dx * (prog + 0.4)} cy={dy * (prog + 0.2)} rx={9} ry={6} fill="#78350F" />
                ))}
              </g>
            )}
            <ChubbyStickRig
              config={defCfgs[0]}
              x={d1x}
              y={floorY + 4}
              scale={sc * 1.02}
              facing={-faceDir as 1 | -1}
              mood="angry"
              action="slide_tackle"
              viseme="X"
              seed={2}
            />
            {defCfgs[1] && (
              <ChubbyStickRig
                config={defCfgs[1]}
                x={d2x}
                y={floorY + 4}
                scale={sc * 1.0}
                facing={-faceDir as 1 | -1}
                mood="angry"
                action={prog > 0.45 ? "slide_tackle" : "run"}
                viseme="X"
                seed={3}
              />
            )}
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY - (impactOn ? 46 : 0)}
              scale={sc * 1.04}
              facing={faceDir}
              mood={spec.heroMood ?? "shocked"}
              action={impactOn ? "jump" : "dribble_sprint"}
              viseme={computeViseme(spec.heroMood ?? "shocked", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={hx + faceDir * 68} y={floorY - 14 - (impactOn ? 38 : 0)} rotDeg={localFrame * 22 * faceDir} />
          </>
        );
      }

      case "dribble_slalom_run": {
        const hx = fx(interpolate(prog, [0, 1], [260, 1520]));
        const bounceY = Math.sin(prog * Math.PI * 5) * 26;
        heroPos.x = hx;
        defPos.x = fx(780);
        return (
          <>
            {/* Speed streaks behind dribbling hero */}
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1={hx - faceDir * (90 + i * 32)}
                y1={floorY - 190 + i * 44}
                x2={hx - faceDir * (220 + i * 46)}
                y2={floorY - 190 + i * 44}
                stroke="rgba(254,240,138,0.52)"
                strokeWidth={6 - i}
                strokeLinecap="round"
              />
            ))}
            {defCfgs.slice(0, 3).map((dc, idx) => {
              const targetX = fx(650 + idx * 310);
              const passed = reverse ? hx < targetX - 60 : hx > targetX + 60;
              return (
                <ChubbyStickRig
                  key={idx}
                  config={dc}
                  x={targetX}
                  y={floorY + 6}
                  scale={sc * 0.98}
                  facing={-faceDir as 1 | -1}
                  mood={passed ? "sweat_panic" : "angry"}
                  action={passed ? "slide_tackle" : "run"}
                  viseme="X"
                  seed={idx + 10}
                />
              );
            })}
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 4 - Math.abs(bounceY) * 0.45}
              scale={sc * 1.06}
              facing={faceDir}
              mood={spec.heroMood ?? "happy"}
              action="dribble_sprint"
              viseme={computeViseme(spec.heroMood ?? "happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={hx + faceDir * 72} y={floorY - 12 - Math.abs(Math.sin(localFrame * 0.42)) * 12} rotDeg={localFrame * 28 * faceDir} />
          </>
        );
      }

      case "curved_goal_shot": {
        const kickT = 0.24;
        const hitT = 0.72;
        const ballP = Math.max(0, Math.min(1, (prog - kickT) / (hitT - kickT)));
        const ripple = prog > hitT ? interpolate(prog, [hitT, 1], [1, 0]) : 0;
        const hx = fx(540);
        const goalX = fx(1580);
        const p0x = fx(630);
        const p1x = fx(1140);
        const p2x = fx(1620);
        const p0y = floorY - 18;
        const p1y = floorY - 340;
        const p2y = floorY - 185;
        const bx = (1 - ballP) * (1 - ballP) * p0x + 2 * (1 - ballP) * ballP * p1x + ballP * ballP * p2x;
        const by = (1 - ballP) * (1 - ballP) * p0y + 2 * (1 - ballP) * ballP * p1y + ballP * ballP * p2y;
        const keeperJump = Math.max(0, Math.min(1, (prog - 0.3) / 0.45));
        heroPos.x = hx;
        keeperPos.x = fx(interpolate(keeperJump, [0, 1], [1500, 1410]));
        return (
          <>
            <GoalPostAnimated x={goalX} floorY={floorY + 8} scale={isLong ? 1.32 : 0.92} ripple={ripple} facingLeft={!reverse} />
            {/* Curved fiery shot trail */}
            {prog >= kickT && (
              <path
                d={`M ${p0x} ${p0y} Q ${p1x} ${p1y} ${bx} ${by}`}
                fill="none"
                stroke="#FACC15"
                strokeWidth={9}
                strokeDasharray="18 10"
                opacity={0.78}
              />
            )}
            <ChubbyStickRig
              config={keeperCfg}
              x={keeperPos.x}
              y={floorY - keeperJump * 42}
              scale={sc * 1.0}
              facing={-faceDir as 1 | -1}
              mood="shocked"
              action={prog > 0.3 ? "keeper_dive" : "freekick_stance"}
              viseme="X"
              seed={9}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 4}
              scale={sc * 1.06}
              facing={faceDir}
              mood={prog > hitT ? "happy" : spec.heroMood ?? "smug"}
              action={prog > hitT ? "knee_slide" : prog > 0.16 ? "shoot_strike" : "freekick_stance"}
              viseme={computeViseme(spec.heroMood ?? "happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={bx} y={by} r={22} rotDeg={localFrame * 30 * faceDir} />
            {spec.scoreFlash && prog > hitT && (
              <div
                style={{
                  position: "absolute",
                  top: 118,
                  left: "50%",
                  transform: `translateX(-50%) scale(${spring({ frame: Math.max(0, localFrame - Math.floor(durationFrames * hitT)), fps, config: { damping: 10, stiffness: 180 } })})`,
                  backgroundColor: "#FACC15",
                  color: INK,
                  border: `6px solid ${INK}`,
                  borderRadius: 20,
                  padding: "10px 34px",
                  fontSize: 48,
                  fontWeight: 900,
                  boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
                }}
              >
                {spec.scoreFlash}
              </div>
            )}
          </>
        );
      }

      case "keeper_round_finish": {
        const hx = fx(interpolate(prog, [0, 0.55, 1], [360, 1180, 1340]));
        const goalX = fx(1600);
        const ripple = prog > 0.72 ? interpolate(prog, [0.72, 1], [1, 0]) : 0;
        const ballX = prog < 0.58 ? hx + faceDir * 68 : fx(interpolate(prog, [0.58, 0.75, 1], [1240, 1650, 1680]));
        heroPos.x = hx;
        keeperPos.x = fx(1040);
        return (
          <>
            <GoalPostAnimated x={goalX} floorY={floorY + 8} scale={isLong ? 1.28 : 0.9} ripple={ripple} facingLeft={!reverse} />
            <ChubbyStickRig
              config={keeperCfg}
              x={fx(interpolate(prog, [0, 0.45, 1], [1260, 1020, 920]))}
              y={floorY + 6}
              scale={sc * 1.02}
              facing={-faceDir as 1 | -1}
              mood={prog > 0.5 ? "shocked" : "angry"}
              action={prog > 0.36 ? "keeper_dive" : "run"}
              viseme="X"
              seed={8}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 4}
              scale={sc * 1.05}
              facing={faceDir}
              mood={prog > 0.72 ? "happy" : "smug"}
              action={prog > 0.72 ? "knee_slide" : prog > 0.54 ? "shoot_strike" : "dribble_sprint"}
              viseme={computeViseme("happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={ballX} y={floorY - 14 - Math.sin(Math.min(1, prog) * Math.PI) * 16} rotDeg={localFrame * 26 * faceDir} />
          </>
        );
      }

      case "injury_collapse_medics": {
        const down = prog > 0.32;
        const hx = fx(interpolate(prog, [0, 0.32, 1], [480, 900, 900]));
        const medX = fx(interpolate(prog, [0, 0.45, 1], [1740, 1460, 1180]));
        heroPos.x = hx;
        partnerPos.x = medX;
        return (
          <>
            {/* Red pain shock ring on knee snap */}
            {prog > 0.28 && prog < 0.6 && (
              <circle
                cx={hx + faceDir * 24}
                cy={floorY - 40}
                r={interpolate(prog, [0.28, 0.6], [12, 150])}
                fill="none"
                stroke="#EF4444"
                strokeWidth={10}
                opacity={interpolate(prog, [0.28, 0.6], [0.95, 0])}
              />
            )}
            {/* Medical stretcher rushing in */}
            <g transform={`translate(${medX + faceDir * 44}, ${floorY - 26})`}>
              <rect x={-110} y={-8} width={220} height={18} rx={6} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
              <line x1={-130} y1={1} x2={130} y2={1} stroke="#94A3B8" strokeWidth={8} />
              <rect x={-18} y={-4} width={36} height={10} fill="#EF4444" />
            </g>
            <ChubbyStickRig
              config={partnerCfg}
              x={medX}
              y={floorY + 4}
              scale={sc * 1.0}
              facing={-faceDir as 1 | -1}
              mood="sweat_panic"
              action={prog > 0.78 ? "talk" : "run"}
              prop="clipboard"
              viseme={computeViseme("sweat_panic", prog > 0.7, 6)}
              seed={6}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + (down ? 12 : 4)}
              scale={sc * 1.06}
              facing={faceDir}
              mood={down ? "sad" : "shocked"}
              action={down ? "clutch_knee_down" : "dribble_sprint"}
              viseme={computeViseme("sad", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={hx + faceDir * (140 + prog * 180)} y={floorY - 14} rotDeg={localFrame * 9} />
          </>
        );
      }

      case "hotel_hospital_crisis": {
        const bedX = width * 0.44;
        const beatPulse = Math.sin(localFrame * 0.35) > 0.7 ? 1 : 0.35;
        heroPos.x = bedX;
        heroPos.y = floorY - 310;
        partnerPos.x = bedX + 340;
        return (
          <>
            {/* Dark dramatic room vignette */}
            <rect x={0} y={0} width={width} height={height} fill="rgba(10,14,26,0.42)" />
            {/* Medical monitor / ECG board */}
            <g transform={`translate(${width * 0.73}, ${floorY - 380})`}>
              <rect x={-120} y={-85} width={240} height={170} rx={16} fill="#0F172A" stroke="#38BDF8" strokeWidth={5} />
              <polyline
                points="-95,10 -55,10 -38,-48 -18,52 4,-18 22,10 95,10"
                fill="none"
                stroke="#22C55E"
                strokeWidth={5}
                strokeLinejoin="round"
                opacity={beatPulse + 0.3}
              />
              <circle cx={92} cy={-58} r={9} fill="#EF4444" opacity={beatPulse} />
            </g>
            {/* Bed frame */}
            <g transform={`translate(${bedX}, ${floorY - 82})`}>
              <rect x={-210} y={0} width={420} height={44} rx={10} fill="#E2E8F0" stroke={INK} strokeWidth={6} />
              <rect x={-210} y={44} width={20} height={58} fill="#475569" stroke={INK} strokeWidth={5} />
              <rect x={190} y={44} width={20} height={58} fill="#475569" stroke={INK} strokeWidth={5} />
              <rect x={-196} y={-24} width={96} height={28} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
            </g>
            <ChubbyStickRig
              config={heroCfg}
              x={bedX + 18}
              y={floorY - 46}
              scale={sc * 1.02}
              facing={1}
              mood="sad"
              action="lie_bed"
              viseme={computeViseme("sad", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <ChubbyStickRig
              config={partnerCfg}
              x={partnerPos.x}
              y={floorY + 6}
              scale={sc * 1.0}
              facing={-1}
              mood="sweat_panic"
              action="panic_wave"
              viseme={computeViseme("sweat_panic", true, 4)}
              seed={4}
            />
          </>
        );
      }

      case "rehab_crutches_gym": {
        const hx = fx(interpolate(prog, [0, 1], [420, 1080]));
        heroPos.x = hx;
        partnerPos.x = fx(1440);
        return (
          <>
            {/* Advancing day counter flip-board */}
            <g transform={`translate(${width * 0.5}, 210)`}>
              <rect x={-180} y={-58} width={360} height={116} rx={18} fill="#FFFDF7" stroke={INK} strokeWidth={6} />
              <rect x={-180} y={-58} width={360} height={34} rx={12} fill="#DC2626" stroke={INK} strokeWidth={5} />
              <text x={0} y={-34} textAnchor="middle" fill="#FFFFFF" fontSize={18} fontWeight={900} letterSpacing={2}>
                PHỤC HỒI CHẤN THƯƠNG
              </text>
              <text x={0} y={32} textAnchor="middle" fill={INK} fontSize={44} fontWeight={900}>
                {spec.dayCounter || `NGÀY ${Math.round(interpolate(prog, [0, 1], [1, 730]))}`}
              </text>
            </g>
            {/* Sweat droplets */}
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M ${hx - 54 + i * 24} ${floorY - 270 + ((localFrame * 4 + i * 25) % 60)} q 6 12 0 18 q -6 -6 0 -18 z`}
                fill="#38BDF8"
                opacity={0.75}
              />
            ))}
            <ChubbyStickRig
              config={partnerCfg}
              x={partnerPos.x}
              y={floorY + 6}
              scale={sc * 1.0}
              facing={-faceDir as 1 | -1}
              mood="thinking"
              action="coach_tactic"
              prop="clipboard"
              viseme={computeViseme("thinking", true, 7)}
              seed={7}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 6}
              scale={sc * 1.04}
              facing={faceDir}
              mood={spec.heroMood ?? "thinking"}
              action="crutches_walk"
              prop="crutch"
              viseme={computeViseme(spec.heroMood ?? "thinking", spec.heroTalk ?? true, 1)}
              seed={1}
            />
          </>
        );
      }

      case "tunnel_locker_tension": {
        heroPos.x = fx(780);
        partnerPos.x = fx(1220);
        return (
          <>
            {/* Dramatic overhead tunnel spotlight cones */}
            <polygon points={`${fx(780)},0 ${fx(520)},${height} ${fx(1040)},${height}`} fill="rgba(254,240,138,0.12)" />
            <polygon points={`${fx(1220)},0 ${fx(980)},${height} ${fx(1480)},${height}`} fill="rgba(56,189,248,0.1)" />
            <ChubbyStickRig
              config={partnerCfg}
              x={partnerPos.x}
              y={floorY + 4}
              scale={sc * 1.02}
              facing={-faceDir as 1 | -1}
              mood="angry"
              action="coach_tactic"
              prop="tactics_board"
              viseme={computeViseme("angry", true, 11)}
              seed={11}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={heroPos.x}
              y={floorY + 4}
              scale={sc * 1.06}
              facing={faceDir}
              mood={spec.heroMood ?? "thinking"}
              action="freekick_stance"
              viseme={computeViseme(spec.heroMood ?? "thinking", spec.heroTalk ?? true, 1)}
              seed={1}
            />
          </>
        );
      }

      case "trophy_confetti_glory": {
        heroPos.x = width * 0.5;
        return (
          <>
            {/* Golden championship floodlight beams */}
            {[-260, 0, 260].map((off, i) => (
              <polygon
                key={i}
                points={`${width * 0.5 + off},0 ${width * 0.5 + off - 190},${height} ${width * 0.5 + off + 190},${height}`}
                fill="rgba(253,224,71,0.14)"
              />
            ))}
            {defCfgs.slice(0, 2).map((tc, i) => (
              <ChubbyStickRig
                key={i}
                config={tc}
                x={width * 0.5 + (i === 0 ? -310 : 310)}
                y={floorY + 6}
                scale={sc * 0.96}
                facing={i === 0 ? 1 : -1}
                mood="happy"
                action="jump"
                viseme="X"
                seed={i + 15}
              />
            ))}
            <ChubbyStickRig
              config={heroCfg}
              x={width * 0.5}
              y={floorY + 4}
              scale={sc * 1.14}
              facing={1}
              mood="happy"
              action="trophy_lift"
              prop="world_cup_trophy"
              viseme={computeViseme("happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
          </>
        );
      }

      case "bus_fare_farewell": {
        const hx = fx(interpolate(prog, [0, 1], [620, 1080]));
        heroPos.x = hx;
        partnerPos.x = fx(460);
        return (
          <>
            {/* Parked yellow intercity bus */}
            <g transform={`translate(${fx(1160) - 180}, ${floorY - 230})`}>
              <rect x={0} y={0} width={380} height={175} rx={22} fill="#F59E0B" stroke={INK} strokeWidth={6} />
              <rect x={28} y={24} width={88} height={64} rx={8} fill="#BAE6FD" stroke={INK} strokeWidth={4} />
              <rect x={136} y={24} width={88} height={64} rx={8} fill="#BAE6FD" stroke={INK} strokeWidth={4} />
              <rect x={244} y={24} width={96} height={64} rx={8} fill="#BAE6FD" stroke={INK} strokeWidth={4} />
              <circle cx={92} cy={175} r={32} fill="#18181B" stroke={INK} strokeWidth={6} />
              <circle cx={288} cy={175} r={32} fill="#18181B" stroke={INK} strokeWidth={6} />
            </g>
            <ChubbyStickRig
              config={partnerCfg}
              x={partnerPos.x}
              y={floorY + 4}
              scale={sc * 1.0}
              facing={faceDir}
              mood="sad"
              action="talk"
              viseme={computeViseme("sad", true, 6)}
              seed={6}
            />
            <ChubbyStickRig
              config={heroCfg}
              x={hx}
              y={floorY + 4}
              scale={sc * 1.02}
              facing={faceDir}
              mood="happy"
              action="walk"
              prop="rag_ball"
              viseme={computeViseme("happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
          </>
        );
      }

      case "scout_discovery": {
        heroPos.x = fx(680);
        partnerPos.x = fx(1320);
        return (
          <>
            <ChubbyStickRig
              config={heroCfg}
              x={heroPos.x}
              y={floorY + 4}
              scale={sc * 1.02}
              facing={faceDir}
              mood="happy"
              action="dribble_sprint"
              viseme={computeViseme("happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
            <CartoonBall x={heroPos.x + faceDir * 64} y={floorY - 12} rotDeg={localFrame * 20} />
            <ChubbyStickRig
              config={partnerCfg}
              x={partnerPos.x}
              y={floorY + 4}
              scale={sc * 1.0}
              facing={-faceDir as 1 | -1}
              mood="shocked"
              action="point_up"
              prop="clipboard"
              viseme={computeViseme("shocked", true, 9)}
              seed={9}
            />
          </>
        );
      }

      default: {
        // standing_ovation_pitch
        heroPos.x = width * 0.5;
        return (
          <>
            {[-200, 200].map((off, i) => (
              <polygon
                key={i}
                points={`${width * 0.5 + off},0 ${width * 0.5 + off - 150},${height} ${width * 0.5 + off + 150},${height}`}
                fill="rgba(255,255,255,0.1)"
              />
            ))}
            <ChubbyStickRig
              config={heroCfg}
              x={width * 0.5}
              y={floorY + 4}
              scale={sc * 1.12}
              facing={1}
              mood={spec.heroMood ?? "happy"}
              action={prog > 0.4 ? "bow" : "talk"}
              viseme={computeViseme(spec.heroMood ?? "happy", spec.heroTalk ?? true, 1)}
              seed={1}
            />
          </>
        );
      }
    }
  };

  // Pick currently active timed micro-bubble (3–6 words max!)
  const activeBubbles = (spec.dialogueBubbles || []).filter(
    (b) => prog >= (b.fromPct ?? 0.1) && prog <= (b.toPct ?? 0.85)
  );

  return (
    <AbsoluteFill>
      {renderStage()}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {renderContent()}
      </svg>
      {(spec.weather === "rain" || spec.mode === "street_rain_futsal") && (
        <RainLayer width={width} height={height} frame={localFrame} />
      )}
      {spec.mode === "trophy_confetti_glory" && (
        <ConfettiLayer width={width} height={height} frame={localFrame} />
      )}
      {activeBubbles.map((b, i) => {
        const pos =
          b.speaker === "hero"
            ? heroPos
            : b.speaker === "keeper"
            ? keeperPos
            : b.speaker === "defender"
            ? defPos
            : partnerPos;
        const fadeIn = interpolate(prog, [b.fromPct ?? 0.1, (b.fromPct ?? 0.1) + 0.06], [0, 1], { extrapolateRight: "clamp" });
        return <MicroSpeechBubble key={i} x={pos.x} y={pos.y - 48} text={b.text} opacity={fadeIn} />;
      })}
    </AbsoluteFill>
  );
};
