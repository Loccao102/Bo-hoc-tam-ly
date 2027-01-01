import React from "react";
import { interpolate } from "remotion";
import { ChubbyStickConfig, ChubbyStickRig, ToonMood, ToonViseme } from "./ChubbyStickRig";

const INK = "#1A1411";

export type ExtraFootballActionMode =
  | "olimpico_six_minute_snap"
  | "paris_room208_afternoon_shutter"
  | "rio_1980s_hyperinflation_chalk"
  | "brutal_90s_mud_studs_era"
  | "serie_a_fortress_wall"
  | "bento_kitchen_coins_lamp"
  | "boyhood_bedroom_zico_poster"
  | "indoor_maple_futsal_sole_roll"
  | "empty_pocket_flamengo_bus_stop"
  | "sao_cristovao_fence_jairzinho"
  | "cruzeiro_mineirao_five_goals"
  | "keeper_blindspot_ball_steal"
  | "usa94_pasadena_bench_watch"
  | "transatlantic_airplane_snow_window"
  | "psv_snow_pitch_steam_blast"
  | "psv_physio_icepack_knee"
  | "camp_nou_shirt_pull_breakaway"
  | "robson_sideline_head_grab"
  | "ballon_dor_1997_spotlight"
  | "barca_rainy_office_departure"
  | "san_siro_curva_flare_walkout"
  | "parc_des_princes_pendulum_stepover"
  | "paris_corridor_doctor_sprint"
  | "clinic_neuro_scan_afternoon"
  | "stade_de_france_crumpled_lineup"
  | "stade_de_france_ghost_center_circle"
  | "lecce_1999_shoulder_carry_off"
  | "paris_xray_patellar_gap"
  | "hospital_window_wheelchair_rain"
  | "hydrotherapy_pool_one_degree"
  | "sunset_empty_pitch_crutches_touchline"
  | "cbf_press_room_scolari_shield"
  | "barber_mirror_cascao_wedge"
  | "turkey_semifinal_futsal_toepoke"
  | "yokohama_tunnel_back_trophy_glimpse"
  | "yokohama_67_kahn_rebound_pounce"
  | "yokohama_79_rivaldo_dummy_brace"
  | "old_trafford_red_tiers_ovation"
  | "twilight_scale_hypothyroid_dignity"
  | "corinthians_2011_farewell_mic"
  | "golden_dusk_boots_and_ragball";

export interface ExtraSceneCtx {
  mode: ExtraFootballActionMode;
  scoreFlash?: string;
  heroMood?: ToonMood;
  heroTalk?: boolean;
  localFrame: number;
  durationFrames: number;
  width: number;
  height: number;
  floorY: number;
  prog: number;
  sc: number;
  fx: (px1920: number) => number;
  faceDir: 1 | -1;
  heroCfg: ChubbyStickConfig;
  partnerCfg: ChubbyStickConfig;
  keeperCfg: ChubbyStickConfig;
  defCfgs: ChubbyStickConfig[];
  computeViseme: (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;
  heroPos: { x: number; y: number };
  partnerPos: { x: number; y: number };
  defPos: { x: number; y: number };
  keeperPos: { x: number; y: number };
}

const MiniBall: React.FC<{ x: number; y: number; r?: number; rot?: number; rag?: boolean }> = ({
  x,
  y,
  r = 16,
  rot = 0,
  rag = false,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
    <ellipse cx={2} cy={r + 3} rx={r * 0.9} ry={4.5} fill="rgba(15,10,8,0.28)" />
    <circle cx={0} cy={0} r={r} fill={rag ? "#D6C5A3" : "#FFFFFF"} stroke={INK} strokeWidth={3.6} />
    {rag ? (
      <path
        d={`M ${-r * 0.6} ${-r * 0.25} Q 0 ${r * 0.3} ${r * 0.6} ${-r * 0.35} M ${-r * 0.2} ${-r * 0.75} Q ${r * 0.2} 0 ${-r * 0.3} ${r * 0.75}`}
        fill="none"
        stroke="#92400E"
        strokeWidth={2.5}
      />
    ) : (
      <polygon
        points={`0,${-r * 0.42} ${r * 0.4},${-r * 0.1} ${r * 0.24},${r * 0.36} ${-r * 0.24},${r * 0.36} ${-r * 0.4},${-r * 0.1}`}
        fill="#18181B"
      />
    )}
  </g>
);

const ScoreBadgeSvg: React.FC<{ x: number; y: number; text: string; bg?: string; fg?: string }> = ({
  x,
  y,
  text,
  bg = "#0F172A",
  fg = "#FACC15",
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-120} y={-40} width={240} height={80} rx={16} fill={bg} stroke={INK} strokeWidth={6} />
    <text x={0} y={14} textAnchor="middle" fill={fg} fontSize={40} fontWeight={900} fontFamily="Be Vietnam Pro, sans-serif">
      {text}
    </text>
  </g>
);

export const renderExtraFootballScene = (ctx: ExtraSceneCtx): React.ReactNode => {
  const {
    mode,
    scoreFlash,
    heroMood,
    heroTalk,
    localFrame,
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
  } = ctx;

  switch (mode) {
    case "olimpico_six_minute_snap": {
      const snap = prog > 0.36;
      const ringR = snap ? interpolate(prog, [0.36, 0.85], [16, 260], { extrapolateRight: "clamp" }) : 0;
      const hx = fx(900);
      heroPos.x = hx;
      heroPos.y = floorY - 210;
      return (
        <g>
          {/* Tilted low-angle pitch lines */}
          <g transform={`rotate(-5 ${width / 2} ${floorY})`}>
            <rect x={-200} y={floorY - 6} width={width + 400} height={360} fill="#1E4D31" opacity={0.45} />
            <line x1={-200} y1={floorY + 34} x2={width + 200} y2={floorY + 34} stroke="#FFFFFF" strokeWidth={8} opacity={0.8} />
            <line x1={fx(960)} y1={floorY - 20} x2={fx(1280)} y2={floorY + 280} stroke="#FFFFFF" strokeWidth={7} opacity={0.65} />
          </g>
          {/* Top stadium clock 06' */}
          <ScoreBadgeSvg x={width * 0.82} y={138} text="PHÚT 06'" bg="#7F1D1D" fg="#FEF08A" />
          {/* Crimson knee-snap shockwave */}
          {snap && (
            <g transform={`translate(${hx + 18}, ${floorY - 58})`}>
              <circle cx={0} cy={0} r={ringR} fill="none" stroke="#EF4444" strokeWidth={12} opacity={interpolate(prog, [0.36, 0.85], [0.95, 0], { extrapolateRight: "clamp" })} />
              <line x1={-34} y1={-46} x2={-6} y2={-8} stroke="#FEF08A" strokeWidth={7} />
              <line x1={42} y1={-32} x2={8} y2={-6} stroke="#FEF08A" strokeWidth={7} />
            </g>
          )}
          <ChubbyStickRig config={defCfgs[0]} x={fx(1280)} y={floorY + 8} scale={sc * 1.02} facing={-1} mood="shocked" action="idle" viseme="X" seed={22} />
          <ChubbyStickRig
            config={heroCfg}
            x={hx}
            y={floorY + (snap ? 22 : 4)}
            scale={sc * 1.18}
            facing={1}
            mood={snap ? "sad" : "shocked"}
            action={snap ? "clutch_knee_down" : "dribble_sprint"}
            viseme={computeViseme("sad", heroTalk ?? true, 1)}
            seed={1}
          />
          <MiniBall x={hx + 150 + prog * 190} y={floorY - 12} rot={localFrame * 14} />
        </g>
      );
    }

    case "paris_room208_afternoon_shutter": {
      heroPos.x = width * 0.34;
      heroPos.y = floorY - 260;
      return (
        <g>
          {/* Warm dark bedroom walls */}
          <rect x={0} y={0} width={width} height={floorY} fill="#2A1F1A" />
          {/* Large shuttered window casting diagonal golden light bars */}
          <g transform={`translate(${width * 0.58}, 120)`}>
            <rect x={0} y={0} width={440} height={420} fill="#F59E0B" opacity={0.35} stroke={INK} strokeWidth={8} />
            {Array.from({ length: 10 }).map((_, i) => (
              <rect key={i} x={8} y={14 + i * 40} width={424} height={22} fill="#1C1411" />
            ))}
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <polygon key={i} points={`${width * 0.58},${160 + i * 74} ${width * 0.8},${160 + i * 74} ${width * 0.1 + i * 95},${height} ${width * 0.02 + i * 95},${height}`} fill="#FDE68A" opacity={0.07} />
          ))}
          {/* Nightstand & trembling glass of water */}
          <g transform={`translate(${width * 0.44}, ${floorY - 110})`}>
            <rect x={-55} y={0} width={110} height={110} rx={6} fill="#5C3A21" stroke={INK} strokeWidth={5} />
            <rect x={-16 + Math.sin(localFrame * 1.4) * 2} y={-50} width={32} height={48} rx={4} fill="rgba(186,230,253,0.75)" stroke={INK} strokeWidth={3.5} />
          </g>
          {/* CRT TV muted corner */}
          <g transform={`translate(${width * 0.16}, ${floorY - 160})`}>
            <rect x={-80} y={-90} width={160} height={120} rx={12} fill="#334155" stroke={INK} strokeWidth={6} />
            <rect x={-64} y={-74} width={128} height={86} rx={6} fill="#1E293B" />
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 12} scale={sc * 1.15} facing={1} mood="thinking" action="idle" viseme={computeViseme("thinking", heroTalk ?? true, 1)} seed={1} />
        </g>
      );
    }

    case "rio_1980s_hyperinflation_chalk": {
      heroPos.x = fx(640);
      partnerPos.x = fx(1260);
      return (
        <g>
          {/* Terracotta colonial shopfronts */}
          <rect x={80} y={floorY - 380} width={520} height={380} fill="#B45309" stroke={INK} strokeWidth={6} />
          <rect x={1280} y={floorY - 400} width={540} height={400} fill="#0F766E" stroke={INK} strokeWidth={6} />
          {/* Bakery chalkboard with jumping bread prices */}
          <g transform={`translate(${fx(340)}, ${floorY - 265})`}>
            <rect x={-180} y={-96} width={360} height={192} rx={10} fill="#1F2937" stroke="#FDE68A" strokeWidth={8} />
            <text x={0} y={-40} textAnchor="middle" fill="#FEF08A" fontSize={26} fontWeight={900}>BÁNH MÌ HÔM NAY</text>
            <text x={0} y={18} textAnchor="middle" fill="#FCA5A5" fontSize={36} fontWeight={900} textDecoration="line-through">100 Cr$</text>
            <text x={0} y={66} textAnchor="middle" fill="#86EFAC" fontSize={40} fontWeight={900}>{prog > 0.5 ? "1.000 Cr$" : "400 Cr$"}</text>
          </g>
          {/* Painted Brazil chalk flag on street */}
          <polygon points={`${fx(760)},${floorY + 90} ${fx(1160)},${floorY + 90} ${fx(1080)},${floorY + 12} ${fx(840)},${floorY + 12}`} fill="#15803D" opacity={0.62} />
          <polygon points={`${fx(960)},${floorY + 20} ${fx(1060)},${floorY + 51} ${fx(960)},${floorY + 82} ${fx(860)},${floorY + 51}`} fill="#FACC15" opacity={0.75} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 6} scale={sc * 0.96} facing={1} mood="thinking" action="idle" prop="rag_ball" viseme={computeViseme("thinking", true, 1)} seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 6} scale={sc * 0.98} facing={-1} mood="sad" action="talk" viseme={computeViseme("sad", true, 5)} seed={5} />
        </g>
      );
    }

    case "brutal_90s_mud_studs_era": {
      const hx = fx(interpolate(prog, [0, 1], [460, 1180]));
      heroPos.x = hx;
      return (
        <g>
          {/* Dark muddy pitch surface puddles */}
          {[320, 740, 1120, 1520].map((px, i) => (
            <ellipse key={i} cx={fx(px)} cy={floorY + 34} rx={120} ry={22} fill="#3B2414" opacity={0.72} />
          ))}
          {/* Giant foreground mud splash */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const mx = hx + Math.sin(localFrame * 0.3 + i * 1.4) * (90 + i * 28);
            const my = floorY - 30 - Math.abs(Math.cos(localFrame * 0.25 + i)) * 95;
            return <circle key={i} cx={mx} cy={my} r={9 + (i % 4) * 3} fill="#5C3A21" stroke={INK} strokeWidth={2} />;
          })}
          {/* Heavy brown stitched vintage leather ball */}
          <g transform={`translate(${hx + 76}, ${floorY - 14}) rotate(${localFrame * 14})`}>
            <circle cx={0} cy={0} r={22} fill="#78350F" stroke={INK} strokeWidth={4} />
            <line x1={-10} y1={-4} x2={10} y2={-4} stroke="#FEF3C7" strokeWidth={2.5} />
            <line x1={-10} y1={4} x2={10} y2={4} stroke="#FEF3C7" strokeWidth={2.5} />
          </g>
          <ChubbyStickRig config={defCfgs[0]} x={hx - 140} y={floorY + 12} scale={sc * 1.04} facing={1} mood="angry" action="slide_tackle" viseme="X" seed={12} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY - 22} scale={sc * 1.08} facing={1} mood="angry" action="jump" viseme={computeViseme("angry", true, 1)} seed={1} />
          <ChubbyStickRig config={defCfgs[1] || defCfgs[0]} x={fx(1380)} y={floorY + 8} scale={sc * 1.0} facing={-1} mood="angry" action="run" viseme="X" seed={13} />
        </g>
      );
    }

    case "serie_a_fortress_wall": {
      heroPos.x = fx(460);
      return (
        <g>
          {/* Towering iron fortress wall behind Serie A defenders */}
          <g transform={`translate(${fx(1280)}, ${floorY})`}>
            <rect x={-320} y={-410} width={640} height={410} fill="#334155" stroke={INK} strokeWidth={8} />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={-300 + i * 92} y={-452} width={54} height={44} fill="#1E293B" stroke={INK} strokeWidth={5} />
            ))}
            <text x={0} y={-295} textAnchor="middle" fill="#E2E8F0" fontSize={40} fontWeight={900}>CATENACCIO</text>
            <text x={0} y={-245} textAnchor="middle" fill="#FACC15" fontSize={26} fontWeight={900}>SERIE A · THẬP NIÊN 90</text>
          </g>
          {defCfgs.slice(0, 3).map((dc, i) => (
            <ChubbyStickRig key={i} config={dc} x={fx(1040 + i * 190)} y={floorY + 6} scale={sc * 1.04} facing={-1} mood="angry" action="freekick_stance" viseme="X" seed={20 + i} />
          ))}
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.06} facing={1} mood="thinking" action="freekick_stance" viseme={computeViseme("thinking", true, 1)} seed={1} />
          <MiniBall x={heroPos.x + 86} y={floorY - 14} />
        </g>
      );
    }

    case "bento_kitchen_coins_lamp": {
      heroPos.x = width * 0.62;
      partnerPos.x = width * 0.36;
      return (
        <g>
          {/* Warm hanging kitchen bulb cone */}
          <line x1={width * 0.5} y1={0} x2={width * 0.5} y2={180} stroke={INK} strokeWidth={6} />
          <path d={`M ${width * 0.5 - 48} 200 L ${width * 0.5 + 48} 200 L ${width * 0.5 + 28} 174 L ${width * 0.5 - 28} 174 Z`} fill="#B45309" stroke={INK} strokeWidth={5} />
          <circle cx={width * 0.5} cy={210} r={18} fill="#FEF08A" />
          <polygon points={`${width * 0.5 - 40},210 ${width * 0.5 + 40},210 ${width * 0.88},${height} ${width * 0.12},${height}`} fill="#FEF08A" opacity={0.14} />
          {/* Characters behind wooden table */}
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY - 30} scale={sc * 1.08} facing={1} mood="happy" action="talk" viseme={computeViseme("happy", true, 5)} seed={5} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY - 30} scale={sc * 1.04} facing={-1} mood="happy" action="nod" viseme={computeViseme("happy", true, 1)} seed={1} />
          {/* Foreground kitchen tabletop with coins & bus ticket */}
          <rect x={width * 0.16} y={floorY - 82} width={width * 0.68} height={36} rx={8} fill="#78350F" stroke={INK} strokeWidth={6} />
          <rect x={width * 0.21} y={floorY - 46} width={width * 0.58} height={150} fill="#5C2D12" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={width * 0.43 + i * 32} cy={floorY - 86 - (i % 2) * 6} rx={15} ry={6} fill="#FACC15" stroke={INK} strokeWidth={2.5} />
          ))}
          <rect x={width * 0.58} y={floorY - 96} width={72} height={22} rx={4} fill="#FEF3C7" stroke={INK} strokeWidth={2.5} transform={`rotate(-6 ${width * 0.61} ${floorY - 85})`} />
        </g>
      );
    }

    case "boyhood_bedroom_zico_poster": {
      heroPos.x = width * 0.38;
      const trainX = interpolate(prog, [0, 1], [-400, 520]);
      return (
        <g>
          {/* Bedroom window showing passing Rio commuter train (clipped cleanly inside frame!) */}
          <defs>
            <clipPath id="boyhood-win-clip">
              <rect x={width * 0.16} y={180} width={380} height={270} />
            </clipPath>
          </defs>
          <g>
            <rect x={width * 0.16} y={180} width={380} height={270} fill="#38BDF8" stroke={INK} strokeWidth={8} />
            <g clipPath="url(#boyhood-win-clip)">
              <rect x={width * 0.16} y={395} width={380} height={55} fill="#475569" />
              <g transform={`translate(${width * 0.16 + trainX}, 330)`}>
                <rect x={-160} y={0} width={320} height={74} rx={8} fill="#94A3B8" stroke={INK} strokeWidth={4} />
                {[0, 1, 2, 3].map((w) => (
                  <rect key={w} x={-140 + w * 74} y={14} width={52} height={32} rx={4} fill="#FEF08A" />
                ))}
              </g>
            </g>
            <rect x={width * 0.16} y={180} width={380} height={270} fill="none" stroke={INK} strokeWidth={10} />
            <line x1={width * 0.16 + 190} y1={180} x2={width * 0.16 + 190} y2={450} stroke={INK} strokeWidth={6} />
          </g>
          {/* Framed Zico #10 poster on wall */}
          <g transform={`translate(${width * 0.68}, 290)`}>
            <rect x={-120} y={-150} width={240} height={300} rx={8} fill="#DC2626" stroke="#FEF3C7" strokeWidth={10} />
            <rect x={-106} y={-136} width={212} height={272} fill="#111827" opacity={0.28} />
            <text x={0} y={-50} textAnchor="middle" fill="#FEF08A" fontSize={44} fontWeight={900}>ZICO</text>
            <text x={0} y={62} textAnchor="middle" fill="#FFFFFF" fontSize={116} fontWeight={900}>10</text>
            <text x={0} y={118} textAnchor="middle" fill="#FDE68A" fontSize={22} fontWeight={800}>FLAMENGO</text>
          </g>
          {/* Bed & sleeping hero holding ball */}
          <rect x={width * 0.24} y={floorY - 96} width={520} height={96} rx={14} fill="#93C5FD" stroke={INK} strokeWidth={6} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 2} scale={sc * 0.98} facing={1} mood="happy" action="idle" prop="rag_ball" viseme={computeViseme("happy", true, 1)} seed={1} />
        </g>
      );
    }

    case "indoor_maple_futsal_sole_roll": {
      const hx = fx(interpolate(prog, [0, 1], [320, 1460]));
      heroPos.x = hx;
      return (
        <g>
          {/* Polished maple hardwood futsal court planks + blue penalty arc */}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={i} x1={0} y1={floorY + i * 28} x2={width} y2={floorY + i * 28} stroke="#8C5A2B" strokeWidth={2.5} opacity={0.45} />
          ))}
          <ellipse cx={width * 0.5} cy={floorY + 76} rx={360} ry={66} fill="#0284C7" opacity={0.35} stroke="#FFFFFF" strokeWidth={7} />
          {/* 3 training cones */}
          {[620, 960, 1280].map((cx, i) => (
            <polygon key={i} points={`${fx(cx)},${floorY - 46} ${fx(cx) - 24},${floorY + 12} ${fx(cx) + 24},${floorY + 12}`} fill="#F97316" stroke={INK} strokeWidth={4} />
          ))}
          <ChubbyStickRig config={defCfgs[0]} x={fx(1120)} y={floorY + 4} scale={sc * 0.96} facing={-1} mood="sweat_panic" action="slide_tackle" viseme="X" seed={17} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.06} facing={1} mood="happy" action="dribble_sprint" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={hx + 66} y={floorY - 12} r={14} rot={localFrame * 32} />
        </g>
      );
    }

    case "empty_pocket_flamengo_bus_stop": {
      const busX = fx(interpolate(prog, [0, 1], [1080, 1960]));
      heroPos.x = fx(540);
      return (
        <g>
          {/* Wooden bus stop shelter */}
          <rect x={fx(280)} y={floorY - 340} width={440} height={24} fill="#1E293B" stroke={INK} strokeWidth={5} />
          <rect x={fx(310)} y={floorY - 316} width={18} height={316} fill="#475569" stroke={INK} strokeWidth={4} />
          <rect x={fx(670)} y={floorY - 316} width={18} height={316} fill="#475569" stroke={INK} strokeWidth={4} />
          <rect x={fx(336)} y={floorY - 82} width={320} height={20} rx={5} fill="#78350F" stroke={INK} strokeWidth={4} />
          {/* Receding red-black Flamengo bus */}
          <g transform={`translate(${busX}, ${floorY - 220})`}>
            <rect x={0} y={0} width={390} height={175} rx={18} fill="#DC2626" stroke={INK} strokeWidth={6} />
            <rect x={0} y={102} width={390} height={36} fill="#111827" />
            <text x={195} y={84} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={900}>FLAMENGO</text>
            <circle cx={88} cy={175} r={30} fill="#18181B" stroke={INK} strokeWidth={5} />
            <circle cx={302} cy={175} r={30} fill="#18181B" stroke={INK} strokeWidth={5} />
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 6} scale={sc * 1.0} facing={1} mood="sad" action="idle" prop="rag_ball" viseme={computeViseme("sad", true, 1)} seed={1} />
        </g>
      );
    }

    case "sao_cristovao_fence_jairzinho": {
      heroPos.x = fx(640);
      partnerPos.x = fx(1440);
      return (
        <g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.0} facing={1} mood="happy" action="dribble_sprint" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={heroPos.x + 68} y={floorY - 12} rot={localFrame * 24} />
          {/* Foreground diagonal chain-link fence overlay on right */}
          <g opacity={0.45}>
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={`f1-${i}`} x1={fx(1140 + i * 48)} y1={140} x2={fx(1040 + i * 48)} y2={floorY + 80} stroke="#334155" strokeWidth={3} />
            ))}
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={`f2-${i}`} x1={fx(1040 + i * 48)} y1={140} x2={fx(1140 + i * 48)} y2={floorY + 80} stroke="#334155" strokeWidth={3} />
            ))}
          </g>
          {/* Jairzinho watching with stopwatch */}
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 12} scale={sc * 1.12} facing={-1} mood="thinking" action="idle" prop="clipboard" viseme="X" seed={8} />
        </g>
      );
    }

    case "cruzeiro_mineirao_five_goals": {
      const hx = fx(interpolate(prog, [0, 1], [380, 1340]));
      heroPos.x = hx;
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.5} y={168} text={scoreFlash || "5 BÀN"} bg="#1D4ED8" fg="#FFFFFF" />
          <ChubbyStickRig config={defCfgs[0]} x={fx(960)} y={floorY + 8} scale={sc * 0.96} facing={-1} mood="shocked" action="slide_tackle" viseme="X" seed={19} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.1} facing={1} mood="happy" action="knee_slide" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={fx(1580)} y={floorY - 60} r={18} rot={localFrame * 30} />
        </g>
      );
    }

    case "keeper_blindspot_ball_steal": {
      const hx = fx(interpolate(prog, [0, 1], [1380, 680]));
      heroPos.x = hx;
      keeperPos.x = fx(960);
      return (
        <g>
          {/* Behind-keeper perspective wide goalmouth */}
          <rect x={fx(220)} y={floorY - 300} width={520} height={300} fill="rgba(255,255,255,0.12)" stroke="#FFFFFF" strokeWidth={12} />
          <ChubbyStickRig config={keeperCfg} x={keeperPos.x} y={floorY + 18} scale={sc * 1.18} facing={-1} mood="shocked" action="panic_wave" viseme="X" seed={6} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.02} facing={-1} mood="smug" action="dribble_sprint" viseme={computeViseme("smug", true, 1)} seed={1} />
          <MiniBall x={hx - 62} y={floorY - 12} rot={-localFrame * 24} />
        </g>
      );
    }

    case "usa94_pasadena_bench_watch": {
      heroPos.x = width * 0.42;
      partnerPos.x = width * 0.6;
      return (
        <g>
          {/* Plastic/glass team dugout roof framing young R9 & Romário */}
          <path d={`M ${width * 0.22} ${floorY} L ${width * 0.22} 220 Q ${width * 0.5} 150 ${width * 0.78} 220 L ${width * 0.78} ${floorY} Z`} fill="rgba(15,23,42,0.42)" stroke={INK} strokeWidth={8} />
          <rect x={width * 0.26} y={floorY - 76} width={width * 0.48} height={24} rx={6} fill="#FACC15" stroke={INK} strokeWidth={5} />
          <ScoreBadgeSvg x={width * 0.5} y={248} text="USA 1994" bg="#15803D" fg="#FACC15" />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 0.98} facing={1} mood="happy" action="idle" viseme="X" seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 4} scale={sc * 1.04} facing={-1} mood="happy" action="talk" viseme={computeViseme("happy", true, 5)} seed={5} />
        </g>
      );
    }

    case "transatlantic_airplane_snow_window": {
      heroPos.x = width * 0.34;
      const cloudX = interpolate(prog, [0, 1], [0, -240]);
      return (
        <g>
          {/* Dark cabin interior with overhead panel & seat silhouettes */}
          <rect x={0} y={0} width={width} height={height} fill="#0F172A" />
          <rect x={0} y={96} width={width} height={64} fill="#1E293B" stroke={INK} strokeWidth={5} />
          <line x1={0} y1={160} x2={width} y2={160} stroke="#38BDF8" strokeWidth={4} opacity={0.45} />
          {[0.14, 0.28, 0.44].map((f, i) => (
            <rect key={i} x={width * f - 82} y={floorY - 210} width={164} height={210} rx={22} fill="#1E293B" stroke={INK} strokeWidth={5} opacity={0.85} />
          ))}
          {/* Large oval airplane window */}
          <defs>
            <clipPath id="plane-win-clip">
              <ellipse cx={width * 0.66} cy={410} rx={250} ry={300} />
            </clipPath>
          </defs>
          <ellipse cx={width * 0.66} cy={410} rx={266} ry={316} fill="#475569" stroke={INK} strokeWidth={10} />
          <g clipPath="url(#plane-win-clip)">
            <rect x={width * 0.4} y={80} width={600} height={680} fill="#93C5FD" />
            <g transform={`translate(${cloudX}, 0)`}>
              <ellipse cx={width * 0.62} cy={520} rx={220} ry={85} fill="#E2E8F0" />
              <ellipse cx={width * 0.78} cy={480} rx={200} ry={95} fill="#CBD5E1" />
              <ellipse cx={width * 0.92} cy={560} rx={180} ry={70} fill="#F1F5F9" />
            </g>
            {/* Wing silhouette */}
            <polygon points={`${width * 0.56},490 ${width * 0.95},420 ${width * 0.95},458 ${width * 0.54},530`} fill="#64748B" stroke={INK} strokeWidth={4} />
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 26} scale={sc * 1.15} facing={1} mood="thinking" action="idle" viseme={computeViseme("thinking", true, 1)} seed={1} />
        </g>
      );
    }

    case "psv_snow_pitch_steam_blast": {
      const hx = fx(interpolate(prog, [0, 1], [340, 1280]));
      heroPos.x = hx;
      return (
        <g>
          {/* Snowbanks along touchline */}
          <path d={`M 0 ${floorY} Q 340 ${floorY - 60} 680 ${floorY} T 1360 ${floorY - 40} T ${width} ${floorY} Z`} fill="#F8FAFC" opacity={0.82} />
          {/* Breath steam puffs */}
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={hx + 52 + i * 24} cy={floorY - 255 - i * 16 - (localFrame % 18)} r={10 + i * 5} fill="#FFFFFF" opacity={0.55 - i * 0.14} />
          ))}
          {/* Falling snow */}
          {Array.from({ length: 34 }).map((_, i) => (
            <circle key={i} cx={((i * 157 + localFrame * 3) % width)} cy={((i * 93 + localFrame * 6) % height)} r={3 + (i % 4)} fill="#FFFFFF" opacity={0.85} />
          ))}
          <ChubbyStickRig config={defCfgs[0]} x={fx(920)} y={floorY + 4} scale={sc * 0.98} facing={-1} mood="sweat_panic" action="slide_tackle" viseme="X" seed={21} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.06} facing={1} mood="happy" action="shoot_strike" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={hx + 180 + prog * 160} y={floorY - 48} rot={localFrame * 36} />
        </g>
      );
    }

    case "psv_physio_icepack_knee": {
      heroPos.x = width * 0.44;
      partnerPos.x = width * 0.72;
      return (
        <g>
          {/* Tile clinic table */}
          <rect x={width * 0.24} y={floorY - 120} width={520} height={36} rx={10} fill="#E2E8F0" stroke={INK} strokeWidth={6} />
          <rect x={width * 0.28} y={floorY - 84} width={22} height={84} fill="#64748B" stroke={INK} strokeWidth={4} />
          <rect x={width * 0.68} y={floorY - 84} width={22} height={84} fill="#64748B" stroke={INK} strokeWidth={4} />
          {/* Glowing blue ice pack on knee */}
          <rect x={width * 0.46} y={floorY - 156} width={76} height={46} rx={12} fill="#38BDF8" stroke={INK} strokeWidth={4} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY - 84} scale={sc * 1.02} facing={1} mood="thinking" action="idle" viseme={computeViseme("thinking", true, 1)} seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 6} scale={sc * 1.02} facing={-1} mood="thinking" action="talk" prop="clipboard" viseme={computeViseme("thinking", true, 7)} seed={7} />
        </g>
      );
    }

    case "camp_nou_shirt_pull_breakaway": {
      const hx = fx(interpolate(prog, [0, 1], [520, 1340]));
      heroPos.x = hx;
      return (
        <g>
          {/* Diagonal emerald mowed pitch stripes */}
          {Array.from({ length: 8 }).map((_, i) => (
            <polygon key={i} points={`${i * 260},${floorY - 20} ${i * 260 + 130},${floorY - 20} ${i * 260 + 260},${height} ${i * 260 + 130},${height}`} fill="#15803D" opacity={0.32} />
          ))}
          <ChubbyStickRig config={defCfgs[0]} x={hx - 150} y={floorY + 8} scale={sc * 1.0} facing={1} mood="sweat_panic" action="run" viseme="X" seed={14} />
          <ChubbyStickRig config={defCfgs[1] || defCfgs[0]} x={hx - 270} y={floorY + 12} scale={sc * 0.96} facing={1} mood="angry" action="slide_tackle" viseme="X" seed={15} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.1} facing={1} mood="happy" action="dribble_sprint" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={hx + 74} y={floorY - 12} rot={localFrame * 34} />
        </g>
      );
    }

    case "robson_sideline_head_grab": {
      partnerPos.x = fx(540);
      heroPos.x = fx(1320);
      return (
        <g>
          {/* Distant celebratory R9 on background pitch */}
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY - 82} scale={sc * 0.72} facing={-1} mood="happy" action="knee_slide" viseme="X" seed={1} />
          {/* Large foreground Bobby Robson grabbing his head in awe */}
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 56} scale={sc * 1.48} facing={1} mood="shocked" action="panic_wave" viseme={computeViseme("shocked", true, 9)} seed={9} />
        </g>
      );
    }

    case "ballon_dor_1997_spotlight": {
      heroPos.x = width * 0.5;
      return (
        <g>
          {/* Deep velvet theater curtains + golden spotlight cone */}
          <polygon points={`${width * 0.5 - 120},0 ${width * 0.5 + 120},0 ${width * 0.5 + 340},${height} ${width * 0.5 - 340},${height}`} fill="#FACC15" opacity={0.18} />
          {/* Flashing camera stars */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const on = (localFrame + i * 7) % 16 < 4;
            return on ? <circle key={i} cx={220 + i * 280} cy={220 + (i % 3) * 140} r={22} fill="#FFFFFF" opacity={0.85} /> : null;
          })}
          {/* Circular red-gold podium */}
          <ellipse cx={width * 0.5} cy={floorY + 8} rx={240} ry={34} fill="#FACC15" stroke={INK} strokeWidth={6} />
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY + 4} scale={sc * 1.18} facing={1} mood="happy" action="trophy_lift" prop="golden_ball" viseme={computeViseme("happy", true, 1)} seed={1} />
        </g>
      );
    }

    case "barca_rainy_office_departure": {
      heroPos.x = width * 0.38;
      return (
        <g>
          {/* Tall rain-streaked glass city window */}
          <rect x={width * 0.54} y={120} width={520} height={470} fill="#1E293B" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={width * 0.56 + (i * 29) % 480} y1={130 + ((i * 55 + localFrame * 14) % 420)} x2={width * 0.56 + (i * 29) % 480 - 10} y2={170 + ((i * 55 + localFrame * 14) % 420)} stroke="#93C5FD" strokeWidth={2.5} opacity={0.6} />
          ))}
          {/* Mahogany desk with contract stack */}
          <rect x={width * 0.18} y={floorY - 94} width={480} height={94} fill="#5C2D12" stroke={INK} strokeWidth={6} />
          <rect x={width * 0.24} y={floorY - 122} width={110} height={28} fill="#FFFDF7" stroke={INK} strokeWidth={3} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY - 12} scale={sc * 1.06} facing={1} mood="sad" action="idle" viseme={computeViseme("sad", true, 1)} seed={1} />
        </g>
      );
    }

    case "san_siro_curva_flare_walkout": {
      heroPos.x = width * 0.5;
      return (
        <g>
          {/* Red Ultras flare smoke plumes */}
          {[0.18, 0.32, 0.68, 0.82].map((f, i) => (
            <circle key={i} cx={width * f} cy={floorY - 220 + Math.sin(localFrame * 0.08 + i) * 20} r={110} fill="#EF4444" opacity={0.28} />
          ))}
          <ScoreBadgeSvg x={width * 0.5} y={160} text="FENOMENO" bg="#0F172A" fg="#38BDF8" />
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY + 6} scale={sc * 1.18} facing={1} mood="happy" action="talk" viseme={computeViseme("happy", true, 1)} seed={1} />
        </g>
      );
    }

    case "parc_des_princes_pendulum_stepover": {
      const sway = Math.sin(localFrame * 0.34) * 58;
      heroPos.x = fx(780) + sway * 0.3;
      keeperPos.x = fx(1260);
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.82} y={150} text={scoreFlash || "3 - 0"} bg="#1D4ED8" fg="#FFFFFF" />
          {/* Glowing pendulum feint arc */}
          <path d={`M ${fx(660)} ${floorY - 14} Q ${fx(780)} ${floorY - 96} ${fx(900)} ${floorY - 14}`} fill="none" stroke="#38BDF8" strokeWidth={8} strokeDasharray="16 10" />
          <ChubbyStickRig config={keeperCfg} x={keeperPos.x} y={floorY + 18} scale={sc * 1.04} facing={-1} mood="shocked" action="keeper_dive" viseme="X" seed={8} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.12} facing={1} mood="smug" action="dribble_sprint" viseme={computeViseme("smug", true, 1)} seed={1} />
          <MiniBall x={fx(810) - sway * 0.5} y={floorY - 12} rot={localFrame * 28} />
        </g>
      );
    }

    case "paris_corridor_doctor_sprint": {
      const rx = interpolate(prog, [0, 1], [width * 0.52, width * 0.28]);
      partnerPos.x = rx;
      return (
        <g>
          {/* 1-point perspective crimson hotel corridor */}
          <polygon points={`0,0 ${width * 0.42},220 ${width * 0.42},560 0,${height}`} fill="#450A0A" stroke={INK} strokeWidth={6} />
          <polygon points={`${width},0 ${width * 0.58},220 ${width * 0.58},560 ${width},${height}`} fill="#450A0A" stroke={INK} strokeWidth={6} />
          <rect x={width * 0.42} y={220} width={width * 0.16} height={340} fill="#18181B" stroke="#FACC15" strokeWidth={6} />
          <text x={width * 0.5} y={288} textAnchor="middle" fill="#FACC15" fontSize={40} fontWeight={900}>208</text>
          <ChubbyStickRig config={partnerCfg} x={rx} y={floorY + 12} scale={sc * 1.08} facing={-1} mood="sweat_panic" action="run" viseme={computeViseme("sweat_panic", true, 4)} seed={4} />
        </g>
      );
    }

    case "clinic_neuro_scan_afternoon": {
      heroPos.x = width * 0.38;
      partnerPos.x = width * 0.68;
      return (
        <g>
          {/* Wall clock showing 17:30 */}
          <g transform={`translate(${width * 0.5}, 215)`}>
            <circle cx={0} cy={0} r={76} fill="#FFFDF7" stroke={INK} strokeWidth={8} />
            <line x1={0} y1={0} x2={0} y2={52} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-34} y2={26} stroke="#DC2626" strokeWidth={6} strokeLinecap="round" />
            <text x={0} y={118} textAnchor="middle" fill={INK} fontSize={28} fontWeight={900}>17:30</text>
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.04} facing={1} mood="thinking" action="idle" viseme={computeViseme("thinking", true, 1)} seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 4} scale={sc * 1.04} facing={-1} mood="thinking" action="talk" prop="clipboard" viseme={computeViseme("thinking", true, 7)} seed={7} />
        </g>
      );
    }

    case "stade_de_france_crumpled_lineup": {
      heroPos.x = fx(640);
      partnerPos.x = fx(1320);
      return (
        <g>
          {/* Lineup card crossing out Edmundo -> Ronaldo */}
          <g transform={`translate(${width * 0.5}, 280)`}>
            <rect x={-190} y={-95} width={380} height={190} rx={12} fill="#FFFDF7" stroke={INK} strokeWidth={7} />
            <text x={0} y={-46} textAnchor="middle" fill="#1D4ED8" fontSize={24} fontWeight={900}>DANH SÁCH ĐÁ CHÍNH</text>
            <text x={0} y={12} textAnchor="middle" fill="#991B1B" fontSize={36} fontWeight={900} textDecoration="line-through">EDMUNDO</text>
            <text x={0} y={66} textAnchor="middle" fill="#15803D" fontSize={40} fontWeight={900}>RONALDO #9</text>
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.04} facing={1} mood="sad" action="talk" viseme={computeViseme("sad", true, 1)} seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 4} scale={sc * 1.02} facing={-1} mood="sad" action="idle" prop="clipboard" viseme="X" seed={9} />
        </g>
      );
    }

    case "stade_de_france_ghost_center_circle": {
      heroPos.x = width * 0.5;
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.5} y={148} text={scoreFlash || "0 - 3"} bg="#1E3A8A" fg="#FFFFFF" />
          {/* Isolated high-angle center circle */}
          <ellipse cx={width * 0.5} cy={floorY + 42} rx={300} ry={58} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.75} />
          {/* Distant French celebration */}
          <ChubbyStickRig config={partnerCfg} x={fx(1540)} y={floorY - 60} scale={sc * 0.72} facing={-1} mood="happy" action="jump" viseme="X" seed={11} />
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY + 12} scale={sc * 1.08} facing={1} mood="sad" action="idle" viseme={computeViseme("sad", true, 1)} seed={1} />
        </g>
      );
    }

    case "lecce_1999_shoulder_carry_off": {
      const hx = fx(interpolate(prog, [0, 1], [620, 1080]));
      heroPos.x = hx;
      return (
        <g>
          <ChubbyStickRig config={partnerCfg} x={hx - 125} y={floorY + 4} scale={sc * 0.98} facing={1} mood="sweat_panic" action="walk" viseme="X" seed={5} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY - 12} scale={sc * 1.04} facing={1} mood="sad" action="walk" viseme={computeViseme("sad", true, 1)} seed={1} />
          <ChubbyStickRig config={defCfgs[0]} x={hx + 125} y={floorY + 4} scale={sc * 0.98} facing={-1} mood="sad" action="walk" viseme="X" seed={7} />
        </g>
      );
    }

    case "paris_xray_patellar_gap": {
      heroPos.x = width * 0.34;
      partnerPos.x = width * 0.72;
      return (
        <g>
          {/* Glowing cyan X-ray lightbox in center */}
          <g transform={`translate(${width * 0.52}, 330)`}>
            <rect x={-165} y={-200} width={330} height={400} rx={16} fill="#0EA5E9" opacity={0.28} stroke="#7DD3FC" strokeWidth={8} />
            {/* Stylized femur + patella + separated tendon gap */}
            <rect x={-28} y={-150} width={56} height={118} rx={22} fill="#E0F2FE" />
            <circle cx={0} cy={-8} r={26} fill="#E0F2FE" stroke="#EF4444" strokeWidth={6} />
            <rect x={-28} y={64} width={56} height={110} rx={20} fill="#E0F2FE" />
            <line x1={-60} y1={34} x2={60} y2={34} stroke="#EF4444" strokeWidth={7} strokeDasharray="10 6" />
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 6} scale={sc * 1.02} facing={1} mood="thinking" action="crutches_walk" prop="crutch" viseme="X" seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 6} scale={sc * 1.04} facing={-1} mood="thinking" action="talk" prop="clipboard" viseme={computeViseme("thinking", true, 7)} seed={7} />
        </g>
      );
    }

    case "hospital_window_wheelchair_rain": {
      heroPos.x = width * 0.42;
      return (
        <g>
          {/* Rainy hospital window overlooking distant green park */}
          <rect x={width * 0.5} y={130} width={600} height={440} rx={12} fill="#334155" stroke={INK} strokeWidth={10} />
          <rect x={width * 0.51} y={440} width={580} height={120} fill="#14532D" opacity={0.65} />
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={i} x1={width * 0.52 + (i * 31) % 550} y1={140 + ((i * 61 + localFrame * 16) % 390)} x2={width * 0.52 + (i * 31) % 550 - 12} y2={182 + ((i * 61 + localFrame * 16) % 390)} stroke="#BAE6FD" strokeWidth={2.5} opacity={0.6} />
          ))}
          {/* Wheelchair silhouette */}
          <g transform={`translate(${heroPos.x}, ${floorY - 4})`}>
            <circle cx={-34} cy={-44} r={54} fill="none" stroke="#1E293B" strokeWidth={10} />
            <circle cx={58} cy={-18} r={22} fill="none" stroke="#1E293B" strokeWidth={7} />
            <rect x={-52} y={-92} width={118} height={16} rx={6} fill="#334155" stroke={INK} strokeWidth={4} />
          </g>
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY - 22} scale={sc * 1.02} facing={1} mood="sad" action="idle" viseme={computeViseme("sad", true, 1)} seed={1} />
        </g>
      );
    }

    case "hydrotherapy_pool_one_degree": {
      heroPos.x = width * 0.45;
      partnerPos.x = width * 0.72;
      return (
        <g>
          {/* Translucent turquoise water tank */}
          <rect x={width * 0.2} y={floorY - 190} width={width * 0.6} height={240} rx={20} fill="#06B6D4" opacity={0.42} stroke={INK} strokeWidth={8} />
          <path d={`M ${width * 0.2} ${floorY - 186} Q ${width * 0.35 + Math.sin(localFrame * 0.1) * 20} ${floorY - 208} ${width * 0.5} ${floorY - 186} T ${width * 0.8} ${floorY - 186}`} fill="none" stroke="#A5F3FC" strokeWidth={7} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={width * 0.34 + i * 70} cy={floorY - 20 - ((localFrame * 3 + i * 35) % 150)} r={7 + (i % 3) * 3} fill="#ECFEFF" opacity={0.75} />
          ))}
          <ScoreBadgeSvg x={width * 0.5} y={168} text={`+ ${Math.round(interpolate(prog, [0, 1], [1, 90]))}°`} bg="#0E7490" fg="#FFFFFF" />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 26} scale={sc * 1.04} facing={1} mood="thinking" action="idle" viseme={computeViseme("thinking", true, 1)} seed={1} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 26} scale={sc * 1.0} facing={-1} mood="happy" action="talk" prop="clipboard" viseme="X" seed={7} />
        </g>
      );
    }

    case "sunset_empty_pitch_crutches_touchline": {
      heroPos.x = width * 0.38;
      return (
        <g>
          {/* Long sunset chalk touchline shadow */}
          <line x1={0} y1={floorY + 18} x2={width} y2={floorY + 18} stroke="#FFFFFF" strokeWidth={6} opacity={0.75} />
          <ellipse cx={heroPos.x + 160} cy={floorY + 26} rx={210} ry={18} fill="rgba(20,10,5,0.34)" />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.08} facing={1} mood="happy" action="crutches_walk" prop="crutch" viseme={computeViseme("happy", true, 1)} seed={1} />
        </g>
      );
    }

    case "cbf_press_room_scolari_shield": {
      partnerPos.x = width * 0.5;
      heroPos.x = width * 0.25;
      return (
        <g>
          {/* Skeptical newspaper backdrop + podium + cluster of mics */}
          <rect x={width * 0.26} y={floorY - 120} width={width * 0.48} height={120} rx={12} fill="#15803D" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${width * 0.38 + i * 44}, ${floorY - 150})`}>
              <line x1={0} y1={30} x2={(i - 2.5) * 6} y2={0} stroke="#18181B" strokeWidth={5} />
              <circle cx={(i - 2.5) * 6} cy={-6} r={10} fill={i % 2 === 0 ? "#EF4444" : "#38BDF8"} stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY - 40} scale={sc * 1.08} facing={1} mood="angry" action="talk" viseme={computeViseme("angry", true, 9)} seed={9} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 8} scale={sc * 0.96} facing={1} mood="thinking" action="idle" viseme="X" seed={1} />
        </g>
      );
    }

    case "barber_mirror_cascao_wedge": {
      heroPos.x = width * 0.5;
      return (
        <g>
          {/* Illuminated warm barbershop mirror */}
          <rect x={width * 0.28} y={140} width={width * 0.44} height={470} rx={28} fill="#E0F2FE" opacity={0.32} stroke="#F59E0B" strokeWidth={12} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={width * 0.32 + i * (width * 0.09)} cy={140} r={10} fill="#FEF08A" />
          ))}
          {/* Hero sporting Cascão wedge */}
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 12} scale={sc * 1.24} facing={1} mood="smug" action="point_up" viseme={computeViseme("smug", true, 1)} seed={1} />
        </g>
      );
    }

    case "turkey_semifinal_futsal_toepoke": {
      const hx = fx(620);
      heroPos.x = hx;
      const bProg = Math.max(0, Math.min(1, (prog - 0.3) / 0.5));
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.82} y={148} text={scoreFlash || "1 - 0"} bg="#15803D" fg="#FACC15" />
          {defCfgs.slice(0, 3).map((dc, i) => (
            <ChubbyStickRig key={i} config={dc} x={fx(820 + i * 110)} y={floorY + 4 + (i % 2) * 14} scale={sc * 0.96} facing={-1} mood="shocked" action="idle" viseme="X" seed={30 + i} />
          ))}
          {/* Zero-backswing laser toe-poke trail */}
          {prog > 0.3 && (
            <line x1={hx + 70} y1={floorY - 14} x2={interpolate(bProg, [0, 1], [hx + 70, fx(1620)])} y2={floorY - 22} stroke="#FACC15" strokeWidth={10} strokeDasharray="16 8" />
          )}
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.08} facing={1} mood="happy" action="shoot_strike" viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={interpolate(bProg, [0, 1], [hx + 70, fx(1620)])} y={floorY - 18} rot={localFrame * 36} />
        </g>
      );
    }

    case "yokohama_tunnel_back_trophy_glimpse": {
      heroPos.x = width * 0.5;
      return (
        <g>
          {/* Dark concrete tunnel walls framing bright stadium opening + golden trophy */}
          <polygon points={`0,0 ${width * 0.34},190 ${width * 0.34},${floorY} 0,${height}`} fill="#111827" stroke={INK} strokeWidth={8} />
          <polygon points={`${width},0 ${width * 0.66},190 ${width * 0.66},${floorY} ${width},${height}`} fill="#111827" stroke={INK} strokeWidth={8} />
          <rect x={width * 0.34} y={190} width={width * 0.32} height={floorY - 190} fill="#FDE68A" opacity={0.28} />
          {/* World Cup trophy gleaming on plinth */}
          <g transform={`translate(${width * 0.5}, ${floorY - 165})`}>
            <rect x={-26} y={36} width={52} height={80} fill="#1E293B" stroke="#FACC15" strokeWidth={4} />
            <path d="M -18 36 L -8 -18 L -28 -58 L 28 -58 L 8 -18 L 18 36 Z" fill="#FACC15" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-70} r={18} fill="#FEF08A" stroke={INK} strokeWidth={4} />
          </g>
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY + 34} scale={sc * 1.16} facing={1} mood="thinking" action="walk" viseme="X" seed={1} />
        </g>
      );
    }

    case "yokohama_67_kahn_rebound_pounce": {
      const hx = fx(interpolate(prog, [0, 0.55, 1], [480, 1140, 1260]));
      heroPos.x = hx;
      keeperPos.x = fx(1420);
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.5} y={148} text={scoreFlash || "1 - 0"} bg="#15803D" fg="#FACC15" />
          <ChubbyStickRig config={keeperCfg} x={keeperPos.x} y={floorY + 18} scale={sc * 1.06} facing={-1} mood="shocked" action="keeper_dive" viseme="X" seed={8} />
          <ChubbyStickRig config={heroCfg} x={hx} y={floorY + 4} scale={sc * 1.08} facing={1} mood="happy" action={prog > 0.5 ? "shoot_strike" : "dribble_sprint"} viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={prog < 0.55 ? fx(1280) : interpolate(prog, [0.55, 0.85], [fx(1280), fx(1660)], { extrapolateRight: "clamp" })} y={floorY - 14 - Math.sin(prog * Math.PI) * 28} rot={localFrame * 34} />
        </g>
      );
    }

    case "yokohama_79_rivaldo_dummy_brace": {
      heroPos.x = fx(880);
      partnerPos.x = fx(640);
      keeperPos.x = fx(1520);
      return (
        <g>
          <ScoreBadgeSvg x={width * 0.5} y={148} text={scoreFlash || "2 - 0"} bg="#FACC15" fg={INK} />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 4} scale={sc * 1.02} facing={1} mood="smug" action="jump" viseme="X" seed={11} />
          <ChubbyStickRig config={keeperCfg} x={keeperPos.x} y={floorY + 18} scale={sc * 1.04} facing={-1} mood="shocked" action="keeper_dive" viseme="X" seed={8} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 4} scale={sc * 1.1} facing={1} mood="happy" action={prog > 0.65 ? "knee_slide" : "shoot_strike"} viseme={computeViseme("happy", true, 1)} seed={1} />
          <MiniBall x={interpolate(prog, [0, 0.65], [fx(520), fx(1650)], { extrapolateRight: "clamp" })} y={floorY - 18} rot={localFrame * 36} />
        </g>
      );
    }

    case "old_trafford_red_tiers_ovation": {
      heroPos.x = width * 0.5;
      return (
        <g>
          {/* Steep red brick Old Trafford stands with standing applauding crowd rows */}
          <rect x={0} y={80} width={width} height={floorY - 80} fill="#7F1D1D" stroke={INK} strokeWidth={8} />
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r}>
              <line x1={0} y1={170 + r * 92} x2={width} y2={170 + r * 92} stroke="#450A0A" strokeWidth={12} />
              {Array.from({ length: 24 }).map((_, c) => (
                <circle key={c} cx={40 + c * 82} cy={148 + r * 92 - Math.abs(Math.sin(localFrame * 0.2 + c + r)) * 8} r={14} fill={c % 3 === 0 ? "#FEF3C7" : c % 2 === 0 ? "#EF4444" : "#F8FAFC"} />
              ))}
            </g>
          ))}
          <ScoreBadgeSvg x={width * 0.5} y={136} text={scoreFlash || "HAT-TRICK"} bg="#FFFFFF" fg={INK} />
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY + 6} scale={sc * 1.18} facing={1} mood="happy" action="bow" viseme={computeViseme("happy", true, 1)} seed={1} />
        </g>
      );
    }

    case "twilight_scale_hypothyroid_dignity": {
      heroPos.x = width * 0.48;
      return (
        <g>
          {/* Quiet medical chart & mirror */}
          <rect x={width * 0.62} y={240} width={220} height={260} rx={12} fill="#F8FAFC" stroke={INK} strokeWidth={6} />
          <text x={width * 0.62 + 110} y={292} textAnchor="middle" fill="#0284C7" fontSize={22} fontWeight={900}>HỒ SƠ Y TẾ</text>
          <polyline points={`${width * 0.62 + 28},420 ${width * 0.62 + 78},390 ${width * 0.62 + 128},445 ${width * 0.62 + 190},400`} fill="none" stroke="#EF4444" strokeWidth={6} />
          <ChubbyStickRig config={heroCfg} x={heroPos.x} y={floorY + 6} scale={sc * 1.08} facing={1} mood="sad" action="idle" viseme={computeViseme("sad", true, 1)} seed={1} />
        </g>
      );
    }

    case "corinthians_2011_farewell_mic": {
      heroPos.x = width * 0.5;
      return (
        <g>
          <polygon points={`${width * 0.5 - 120},0 ${width * 0.5 + 120},0 ${width * 0.5 + 290},${height} ${width * 0.5 - 290},${height}`} fill="#FFFFFF" opacity={0.1} />
          <ChubbyStickRig config={heroCfg} x={width * 0.5} y={floorY - 26} scale={sc * 1.16} facing={1} mood="sad" action="talk" viseme={computeViseme("sad", true, 1)} seed={1} />
          {/* Press table & microphones */}
          <rect x={width * 0.24} y={floorY - 96} width={width * 0.52} height={96} rx={10} fill="#18181B" stroke={INK} strokeWidth={6} />
          <text x={width * 0.5} y={floorY - 38} textAnchor="middle" fill="#F8FAFC" fontSize={26} fontWeight={900}>14 / 02 / 2011 · SÃO PAULO</text>
          {[-48, 0, 48].map((ox, i) => (
            <circle key={i} cx={width * 0.5 + ox} cy={floorY - 124} r={9} fill="#94A3B8" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    }

    case "golden_dusk_boots_and_ragball": {
      // Positioned cleanly in LEFT half so RIGHT half (x > 960) stays 100% open for UnifiedBoOutroCard!
      partnerPos.x = 410;
      heroPos.x = 740;
      return (
        <g>
          {/* Warm golden sunset rays */}
          <polygon points={`200,0 560,0 920,${height} 120,${height}`} fill="#FDE68A" opacity={0.14} />
          {/* Pair of #9 boots resting beside stitched Rio rag-ball */}
          <g transform={`translate(730, ${floorY - 8})`}>
            <path d="M -92 0 L -86 -44 L -32 -44 L 8 -14 L 44 -4 L 44 12 L -92 12 Z" fill="#94A3B8" stroke={INK} strokeWidth={5} />
            <path d="M -68 -24 L -36 -24" stroke="#1D4ED8" strokeWidth={5} />
          </g>
          <MiniBall x={610} y={floorY - 14} r={22} rag />
          <ChubbyStickRig config={partnerCfg} x={partnerPos.x} y={floorY + 8} scale={sc * 1.06} facing={1} mood="happy" action="talk" viseme={computeViseme("happy", true, 9)} seed={9} />
        </g>
      );
    }
  }
};
