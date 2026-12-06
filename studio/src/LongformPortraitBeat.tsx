import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "./components/BullHost";
import { FONT_FAMILY } from "./theme";
import { AlignedBeat, BullMood, BullPose, BullProp } from "./types";

const INK = "#242320";
const PAPER = "#FCFBF7";
const MUTED = "#6D6A60";
const RED = "#C7463D";
const TEAL = "#347A78";

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = MUTED }) => (
  <div style={{ color, font: `800 22px ${FONT_FAMILY}`, letterSpacing: 2 }}>{children}</div>
);

const LongformPortraitVisual: React.FC<{ beat: AlignedBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = beat.sceneProps || {};
  const kind = p.visualKind || "editorial";
  const pop = (i: number) => spring({ frame: Math.max(0, frame - i * 7), fps, config: { damping: 17, stiffness: 120 } });
  const cardStyle: React.CSSProperties = {
    background: PAPER, border: `3px solid ${INK}`, borderRadius: 12,
    boxShadow: "8px 10px 0 rgba(36,35,32,.12)", padding: "24px 26px",
    color: INK, fontFamily: FONT_FAMILY,
  };

  if (p.photo) {
    return <div style={{ position: "relative", width: "100%", height: 540, overflow: "hidden", border: `3px solid ${INK}`, background: "#E5DED0" }}>
      <Img src={staticFile(p.photo)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.photoPos || "center" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 18, background: "rgba(22,21,19,.82)", color: "white", font: `700 17px ${FONT_FAMILY}` }}>{p.photoCaption || "Ảnh tư liệu"} · {p.provenance || "Nguồn trong ghi chú tập"}</div>
    </div>;
  }

  if (kind === "calendar") {
    const dates: string[] = p.dates || ["THỨ HAI", "ĐẦU THÁNG", "NĂM MỚI", "SINH NHẬT"];
    return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, minHeight: 400 }}>{dates.slice(0, 4).map((date, i) =>
      <div key={date} style={{ ...cardStyle, minHeight: 175, display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${(1 - pop(i)) * 22}px) rotate(${i % 2 ? 1 : -1}deg)` }}>
        <div style={{ display: "flex", gap: 7 }}>{[0, 1, 2].map((j) => <span key={j} style={{ width: 12, height: 12, borderRadius: 20, background: j === 0 ? RED : "#D7D0C3" }} />)}</div>
        <div style={{ font: `900 26px ${FONT_FAMILY}`, lineHeight: 1.2 }}>{date}</div>
        <div style={{ height: 8, width: `${58 + i * 8}%`, background: i === 0 ? RED : TEAL, borderRadius: 5 }} />
      </div>)}</div>;
  }

  if (kind === "comparison") {
    const columns = p.columns || [];
    return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>{columns.slice(0, 2).map((col: any, i: number) =>
      <div key={col.title} style={{ ...cardStyle, minHeight: 400, padding: "22px 18px", transform: `translateY(${(1 - pop(i)) * 18}px)` }}>
        <Label color={i ? TEAL : RED}>{col.title}</Label>
        <div style={{ display: "grid", gap: 14, marginTop: 22 }}>{(col.items || []).slice(0, 4).map((item: string, j: number) =>
          <div key={item} style={{ display: "flex", alignItems: "flex-start", gap: 10, font: `700 22px ${FONT_FAMILY}`, lineHeight: 1.22, opacity: pop(j) }}><span style={{ width: 13, height: 13, marginTop: 5, borderRadius: 20, background: i ? TEAL : RED, flex: "0 0 auto" }} />{item}</div>)}</div>
      </div>)}</div>;
  }

  if (kind === "ifThen") {
    return <div style={{ display: "grid", gap: 14 }}>
      <div style={{ ...cardStyle, borderStyle: "dashed", borderColor: TEAL, transform: `translateY(${(1 - pop(0)) * 18}px)` }}><Label color={TEAL}>NẾU · TÍN HIỆU CỤ THỂ</Label><div style={{ marginTop: 12, font: `800 25px ${FONT_FAMILY}`, lineHeight: 1.28 }}>{p.cue || "Khi đến tình huống đã chọn"}</div></div>
      <div style={{ height: 35, textAlign: "center", color: RED, font: `900 36px ${FONT_FAMILY}` }}>↓ THÌ</div>
      <div style={{ ...cardStyle, background: "#E6F0EC", transform: `translateY(${(1 - pop(1)) * 18}px)` }}><Label color={TEAL}>HÀNH ĐỘNG · BƯỚC NHỎ</Label><div style={{ marginTop: 12, font: `800 25px ${FONT_FAMILY}`, lineHeight: 1.28 }}>{p.action || "Bắt đầu bước nhỏ đã định"}</div></div>
    </div>;
  }

  if (kind === "progress" || kind === "summary") {
    const items: string[] = kind === "progress" ? (p.steps || []) : (p.points || []);
    const title = kind === "progress" ? "THEO DÕI ĐỂ ĐIỀU CHỈNH" : "NĂM ĐIỂM CẦN NHỚ";
    return <div style={{ ...cardStyle, display: "grid", gap: 11, padding: 22 }}><Label color={TEAL}>{title}</Label>{items.slice(0, 5).map((item, i) =>
      <div key={item} style={{ display: "flex", alignItems: "center", gap: 14, transform: `translateX(${(1 - pop(i)) * 24}px)` }}><span style={{ flex: "0 0 auto", width: 38, height: 38, borderRadius: 22, background: i < 2 ? TEAL : "#E8E0D3", border: `2px solid ${INK}`, color: i < 2 ? "white" : INK, display: "grid", placeItems: "center", font: `900 19px ${FONT_FAMILY}` }}>{i < 2 ? "✓" : i + 1}</span><span style={{ font: `800 23px ${FONT_FAMILY}`, lineHeight: 1.2 }}>{item}</span></div>)}</div>;
  }

  return <div style={{ ...cardStyle, minHeight: 250, display: "grid", placeItems: "center", textAlign: "center", transform: `translateY(${(1 - pop(0)) * 20}px)` }}>
    <div><Label color={TEAL}>{p.provenance || "MINH HỌA · KHÔNG PHẢI FOOTAGE GỐC"}</Label><div style={{ marginTop: 18, font: `900 36px ${FONT_FAMILY}`, lineHeight: 1.2 }}>{beat.headline}</div></div>
  </div>;
};

export const LongformPortraitBeat: React.FC<{ beat: AlignedBeat; outfit: string; mouthOpen: number }> = ({ beat, outfit, mouthOpen }) => {
  const p = beat.sceneProps || {};
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 245, left: 42, right: 42, bottom: 840, padding: "26px 24px 22px", background: "rgba(242,235,221,.94)", border: "2px solid rgba(36,35,32,.2)", borderRadius: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 20 }}><Label color={p.register === "research" ? TEAL : RED}>{beat.kicker || p.chapterTitle || "BÒ HỌC TÂM LÝ"}</Label>{p.source && <div style={{ color: MUTED, font: `600 13px ${FONT_FAMILY}`, textAlign: "right", maxWidth: 310 }}>{p.source}</div>}</div>
      <div style={{ marginBottom: 20, color: INK, font: `900 35px ${FONT_FAMILY}`, lineHeight: 1.13 }}>{beat.headline}</div>
      <LongformPortraitVisual beat={beat} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 535, height: 300, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <BullHost mood={(beat.mood || "curious") as BullMood} pose={(beat.pose || "talk") as BullPose} prop={(beat.prop || "none") as BullProp} outfit={outfit as any} lookAt={beat.lookAt || "right"} mouthOpen={mouthOpen} scale={1.08} />
    </div>
  </AbsoluteFill>;
};
