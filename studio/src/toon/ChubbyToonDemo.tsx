import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { ChubbyStickConfig, ChubbyStickRig, ToonMood, ToonViseme } from "./ChubbyStickRig";
import {
  CartoonStageBackdrop,
  ComicImpactBurst,
  ComicSpeedLines,
  ReactionPop,
  SpeechBubble,
} from "./CartoonStage";

loadBeVietnam("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "vietnamese"] });
loadNotoSerif("normal", { weights: ["700", "900"], subsets: ["latin", "vietnamese"] });

// === 3-CHANNEL ARCHETYPE CAST (Người que béo có đặc tính riêng!) ===
const TRAN_QUOC_TOAN: ChubbyStickConfig = {
  label: "Trần Quốc Toản (Sử)",
  skinColor: "#FFF1DC",
  bodyColor: "#B91C1C",
  accentColor: "#F59E0B",
  limbColor: "#292524",
  shoeColor: "#451A03",
  hat: "khan_dong",
  hatColor: "#1E293B",
  hatAccent: "#FBBF24",
  chubbiness: 1.12,
  heightScale: 0.94,
  outfitStyle: "ao_giao_linh",
  scarfColor: "#F59E0B",
  blush: true,
  flagText: "PHÁ CƯỜNG ĐỊCH BÁO HOÀNG ÂN",
};

const VUA_NHAN_TONG: ChubbyStickConfig = {
  label: "Vua Nhân Tông (Sử)",
  skinColor: "#FFF1DC",
  bodyColor: "#F59E0B",
  accentColor: "#991B1B",
  limbColor: "#3B281E",
  shoeColor: "#78350F",
  hat: "vuong_mien",
  hatColor: "#1C1917",
  hatAccent: "#FDE047",
  mustache: "royal",
  beard: true,
  hairColor: "#1C1917",
  chubbiness: 1.18,
  heightScale: 1.05,
  outfitStyle: "royal_robe",
  blush: false,
};

const LINH_GAC: ChubbyStickConfig = {
  label: "Lính gác (Sử)",
  skinColor: "#FFEED6",
  bodyColor: "#57534E",
  accentColor: "#DC2626",
  limbColor: "#292524",
  shoeColor: "#1C1917",
  hat: "mu_linh",
  hatAccent: "#F59E0B",
  chubbiness: 1.08,
  heightScale: 1.02,
  outfitStyle: "soldier_armor",
  blush: false,
};

const CHI_PHEO_VAN: ChubbyStickConfig = {
  label: "Chí Phèo (Văn)",
  skinColor: "#FCE3C5",
  bodyColor: "#6B5B4A",
  accentColor: "#FEF3C7",
  limbColor: "#3F3731",
  shoeColor: "#451A03",
  hat: "toc_bui",
  hairColor: "#1C1917",
  mustache: "villager",
  chubbiness: 1.16,
  heightScale: 1.0,
  outfitStyle: "ao_ba_ba",
  blush: true,
};

const BA_KIEN_VAN: ChubbyStickConfig = {
  label: "Bá Kiến (Văn)",
  skinColor: "#FFF0D6",
  bodyColor: "#1E3A8A",
  accentColor: "#F59E0B",
  limbColor: "#1E293B",
  shoeColor: "#0F172A",
  hat: "khan_dong",
  hatColor: "#0F172A",
  hatAccent: "#D97706",
  glasses: true,
  mustache: "scholar",
  chubbiness: 1.28,
  heightScale: 1.04,
  outfitStyle: "ao_giao_linh",
  blush: false,
};

const SINH_VIEN_DIA: ChubbyStickConfig = {
  label: "Bạn Học Địa (Địa)",
  skinColor: "#FFF4E3",
  bodyColor: "#15803D",
  accentColor: "#FDE047",
  limbColor: "#1E293B",
  shoeColor: "#451A03",
  hat: "non_la",
  chubbiness: 1.04,
  heightScale: 0.96,
  outfitStyle: "ao_ba_ba",
  blush: true,
};

const BO_DIA_LY: ChubbyStickConfig = {
  label: "Bò Địa Lý (Địa)",
  skinColor: "#FFF4E3",
  bodyColor: "#0284C7",
  accentColor: "#FBBF24",
  limbColor: "#1E293B",
  shoeColor: "#78350F",
  hat: "mu_tham_hiem",
  hatAccent: "#B45309",
  glasses: true,
  scarfColor: "#EF4444",
  chubbiness: 1.2,
  heightScale: 0.98,
  outfitStyle: "explorer_vest",
  blush: true,
};

/** 1920x1080 Character & Style Showcase Sheet for the 3 New Cartoon Channels */
export const ChubbyToonSheet16x9: React.FC = () => {
  const moods: { mood: ToonMood; title: string }[] = [
    { mood: "idle", title: "Bình tĩnh" },
    { mood: "happy", title: "Vui sướng" },
    { mood: "shocked", title: "Sốc!" },
    { mood: "smug", title: "Đắc ý" },
    { mood: "angry", title: "Tức giận" },
    { mood: "sad", title: "Buồn bã" },
    { mood: "thinking", title: "Suy nghĩ" },
    { mood: "sweat_panic", title: "Hoảng loạn" },
  ];
  const visemes: ToonViseme[] = ["X", "A", "B", "C", "D", "E", "F"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF0DC",
        fontFamily: "Be Vietnam Pro, sans-serif",
        padding: 40,
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C", letterSpacing: 2, textTransform: "uppercase" }}>
            CHUBBY STICK-TOON ENGINE V1 · TWO-PASS SEAMLESS RIG (HỌC TỪ TOONFLOW + STICK-STAGE + RHUBARB)
          </div>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: 44, fontWeight: 900, color: "#1C1511", marginTop: 4 }}>
            Bảng Tạo Hình “Người Que Béo Có Đặc Tính” — 3 Kênh Mới
          </div>
        </div>
        <div
          style={{
            backgroundColor: "#1C1511",
            color: "#FEF3C7",
            padding: "10px 22px",
            borderRadius: 99,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          $0 AI Video · 100% Code Remotion
        </div>
      </div>

      {/* 3 Channel Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 26, height: 590 }}>
        {/* Card 1: Bò Học Lịch Sử */}
        <div style={{ position: "relative", border: "5px solid #1C1511", borderRadius: 28, overflow: "hidden", backgroundColor: "#F5C38A" }}>
          <CartoonStageBackdrop preset="binh_than_dock" width={600} height={590} floorY={490} />
          <div style={{ position: "absolute", top: 18, left: 20, backgroundColor: "#991B1B", color: "#FEF3C7", padding: "8px 18px", borderRadius: 99, fontWeight: 900, fontSize: 20, border: "3px solid #1C1511" }}>
            1. BÒ HỌC LỊCH SỬ (vn-history)
          </div>
          <svg width={600} height={590} style={{ position: "relative" }}>
            <ChubbyStickRig config={TRAN_QUOC_TOAN} x={175} y={495} scale={1.12} action="raise_flag" mood="angry" prop="flag" showLabel frameOverride={40} />
            <ChubbyStickRig config={VUA_NHAN_TONG} x={435} y={495} scale={1.08} facing={-1} action="talk" mood="shocked" prop="orange_crushed" viseme="D" showLabel frameOverride={22} />
          </svg>
        </div>

        {/* Card 2: Bò Học Văn */}
        <div style={{ position: "relative", border: "5px solid #1C1511", borderRadius: 28, overflow: "hidden", backgroundColor: "#E4D2AF" }}>
          <CartoonStageBackdrop preset="vu_dai_village" width={600} height={590} floorY={490} />
          <div style={{ position: "absolute", top: 18, left: 20, backgroundColor: "#172554", color: "#FAF6EE", padding: "8px 18px", borderRadius: 99, fontWeight: 900, fontSize: 20, border: "3px solid #1C1511" }}>
            2. BÒ HỌC VĂN (vn-lit)
          </div>
          <svg width={600} height={590} style={{ position: "relative" }}>
            <ChubbyStickRig config={CHI_PHEO_VAN} x={190} y={495} scale={1.16} action="talk" mood="sad" prop="bowl" viseme="C" showLabel frameOverride={18} />
            <ChubbyStickRig config={BA_KIEN_VAN} x={425} y={495} scale={1.14} facing={-1} action="shrug" mood="smug" prop="fan" showLabel frameOverride={10} />
          </svg>
        </div>

        {/* Card 3: Bò Học Địa Lý */}
        <div style={{ position: "relative", border: "5px solid #1C1511", borderRadius: 28, overflow: "hidden", backgroundColor: "#BAE6FD" }}>
          <CartoonStageBackdrop preset="atlas_studio" width={600} height={590} floorY={490} />
          <div style={{ position: "absolute", top: 18, left: 20, backgroundColor: "#0369A1", color: "#F8FAFC", padding: "8px 18px", borderRadius: 99, fontWeight: 900, fontSize: 20, border: "3px solid #1C1511" }}>
            3. BÒ HỌC ĐỊA LÝ (vn-geo)
          </div>
          <svg width={600} height={590} style={{ position: "relative" }}>
            <ChubbyStickRig config={BO_DIA_LY} x={190} y={495} scale={1.16} action="point_up" mood="happy" prop="globe" viseme="B" showLabel frameOverride={14} />
            <ChubbyStickRig config={SINH_VIEN_DIA} x={435} y={495} scale={1.12} facing={-1} action="talk" mood="shocked" prop="pointer" viseme="E" showLabel frameOverride={16} />
          </svg>
        </div>
      </div>

      {/* Bottom Strip: 8 Expressions + 7 Rhubarb Visemes */}
      <div
        style={{
          marginTop: 22,
          height: 292,
          border: "5px solid #1C1511",
          borderRadius: 26,
          backgroundColor: "#FFFDF7",
          padding: "16px 26px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 900, color: "#1C1511", marginBottom: 6 }}>
          <span>8 BIỂU CẢM TỰ ĐỘNG + CHỚP MẮT</span>
          <span style={{ color: "#B91C1C" }}>7 KHẨU HÌNH NHÉP MIỆNG CHUẨN RHUBARB (X · A · B · C · D · E · F)</span>
        </div>
        <svg width={1780} height={224}>
          {moods.map((m, i) => (
            <g key={m.mood} transform={`translate(${108 + i * 218}, 0)`}>
              <ChubbyStickRig
                config={{ ...TRAN_QUOC_TOAN, chubbiness: 1.08 }}
                x={0}
                y={236}
                scale={0.78}
                mood={m.mood}
                viseme={m.mood === "shocked" ? "D" : visemes[i % visemes.length]}
                hideShadow
                frameOverride={12}
              />
              <rect x={-78} y={180} width={156} height={32} rx={16} fill="#1C1511" />
              <text x={0} y={202} textAnchor="middle" fill="#FEF3C7" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14.5} fontWeight={800}>
                {m.title} ({visemes[i % visemes.length]})
              </text>
            </g>
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** 16-second Animated Cartoon Demo (9:16): Bến Bình Than 1282 — Cú bóp cam đi vào lịch sử! */
export const ChubbyToonDemo9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const floorY = 1450;

  // Virtual Camera Director (Stick-Stage style: wide -> pan -> punch_in + shake -> hero wide!)
  let camX = 540;
  let camY = 1120;
  let camZoom = 1.0;
  let shakeAmp = 0;

  if (frame < 105) {
    // Scene 1 (0–3.5s): Wide establishing shot — Guard blocks young Quốc Toản
    camX = 540;
    camY = 1100;
    camZoom = interpolate(frame, [0, 105], [0.98, 1.05]);
  } else if (frame < 200) {
    // Scene 2 (3.5–6.6s): Pan over to King giving the orange
    const p = spring({ frame: frame - 105, fps, config: { damping: 14, stiffness: 90 } });
    camX = interpolate(p, [0, 1], [540, 620]);
    camY = interpolate(p, [0, 1], [1100, 1140]);
    camZoom = interpolate(p, [0, 1], [1.05, 1.16]);
  } else if (frame < 315) {
    // Scene 3 (6.6–10.5s): Punch-In close-up on the ORANGE SQUEEZE + micro shake!
    const p = spring({ frame: frame - 200, fps, config: { damping: 10, stiffness: 180 } });
    camX = interpolate(p, [0, 1], [620, 400]);
    camY = interpolate(p, [0, 1], [1140, 1185]);
    camZoom = interpolate(p, [0, 1], [1.16, 1.44]);
    if (frame >= 225 && frame <= 290) {
      shakeAmp = frame >= 240 && frame <= 275 ? 11 : 5;
    }
  } else if (frame < 375) {
    // Scene 4 (10.5–12.5s): Quick cut back wide — King & Guard jump in shock!
    camX = 540;
    camY = 1110;
    camZoom = 1.02;
    if (frame < 330) shakeAmp = 7;
  } else {
    // Scene 5 (12.5–16s): Heroic flag raise shot!
    const p = spring({ frame: frame - 375, fps, config: { damping: 12, stiffness: 110 } });
    camX = interpolate(p, [0, 1], [540, 460]);
    camY = interpolate(p, [0, 1], [1110, 1085]);
    camZoom = interpolate(p, [0, 1], [1.02, 1.18]);
  }

  const shakeX = shakeAmp ? Math.sin(frame * 2.9) * shakeAmp : 0;
  const shakeY = shakeAmp ? Math.cos(frame * 3.4) * shakeAmp * 0.7 : 0;

  // Talking viseme cycle (Rhubarb-style lip movement when speaking)
  const visCycle: ToonViseme[] = ["A", "C", "B", "D", "E", "C", "B", "X"];
  const talkVis = (offset: number): ToonViseme => visCycle[Math.floor((frame + offset) / 4) % visCycle.length];

  // Dynamic character acting states per scene
  const qtAction =
    frame < 105 ? "talk" : frame < 200 ? "bow" : frame < 315 ? "squeeze" : frame < 375 ? "idle" : "raise_flag";
  const qtMood: ToonMood =
    frame < 105 ? "sad" : frame < 200 ? "thinking" : frame < 315 ? "angry" : frame < 375 ? "smug" : "happy";
  const qtProp =
    frame < 145 ? "none" : frame < 238 ? "orange" : frame < 375 ? "orange_crushed" : "flag";
  const qtViseme: ToonViseme =
    frame < 105 ? talkVis(0) : frame >= 225 && frame < 310 ? "D" : frame >= 385 && frame < 460 ? talkVis(3) : "X";

  const kingAction = frame < 200 ? "talk" : frame < 315 ? "nod" : frame < 375 ? "panic_wave" : "idle";
  const kingMood: ToonMood = frame < 315 ? "smug" : frame < 375 ? "shocked" : "happy";
  const kingViseme: ToonViseme = frame >= 105 && frame < 195 ? talkVis(2) : frame >= 315 && frame < 375 ? "D" : "X";

  const guardAction = frame < 105 ? "idle" : frame < 315 ? "idle" : "panic_wave";
  const guardMood: ToonMood = frame < 315 ? "smug" : "sweat_panic";

  const walkInP = spring({ frame, fps, config: { damping: 14, stiffness: 80 } });
  const qtX = frame < 30 ? interpolate(walkInP, [0, 1], [110, 315]) : 315;

  // Subtitle / speech bubble text per scene
  let bubbleSpeaker = "";
  let bubbleText = "";
  let bubbleAccent = "#B91C1C";
  if (frame < 105) {
    bubbleSpeaker = "ĐỐ BẠN TRONG 3 GIÂY · SỬ VIỆT";
    bubbleText = "“Phá cường địch, báo hoàng ân!” — Vị thiếu niên nào bị chặn ngoài thuyền rồng?";
  } else if (frame < 200) {
    bubbleSpeaker = "VUA TRẦN NHÂN TÔNG (1282)";
    bubbleText = "Cháu còn nhỏ tuổi lắm… Cầm quả cam này ăn cho đỡ buồn nhé!";
    bubbleAccent = "#B45309";
  } else if (frame < 315) {
    bubbleSpeaker = "HOÀI VĂN HẦU TRẦN QUỐC TOẢN";
    bubbleText = "Hừ… 16 tuổi thì sao?! Giặc đang tràn vào mà bảo ta ngồi ngoài ư?!";
  } else if (frame < 375) {
    bubbleSpeaker = "TOÀN THƯ CHÉP RÕ";
    bubbleText = "BÓP NÁT QUẢ CAM LÚC NÀO KHÔNG HAY!!";
    bubbleAccent = "#DC2626";
  } else {
    bubbleSpeaker = "CHÍNH SỬ · ĐẠI VIỆT SỬ KÝ TOÀN THƯ";
    bubbleText = "Tự dựng đội quân hơn 1.000 gia nô — Lá cờ 6 chữ vàng đi vào lịch sử!";
  }

  const isHeroBlast = frame >= 375;
  const isSqueeze = frame >= 235 && frame < 315;

  return (
    <AbsoluteFill style={{ backgroundColor: "#E6A16E", overflow: "hidden" }}>
      {/* Virtual Camera Transform Container */}
      <div
        style={{
          position: "absolute",
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translate(${540 - camX * camZoom + shakeX}px, ${960 - camY * camZoom + shakeY}px) scale(${camZoom})`,
        }}
      >
        <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={floorY} />

        {/* Dynamic Comic Burst behind hero flag raise */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {isHeroBlast && <ComicImpactBurst x={365} y={1080} radius={430} color="#FDE047" opacity={0.62} />}

          {/* CAST (Speaker + Reacting Listeners!) */}
          <ChubbyStickRig
            config={LINH_GAC}
            x={875}
            y={floorY + 2}
            scale={1.45}
            facing={-1}
            mood={guardMood}
            action={guardAction}
            prop="spear"
            seed={3}
          />
          <ChubbyStickRig
            config={VUA_NHAN_TONG}
            x={655}
            y={floorY + 12}
            scale={1.58}
            facing={-1}
            mood={kingMood}
            action={kingAction}
            viseme={kingViseme}
            seed={2}
          />
          <ChubbyStickRig
            config={TRAN_QUOC_TOAN}
            x={qtX}
            y={floorY + 18}
            scale={1.72}
            facing={1}
            mood={qtMood}
            action={qtAction}
            viseme={qtViseme}
            prop={qtProp}
            seed={1}
          />

          {/* Comic Reaction Popups */}
          {frame >= 245 && frame < 315 && (
            <ReactionPop x={250} y={1010} text="RẮC!" color="#EA580C" scale={0.95 + Math.sin(frame * 0.9) * 0.08} />
          )}
          {frame >= 315 && frame < 375 && (
            <>
              <ReactionPop x={665} y={1045} text="?!" color="#DC2626" scale={1.15} />
              <ReactionPop x={890} y={1060} text="!" color="#F59E0B" scale={1.0} />
            </>
          )}
        </svg>
      </div>

      {/* Screen-space Speed Lines on high-drama squeeze & flag raise */}
      {(isSqueeze || isHeroBlast) && (
        <ComicSpeedLines opacity={isSqueeze ? 0.28 : 0.16} color={isSqueeze ? "#7C2D12" : "#991B1B"} />
      )}

      {/* Top Series Badge */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#1C1511",
          color: "#FEF3C7",
          padding: "12px 30px",
          borderRadius: 99,
          border: "4px solid #F59E0B",
          fontFamily: "Be Vietnam Pro, sans-serif",
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: 1.5,
          whiteSpace: "nowrap",
        }}
      >
        BÒ HỌC LỊCH SỬ · HOẠT HÌNH THỬ NGHIỆM V1
      </div>

      {/* Speech Bubble / Story Caption */}
      <SpeechBubble x={540} y={205} speaker={bubbleSpeaker} text={bubbleText} maxWidth={940} accent={bubbleAccent} />

      {/* Bottom Watermark Pill */}
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(28, 21, 17, 0.85)",
          color: "#FDE68A",
          padding: "12px 28px",
          borderRadius: 99,
          fontFamily: "Be Vietnam Pro, sans-serif",
          fontSize: 22,
          fontWeight: 800,
          whiteSpace: "nowrap",
        }}
      >
        Two-Pass Seamless Rig · 2-Bone IK · Auto-Director Camera
      </div>
    </AbsoluteFill>
  );
};
