import React from "react";
import { AbsoluteFill } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles, PaperNote, ScribbleDefs } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE } from "../theme";
import { BullMood, BullPose, BullProp } from "../types";

const CELLS: {
  title: string;
  mood: BullMood;
  pose: BullPose;
  prop: BullProp;
  closeup?: boolean;
  chalkMode?: boolean;
  mouthOpen: number;
}[] = [
  { title: "01 · GIÁO SƯ TÂM SỰ (ẤM ÁP)", mood: "confident", pose: "present", prop: "coffee", mouthOpen: 0.04 },
  { title: "02 · TÒ MÒ GỢI MỞ (CLOSEUP)", mood: "curious", pose: "point_up", prop: "none", closeup: true, mouthOpen: 0.42 },
  { title: "03 · SUY TƯ CHIÊM NGHIỆM", mood: "thinking", pose: "think_chin", prop: "magnifying_glass", mouthOpen: 0.04 },
  { title: "04 · NGHI NGỜ DÍ DỎM", mood: "skeptical", pose: "shrug", prop: "none", mouthOpen: 0.25 },
  { title: "05 · GIẬT MÌNH VỠ LẼ", mood: "shocked", pose: "point_up", prop: "lightbulb", mouthOpen: 0.58 },
  { title: "06 · ĐỒNG CẢM / LO LẮNG", mood: "worried", pose: "talk", prop: "brain", mouthOpen: 0.12 },
  { title: "07 · HÀO HỨNG CƯỜI TÍT MẮT", mood: "excited", pose: "point_up", prop: "lightbulb", mouthOpen: 0.46 },
  { title: "08 · MỆT MỎI / THƯƠNG CẢM", mood: "exhausted", pose: "exhausted", prop: "none", mouthOpen: 0.04 },
  { title: "09 · NGHIÊM TÚC CẢNH BÁO & PHẤN", mood: "angry", pose: "point_up", prop: "clipboard", mouthOpen: 0.34 },
];

export const BullModelSheet: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: "38px 38px",
        padding: "26px 40px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <FontStyles />
      <ScribbleDefs />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: PALETTE.ink }}>
          MODEL SHEET · GIÁO SƯ BÒ 1C v4.5 — 9 BIỂU CẢM &amp; NÉT MẮT CÓ HỒN
        </div>
        <div style={{ padding: "7px 16px", borderRadius: 10, background: PALETTE.card, border: `2.4px solid ${PALETTE.ink}`, fontSize: 17, fontWeight: 800, color: PALETTE.teal }}>
          Mí mắt trên đậm · Nếp cười · 2 đốm sáng mắt · Chì sáp sắc nét
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(3, 1fr)", gap: 18, flex: 1 }}>
        {CELLS.map((c, idx) => (
          <PaperNote
            key={c.title}
            pinStyle={idx % 2 === 0 ? "tape" : "pin"}
            pinColor={PALETTE.coral}
            rotateDeg={idx % 2 === 0 ? -0.35 : 0.35}
            style={{
              padding: "12px 16px 8px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: PALETTE.teal, letterSpacing: "0.02em" }}>
              {c.title}
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
              {c.closeup ? (
                <div style={{ transform: "scale(0.56)", transformOrigin: "center center", height: 220, display: "flex", alignItems: "center" }}>
                  <BullHost
                    mood={c.mood}
                    pose={c.pose}
                    prop={c.prop}
                    outfit="mind"
                    lookAt="audience"
                    mouthOpen={c.mouthOpen}
                    closeup
                  />
                </div>
              ) : (
                <BullHost
                  mood={c.mood}
                  pose={c.pose}
                  prop={c.prop}
                  outfit="mind"
                  lookAt="audience"
                  mouthOpen={c.mouthOpen}
                  scale={0.68}
                />
              )}
              {idx === 8 && (
                <div style={{ padding: "8px 10px", borderRadius: 12, background: PALETTE.chalkBg, border: `2.2px solid ${PALETTE.ink}` }}>
                  <BullHost
                    mood="thinking"
                    pose="think_chin"
                    prop="none"
                    outfit="mind"
                    lookAt="audience"
                    mouthOpen={0.04}
                    chalkMode
                    scale={0.54}
                  />
                </div>
              )}
            </div>
          </PaperNote>
        ))}
      </div>
    </AbsoluteFill>
  );
};
