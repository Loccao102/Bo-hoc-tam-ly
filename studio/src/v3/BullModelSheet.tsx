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
  pip?: boolean;
  chalkMode?: boolean;
  mouthOpen: number;
}[] = [
  { title: "01 · CLOSEUP CHỈ TAY (ĐÚNG MẪU)", mood: "curious", pose: "point_up", prop: "none", closeup: true, mouthOpen: 0.55 },
  { title: "02 · TOÀN THÂN TƯƠI CƯỜI", mood: "confident", pose: "present", prop: "coffee", mouthOpen: 0.04 },
  { title: "03 · NHÚN VAI NGHI NGỜ", mood: "skeptical", pose: "shrug", prop: "none", mouthOpen: 0.35 },
  { title: "04 · SUY TƯ CẦM KÍNH LÚP", mood: "thinking", pose: "think_chin", prop: "magnifying_glass", mouthOpen: 0.04 },
  { title: "05 · HÁO HỨC BÓNG ĐÈN", mood: "excited", pose: "point_up", prop: "lightbulb", mouthOpen: 0.45 },
  { title: "06 · PIP GÓC & BẢNG PHẤN", mood: "curious", pose: "talk", prop: "none", pip: true, mouthOpen: 0.32 },
];

export const BullModelSheet: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paper,
        backgroundImage: `radial-gradient(${PALETTE.paperDot} 1.6px, transparent 1.6px)`,
        backgroundSize: "38px 38px",
        padding: "40px 56px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <FontStyles />
      <ScribbleDefs />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: PALETTE.ink }}>
          MODEL SHEET · BÒ HỌC TÂM LÝ v3 (1C CHÌ SÁP NGUỆCH NGOẠC)
        </div>
        <div style={{ padding: "8px 18px", borderRadius: 10, background: PALETTE.card, border: `2.4px solid ${PALETTE.ink}`, fontSize: 19, fontWeight: 800, color: PALETTE.teal }}>
          Rig 2D đa lớp từ bản 1C · Lip-sync 30fps · Line-Boil 6fps · Bảng phấn
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(2, 1fr)", gap: 28, flex: 1 }}>
        {CELLS.map((c, idx) => (
          <PaperNote
            key={c.title}
            pinStyle={idx % 2 === 0 ? "tape" : "pin"}
            pinColor={PALETTE.coral}
            rotateDeg={idx % 2 === 0 ? -0.4 : 0.4}
            style={{
              padding: "20px 22px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: PALETTE.teal, letterSpacing: "0.02em" }}>
              {c.title}
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
              <BullHost
                mood={c.mood}
                pose={c.pose}
                prop={c.prop}
                outfit="mind"
                lookAt="right"
                mouthOpen={c.mouthOpen}
                closeup={c.closeup}
                pip={c.pip}
                scale={c.closeup ? 0.82 : 0.84}
              />
              {c.pip && (
                <div style={{ padding: 18, borderRadius: 16, background: PALETTE.chalkBg, border: `2.5px solid ${PALETTE.ink}` }}>
                  <BullHost
                    mood="curious"
                    pose="talk"
                    prop="none"
                    outfit="mind"
                    lookAt="audience"
                    mouthOpen={0.04}
                    chalkMode
                    scale={0.62}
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
