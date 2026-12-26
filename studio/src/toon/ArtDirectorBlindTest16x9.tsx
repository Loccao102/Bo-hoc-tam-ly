import React from "react";
import { AbsoluteFill } from "remotion";
import { ChubbyStickRig, ToonAction, ToonMood, ToonProp } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { VlL01LoGachCu, VlL01NhaBaKien } from "./episodes/VlL01CustomScenes";

const LINEUP: Array<{
  preset: string;
  mood: ToonMood;
  action: ToonAction;
  prop: ToonProp;
}> = [
  { preset: "su_gia_host", mood: "happy", action: "point_up", prop: "pointer" },
  { preset: "tran_thu_do", mood: "angry", action: "idle", prop: "imperial_seal" },
  { preset: "yuan_soldier", mood: "angry", action: "idle", prop: "spear" },
  { preset: "chi_pheo_young", mood: "happy", action: "idle", prop: "hoe" },
  { preset: "chi_pheo", mood: "angry", action: "talk", prop: "wine_jug" },
  { preset: "ba_kien", mood: "smug", action: "point_up", prop: "fan" },
  { preset: "thi_no", mood: "happy", action: "idle", prop: "bowl" },
];

export const ArtDirectorBlindTest16x9: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F0E6", fontFamily: "Be Vietnam Pro, sans-serif", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "18px 42px 8px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <span style={{ fontSize: 15, fontWeight: 900, color: "#B91C1C", letterSpacing: 2.5 }}>ART DIRECTOR BLIND TEST · 0 CHỮ CHÚ THÍCH</span>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#1A1411" }}>Nhìn 0.5 Giây Có Biết AI Là AI &amp; ĐÂY Là Đâu?</div>
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#57534E" }}>
          Hàng 1: Màu đầy đủ (không nhãn) · Hàng 2: Bóng đen thuần · Hàng 3: Bối cảnh (không tiêu đề)
        </div>
      </div>

      {/* ROW 1 & 2: Color Lineup + Pure Black Silhouette Test */}
      <svg width={1920} height={540} viewBox="0 0 1920 540" style={{ position: "absolute", top: 82, left: 0 }}>
        <defs>
          <filter id="pure-silhouette">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.10  0 0 0 0 0.08  0 0 0 0 0.07  0 0 0 1 0"
            />
          </filter>
        </defs>

        {/* Subtle shelf bands */}
        <rect x={36} y={6} width={1848} height={272} rx={18} fill="#FFFDF7" stroke="#1A1411" strokeWidth={4} />
        <rect x={36} y={292} width={1848} height={238} rx={18} fill="#E7DFD1" stroke="#1A1411" strokeWidth={4} />

        {/* ROW 1: Full Color — ZERO LABELS */}
        {LINEUP.map((it, i) => {
          const x = 170 + i * 260;
          return (
            <ChubbyStickRig
              key={`c-${i}`}
              config={resolveToonCast(it.preset)}
              x={x}
              y={254}
              scale={0.86}
              facing={1}
              mood={it.mood}
              action={it.action}
              prop={it.prop}
              viseme="X"
              showLabel={false}
              seed={i + 1}
            />
          );
        })}

        {/* ROW 2: Pure Black Silhouette — Classic Pixar/Disney Readability Test */}
        <g filter="url(#pure-silhouette)">
          {LINEUP.map((it, i) => {
            const x = 170 + i * 260;
            return (
              <ChubbyStickRig
                key={`s-${i}`}
                config={resolveToonCast(it.preset)}
                x={x}
                y={510}
                scale={0.76}
                facing={1}
                mood={it.mood}
                action={it.action}
                prop={it.prop}
                viseme="X"
                hideShadow
                showLabel={false}
                seed={i + 1}
              />
            );
          })}
        </g>
      </svg>

      {/* ROW 3: Repainted Storytelling Environments — ZERO TITLE CARDS */}
      <div style={{ position: "absolute", top: 632, left: 36, width: 912, height: 424, borderRadius: 20, overflow: "hidden", border: "5px solid #1A1411", boxShadow: "0 10px 0 rgba(26,20,17,0.18)" }}>
        <div style={{ width: 1920, height: 1080, transform: "scale(0.475)", transformOrigin: "top left", position: "absolute", top: 0, left: 0 }}>
          <VlL01LoGachCu localFrame={30} width={1920} height={1080} showTitle={false} />
        </div>
      </div>

      <div style={{ position: "absolute", top: 632, right: 36, width: 912, height: 424, borderRadius: 20, overflow: "hidden", border: "5px solid #1A1411", boxShadow: "0 10px 0 rgba(26,20,17,0.18)" }}>
        <div style={{ width: 1920, height: 1080, transform: "scale(0.475)", transformOrigin: "top left", position: "absolute", top: 0, left: 0 }}>
          <VlL01NhaBaKien localFrame={30} width={1920} height={1080} showTitle={false} computeViseme={() => "X"} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
