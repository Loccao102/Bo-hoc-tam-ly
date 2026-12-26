import React from "react";
import { AbsoluteFill } from "remotion";
import { ChubbyStickRig } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { BO_ERA_WARDROBES, ToonEraId, resolveCowForEra } from "./eraWardrobes";
import { CartoonStageBackdrop } from "./CartoonStage";

const ERA_LIST: ToonEraId[] = [
  "tran_dynasty",
  "le_so_dynasty",
  "tay_son",
  "vu_dai_1940",
  "vo_nhat_1945",
  "modern_geo",
];

/**
 * SIGNATURE BRAND SHOWCASE: "Con Bò Xuyên Không Nhòm Chuyện Theo Nguyên Tác"
 * Row 1: All 6 period disguises keeping unmistakable spotted Cow ears + golden horns
 * Row 2: Live peeking NPC cameos inside the upgraded Art-Director stages!
 */
export const BoEraWardrobeShowcase16x9: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1411", fontFamily: "Be Vietnam Pro, sans-serif", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "22px 44px 10px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 900, color: "#F59E0B", letterSpacing: 2.5 }}>
            SIGNATURE BRAND CONCEPT · BÒ XUYÊN KHÔNG NHÒM CHUYỆN
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFDF7" }}>
            1 Mascot Con Bò — Hóa Trang Đúng 6 Thời Kỳ Lịch Sử &amp; Văn Học
          </div>
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#FDE68A" }}>
          Tai bò đốm + Sừng vàng cố định → Đổi trang phục theo nguyên tác từng tập!
        </div>
      </div>

      {/* ROW 1: 6 Era Wardrobe Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, padding: "10px 44px" }}>
        {ERA_LIST.map((era, i) => {
          const meta = BO_ERA_WARDROBES[era];
          return (
            <div key={era} style={{ backgroundColor: "#FFFDF7", border: "5px solid #F59E0B", borderRadius: 22, padding: "10px 10px 14px", textAlign: "center", boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>
              <div style={{ backgroundColor: "#1A1411", color: "#FEF08A", borderRadius: 99, padding: "4px 10px", fontSize: 12, fontWeight: 900, marginBottom: 4 }}>
                {meta.periodTag}
              </div>
              <svg width={260} height={272} viewBox="0 0 260 272" style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
                <ChubbyStickRig
                  config={meta.config}
                  x={era === "tay_son" ? 90 : 124}
                  y={254}
                  scale={era === "tay_son" ? 0.72 : 0.88}
                  facing={1}
                  mood="happy"
                  action={era === "tay_son" ? "raise_flag" : era === "modern_geo" ? "point_up" : "talk"}
                  prop={meta.defaultProp}
                  viseme="X"
                  showLabel={false}
                  seed={i + 1}
                />
              </svg>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#1A1411" }}>{meta.label}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#57534E", marginTop: 2, lineHeight: 1.3 }}>{meta.description}</div>
            </div>
          );
        })}
      </div>

      {/* ROW 2: Live "Bò Nhòm Nhòm Kể Chuyện" Cameos inside upgraded Art-Director Stages */}
      <div style={{ padding: "14px 44px 0", fontSize: 18, fontWeight: 900, color: "#FDE68A", letterSpacing: 1 }}>
        ▶ BỐI CẢNH ĐÃ NÂNG CẤP + BÒ NHẬP VAI NHÒM CHUYỆN TRỰC TIẾP:
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, padding: "12px 44px" }}>
        {/* Scene 1: Bến Bình Than (Thời Trần) */}
        <div style={{ position: "relative", height: 472, borderRadius: 22, overflow: "hidden", border: "5px solid #F59E0B", boxShadow: "0 14px 0 rgba(0,0,0,0.42)" }}>
          <div style={{ width: 1920, height: 1080, transform: "scale(0.478)", transformOrigin: "top left", position: "absolute", top: -22, left: 0 }}>
            <CartoonStageBackdrop preset="binh_than_dock" width={1920} height={1080} floorY={890} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {/* Main Historical Cast Acting */}
              <ChubbyStickRig config={resolveToonCast("tran_thu_do")} x={880} y={890} scale={1.75} facing={1} mood="angry" action="point_up" prop="imperial_seal" showLabel seed={1} viseme="X" />
              <ChubbyStickRig config={resolveToonCast("yuan_soldier")} x={1350} y={890} scale={1.72} facing={-1} mood="shocked" action="panic_wave" prop="spear" showLabel seed={2} viseme="X" />
              {/* Cow disguised in Trần dynasty robe PEEKING behind left corner post! */}
              <ChubbyStickRig config={resolveCowForEra("tran_dynasty", "Bò hóng chuyện")} x={155} y={960} scale={1.55} facing={1} mood="smug" action="idle" prop="fan" showLabel={false} seed={9} viseme="X" />
            </svg>
          </div>
          <div style={{ position: "absolute", top: 14, left: 16, backgroundColor: "rgba(26,20,17,0.92)", color: "#FEF08A", padding: "7px 18px", borderRadius: 99, fontSize: 15, fontWeight: 900, border: "3px solid #F59E0B" }}>
            Bến Bình Than (1258) · Bò cải trang áo giao lĩnh Trần nhòm ở góc bến!
          </div>
        </div>

        {/* Scene 2: Cổng Làng Vũ Đại (1941 · Chí Phèo) */}
        <div style={{ position: "relative", height: 472, borderRadius: 22, overflow: "hidden", border: "5px solid #38BDF8", boxShadow: "0 14px 0 rgba(0,0,0,0.42)" }}>
          <div style={{ width: 1920, height: 1080, transform: "scale(0.478)", transformOrigin: "top left", position: "absolute", top: -22, left: 0 }}>
            <CartoonStageBackdrop preset="vu_dai_village" width={1920} height={1080} floorY={890} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {/* Main Literary Cast Acting */}
              <ChubbyStickRig config={resolveToonCast("chi_pheo")} x={680} y={895} scale={1.75} facing={1} mood="angry" action="talk" prop="wine_jug" showLabel seed={3} viseme="X" />
              <ChubbyStickRig config={resolveToonCast("ba_kien")} x={1180} y={895} scale={1.78} facing={-1} mood="smug" action="point_up" prop="fan" showLabel seed={4} viseme="X" />
              {/* Cow disguised as 1941 peasant reporter PEEKING on the right edge! */}
              <ChubbyStickRig config={resolveCowForEra("vu_dai_1940", "Bò ghi chép")} x={1765} y={960} scale={1.52} facing={-1} mood="shocked" action="idle" prop="book" showLabel={false} seed={8} viseme="X" />
            </svg>
          </div>
          <div style={{ position: "absolute", top: 14, left: 16, backgroundColor: "rgba(26,20,17,0.92)", color: "#E0F2FE", padding: "7px 18px", borderRadius: 99, fontSize: 15, fontWeight: 900, border: "3px solid #38BDF8" }}>
            Cổng Làng Vũ Đại (1941) · Bò mặc áo bà ba nón lá cầm sổ đứng hóng!
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
