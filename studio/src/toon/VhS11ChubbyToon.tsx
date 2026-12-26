import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { ChubbyStickConfig, ChubbyStickRig, ToonMood, ToonViseme } from "./ChubbyStickRig";
import { CartoonStageBackdrop, ComicImpactBurst, ComicSpeedLines, ReactionPop, SpeechBubble } from "./CartoonStage";
import { CartoonVietnamMiniMap, DustPuffs, QuoteQuizNightStage, SunsetMemorialStage } from "./VhS11Stages";
import { RealCartoonAtlas } from "./RealCartoonAtlas";

loadBeVietnam("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "vietnamese"] });
loadNotoSerif("normal", { weights: ["700", "900"], subsets: ["latin", "vietnamese"] });

export interface VhS11BeatTiming {
  id: string;
  startFrame: number;
  durationFrames: number;
  narration: string;
}

export interface VhS11ToonProps {
  audioSrc?: string;
  fps?: number;
  totalFrames?: number;
  beats?: VhS11BeatTiming[];
  mouthOpen?: number[];
}

const INK = "#1A1411";

// === OPTION A (Chubby Ink Clean) OFFICIAL CAST ===
const TRAN_QUOC_TOAN: ChubbyStickConfig = {
  label: "Trần Quốc Toản",
  skinColor: "#FFF2DE",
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
  label: "Vua Trần Nhân Tông",
  skinColor: "#FFF2DE",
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
  label: "Lính gác",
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

const GIA_NO: ChubbyStickConfig = {
  label: "Gia nô",
  skinColor: "#FCE3C5",
  bodyColor: "#15803D",
  accentColor: "#FDE047",
  limbColor: "#292524",
  shoeColor: "#451A03",
  hat: "non_la",
  chubbiness: 1.04,
  heightScale: 0.9,
  outfitStyle: "ao_ba_ba",
  blush: true,
};

const YUAN_SOLDIER: ChubbyStickConfig = {
  label: "Quân Nguyên",
  skinColor: "#E7DFD5",
  bodyColor: "#334155",
  accentColor: "#EF4444",
  limbColor: "#0F172A",
  shoeColor: "#0F172A",
  hat: "mu_linh",
  hatColor: "#1E293B",
  hatAccent: "#EF4444",
  chubbiness: 1.15,
  heightScale: 1.0,
  outfitStyle: "soldier_armor",
  blush: false,
};

const DEFAULT_BEATS: VhS11BeatTiming[] = [
  { id: "b01", startFrame: 0, durationFrames: 180, narration: "Phá cường địch, báo hoàng ân! Đố bạn ba giây nhé: câu này cực ngầu, cực gắt, nhưng tác giả lại bị chặn ngay ngoài cửa! Ai đây ta?" },
  { id: "b02", startFrame: 180, durationFrames: 240, narration: "Đáp án là Trần Quốc Toản — quý tộc trẻ hoàng tộc nhà Trần! Năm một nghìn hai trăm tám mươi hai, cả triều đình tụ họp bến Bình Than bàn đánh giặc Nguyên." },
  { id: "b03", startFrame: 420, durationFrames: 210, narration: "Tụi mình mười sáu tuổi còn xin tiền ăn vặt, thì anh đòi vào họp việc nước! Vua cười bảo: cháu còn bé quá, cầm tạm quả cam ăn cho đỡ buồn nhé!" },
  { id: "b04", startFrame: 630, durationFrames: 240, narration: "Nhìn vậy thôi chứ trong lòng anh nóng như lửa! Chính sử Toàn Thư chép khét lẹt: giận giặc quá, tay bóp nát luôn quả cam lúc nào chẳng hay!" },
  { id: "b05", startFrame: 870, durationFrames: 240, narration: "Thế là anh gọi hơn nghìn gia nô, tức người hầu trong phủ, may cờ sáu chữ vàng đi đánh năm mươi vạn, tức năm trăm nghìn quân Nguyên. Nghe choáng chưa?" },
  { id: "b06", startFrame: 1110, durationFrames: 270, narration: "Mà đỉnh thật nha! Ba năm sau, lá cờ đỏ vàng ấy băng qua Hàm Tử, Chương Dương, Tây Kết khiến quân giặc phải dè chừng tháo lui!" },
  { id: "b07", startFrame: 1380, durationFrames: 240, narration: "Chỉ tiếc là anh ra đi khi tuổi đời còn rất trẻ. Vua thương lắm, tự tay viết văn tế rồi truy tặng Hoài Văn vương, tước bậc cao nhất hoàng tộc." },
  { id: "b08", startFrame: 1620, durationFrames: 240, narration: "Bạn đoán đúng trong ba giây hay bị đánh lừa rồi? Bình luận khoe ngay, thả tim và đăng ký Bò Học Lịch Sử xem tập hoạt hình tiếp theo nhé!" },
];

export const VhS11ChubbyToon: React.FC<VhS11ToonProps> = ({
  audioSrc,
  beats = DEFAULT_BEATS,
  mouthOpen,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Locate active beat
  const activeIdx = Math.max(
    0,
    beats.findIndex((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames)
  );
  const idx = activeIdx === -1 ? beats.length - 1 : activeIdx;
  const beat = beats[idx];
  const localFrame = Math.max(0, frame - beat.startFrame);
  const localProgress = Math.min(1, localFrame / Math.max(1, beat.durationFrames));

  // Real audio-envelope lip-sync mapped to Rhubarb visemes (X, A, B, C, D, E)
  const rawAmp = mouthOpen && mouthOpen.length > 0 ? mouthOpen[Math.min(mouthOpen.length - 1, frame)] ?? 0 : -1;
  const audioViseme = (offset = 0): ToonViseme => {
    if (rawAmp < 0) {
      const cycle: ToonViseme[] = ["A", "C", "B", "D", "E", "C"];
      return localFrame > 6 && localFrame < beat.durationFrames - 10
        ? cycle[Math.floor((frame + offset) / 4) % cycle.length]
        : "X";
    }
    if (rawAmp < 0.08) return "X";
    if (rawAmp < 0.22) return "A";
    if (rawAmp < 0.38) return "B";
    if (rawAmp < 0.56) return "C";
    if (rawAmp < 0.78) return "E";
    return "D";
  };

  // Virtual subtitle word window (clean crisp comic caption pill at bottom)
  const words = beat.narration.split(/\s+/).filter(Boolean);
  const wordsPerChunk = 8;
  const totalChunks = Math.max(1, Math.ceil(words.length / wordsPerChunk));
  const speechFrac = Math.min(0.999, localFrame / Math.max(1, beat.durationFrames * 0.92));
  const chunkIdx = Math.floor(speechFrac * totalChunks);
  const activeChunk = words.slice(chunkIdx * wordsPerChunk, (chunkIdx + 1) * wordsPerChunk).join(" ");

  const floorY = 1445;

  // === SCENE RENDERER (8 Distinct Animated Cartoon Beats!) ===
  const renderScene = () => {
    // BEAT 1: QUOTE-QUIZ 3 GIÂY (Dark Lacquer + Mysterious Hero Raising Flag!)
    if (beat.id === "b01") {
      const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 120 } });
      return (
        <AbsoluteFill>
          <QuoteQuizNightStage width={1080} height={1920} />

          {/* Big dramatic Quote Card */}
          <div
            style={{
              position: "absolute",
              top: 230,
              left: 64,
              right: 64,
              transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
              backgroundColor: "#FFFDF7",
              border: `7px solid ${INK}`,
              borderRadius: 34,
              padding: "36px 40px",
              boxShadow: "0 14px 0 rgba(0,0,0,0.45)",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C", letterSpacing: 2, marginBottom: 14 }}>
              ĐỐ BẠN TRONG 3 GIÂY · SỬ VIỆT
            </div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 64, fontWeight: 900, color: INK, lineHeight: 1.24 }}>
              “Phá cường địch,
              <br />
              báo hoàng ân!”
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: 22,
                backgroundColor: "#B91C1C",
                color: "#FEF08A",
                padding: "10px 28px",
                borderRadius: 99,
                fontSize: 26,
                fontWeight: 900,
                border: `4px solid ${INK}`,
              }}
            >
              — ??? · AI MÀ CỰC NGẦU VẬY TA?
            </div>
          </div>

          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <ChubbyStickRig
              config={{
                ...TRAN_QUOC_TOAN,
                skinColor: "#29201B",
                bodyColor: "#1F1713",
                accentColor: "#F59E0B",
                limbColor: "#1F1713",
                shoeColor: "#140E0B",
                hatColor: "#140E0B",
                blush: false,
                flagText: "??? ??? ???",
              }}
              x={540}
              y={floorY + 18}
              scale={1.92}
              action="raise_flag"
              mood="smug"
              prop="flag"
              seed={1}
            />
            <ReactionPop x={540} y={845} text="?" color="#FDE047" scale={1.5 + Math.sin(localFrame * 0.25) * 0.14} />
          </svg>
        </AbsoluteFill>
      );
    }

    // BEAT 2: REVEAL + CARTOON VIETNAM MAP (Hoàng Sa & Trường Sa!)
    if (beat.id === "b02") {
      const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 120 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#FDE6B8" }}>
          <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={1545} />
          <div style={{ position: "absolute", top: 168, left: "50%", transform: `translateX(-50%) scale(${interpolate(pop, [0, 1], [0.85, 1])})` }}>
            <RealCartoonAtlas width={900} height={700} mode="binh_than" progress={localProgress * 1.4} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <ChubbyStickRig
              config={TRAN_QUOC_TOAN}
              x={290}
              y={1545}
              scale={1.58}
              action="point_up"
              mood="happy"
              viseme={audioViseme(0)}
              prop="flag"
              showLabel
              seed={2}
            />
            <ChubbyStickRig
              config={VUA_NHAN_TONG}
              x={790}
              y={1545}
              scale={1.54}
              facing={-1}
              action="talk"
              mood="thinking"
              viseme="X"
              showLabel
              seed={3}
            />
          </svg>
        </AbsoluteFill>
      );
    }

    // BEAT 3: BỊ CHẶN NGOÀI THUYỀN RỒNG + VUA BAN QUẢ CAM
    if (beat.id === "b03") {
      const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
      const orangeFly = interpolate(localFrame, [Math.floor(beat.durationFrames * 0.45), Math.floor(beat.durationFrames * 0.72)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              width: 1080,
              height: 1920,
              transformOrigin: "540px 1150px",
              transform: `scale(${interpolate(p, [0, 1], [1.0, 1.09])})`,
            }}
          >
            <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={floorY} />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ChubbyStickRig config={LINH_GAC} x={865} y={floorY + 2} scale={1.5} facing={-1} mood="smug" action="idle" prop="spear" seed={4} />
              <ChubbyStickRig
                config={VUA_NHAN_TONG}
                x={650}
                y={floorY + 12}
                scale={1.62}
                facing={-1}
                mood="happy"
                action={orangeFly < 0.2 ? "talk" : "nod"}
                prop={orangeFly < 0.05 ? "orange" : "none"}
                viseme={orangeFly < 0.35 ? audioViseme(1) : "X"}
                seed={5}
              />
              <ChubbyStickRig
                config={TRAN_QUOC_TOAN}
                x={290}
                y={floorY + 16}
                scale={1.72}
                facing={1}
                mood={orangeFly < 0.85 ? "sad" : "thinking"}
                action={orangeFly < 0.85 ? "talk" : "bow"}
                prop={orangeFly >= 0.99 ? "orange" : "none"}
                viseme={audioViseme(0)}
                seed={6}
              />
              {/* Flying cartoon orange arc from King to Quốc Toản */}
              {orangeFly > 0.05 && orangeFly < 0.99 && (
                <g
                  transform={`translate(${interpolate(orangeFly, [0, 1], [590, 355])}, ${
                    interpolate(orangeFly, [0, 1], [1260, 1275]) - Math.sin(orangeFly * Math.PI) * 190
                  }) rotate(${orangeFly * 360})`}
                >
                  <circle cx={0} cy={0} r={24} fill="#F97316" stroke={INK} strokeWidth={5} />
                  <path d="M 0 -24 Q 9 -34 17 -24 Q 9 -18 0 -24 Z" fill="#16A34A" stroke={INK} strokeWidth={3} />
                </g>
              )}
            </svg>
          </div>
          <SpeechBubble
            x={540}
            y={206}
            speaker="TUỔI 16 · BẾN BÌNH THAN (1282)"
            text="16 tuổi tụi mình còn xin tiền ăn vặt — vua bảo: “Cầm tạm quả cam ăn cho đỡ buồn nhé!”"
            maxWidth={920}
          />
        </AbsoluteFill>
      );
    }

    // BEAT 4: CÚ BÓP NÁT QUẢ CAM (PUNCH-IN CLOSE-UP + SHAKE + SPEED LINES!)
    if (beat.id === "b04") {
      const sqStart = Math.floor(beat.durationFrames * 0.34);
      const isSqueezing = localFrame >= sqStart;
      const zoomP = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 150 } });
      const camZoom = interpolate(zoomP, [0, 1], [1.14, 1.44]);
      const shake = isSqueezing ? Math.sin(localFrame * 2.8) * 11 : 0;
      const shakeY = isSqueezing ? Math.cos(localFrame * 3.3) * 8 : 0;

      return (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              width: 1080,
              height: 1920,
              transformOrigin: "0 0",
              transform: `translate(${540 - 405 * camZoom + shake}px, ${960 - 1175 * camZoom + shakeY}px) scale(${camZoom})`,
            }}
          >
            <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={floorY} />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <ChubbyStickRig
                config={VUA_NHAN_TONG}
                x={695}
                y={floorY + 12}
                scale={1.58}
                facing={-1}
                mood={isSqueezing ? "shocked" : "smug"}
                action={isSqueezing ? "panic_wave" : "idle"}
                seed={7}
              />
              <ChubbyStickRig
                config={TRAN_QUOC_TOAN}
                x={365}
                y={floorY + 18}
                scale={1.76}
                facing={1}
                mood="angry"
                action="squeeze"
                viseme="D"
                prop={isSqueezing ? "orange_crushed" : "orange"}
                seed={8}
              />
              {isSqueezing && (
                <>
                  <ReactionPop x={285} y={1025} text="RẮC!" color="#EA580C" scale={1.08 + Math.sin(localFrame * 0.9) * 0.08} />
                  <ReactionPop x={695} y={1055} text="?!" color="#DC2626" scale={1.08} />
                </>
              )}
            </svg>
          </div>
          {isSqueezing && <ComicSpeedLines opacity={0.28} color="#7C2D12" />}

          {/* Crisp Chronicle Verification Badge */}
          <div
            style={{
              position: "absolute",
              top: 196,
              left: "50%",
              transform: "translateX(-50%)",
              width: 900,
              backgroundColor: "#FFFDF7",
              border: `6px solid ${INK}`,
              borderRadius: 28,
              padding: "20px 30px",
              boxShadow: "0 12px 0 rgba(26,20,17,0.28)",
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 900, color: "#991B1B", letterSpacing: 1.5 }}>
              ĐẠI VIỆT SỬ KÝ TOÀN THƯ · BẢN KỶ QUYỂN V (1282)
            </div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 34, fontWeight: 900, color: INK, marginTop: 6 }}>
              “Tay <span style={{ backgroundColor: "#FDE047", padding: "0 8px", borderRadius: 6 }}>bóp nát quả cam</span> lúc nào không biết.”
            </div>
          </div>
        </AbsoluteFill>
      );
    }

    // BEAT 5: 1.000+ GIA NÔ VS 500.000 QUÂN NGUYÊN (OverSimplified Army Crowd Gag!)
    if (beat.id === "b05") {
      const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 120 } });
      return (
        <AbsoluteFill style={{ backgroundColor: "#FDE6B8" }}>
          <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={floorY} />

          {/* Clean Cartoon Scale Comparison Header Card */}
          <div
            style={{
              position: "absolute",
              top: 205,
              left: 60,
              right: 60,
              backgroundColor: "#FFFDF7",
              border: `6px solid ${INK}`,
              borderRadius: 30,
              padding: "24px 32px",
              boxShadow: "0 12px 0 rgba(26,20,17,0.25)",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 900, color: "#991B1B", textAlign: "center", letterSpacing: 1.5 }}>
              ĐỘI QUÂN TỰ DỰNG VS ĐẠI QUÂN NGUYÊN MÔNG
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, gap: 20 }}>
              <div style={{ flex: 1, backgroundColor: "#FEF3C7", border: `4px solid ${INK}`, borderRadius: 20, padding: "14px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 42, fontWeight: 900, color: "#B91C1C" }}>1.000+</div>
                <div style={{ fontSize: 19, fontWeight: 800, color: INK }}>Gia nô phủ Hoài Văn</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 900, color: INK }}>VS</div>
              <div style={{ flex: 1, backgroundColor: "#FEE2E2", border: `4px solid ${INK}`, borderRadius: 20, padding: "14px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 42, fontWeight: 900, color: "#7F1D1D" }}>500.000</div>
                <div style={{ fontSize: 19, fontWeight: 800, color: INK }}>50 vạn quân Nguyên</div>
              </div>
            </div>
          </div>

          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {/* Giant scary Yuan helmet stack right */}
            {[
              [848, 1295, 1.0],
              [958, 1300, 0.96],
              [792, 1380, 1.04],
              [898, 1385, 1.08],
              [995, 1385, 1.0],
              [755, 1455, 1.12],
              [865, 1460, 1.16],
              [975, 1462, 1.12],
            ].map(([ox, oy, sc], i) => (
              <ChubbyStickRig
                key={i}
                config={YUAN_SOLDIER}
                x={ox}
                y={oy}
                scale={sc * interpolate(pop, [0, 1], [0.7, 1])}
                facing={-1}
                mood="angry"
                action="idle"
                prop={i % 3 === 0 ? "spear" : "none"}
                seed={10 + i}
                hideShadow
              />
            ))}

            {/* Plucky Quốc Toản + 2 Gia Nô soldiers left! */}
            <ChubbyStickRig config={GIA_NO} x={102} y={floorY + 2} scale={1.08} mood="happy" action="jump" seed={21} />
            <ChubbyStickRig config={GIA_NO} x={222} y={floorY + 8} scale={1.12} mood="angry" action="point_up" prop="spear" seed={22} />
            <ChubbyStickRig config={TRAN_QUOC_TOAN} x={365} y={floorY + 22} scale={1.5} mood="angry" action="raise_flag" prop="flag" viseme={audioViseme(0)} seed={23} />
          </svg>
        </AbsoluteFill>
      );
    }

    // BEAT 6: HÀM TỬ · CHƯƠNG DƯƠNG · TÂY KẾT (Heroic Charge + River Map!)
    if (beat.id === "b06") {
      const chargeX = interpolate(localProgress, [0, 1], [150, 820]);
      return (
        <AbsoluteFill style={{ backgroundColor: "#BAE6FD", overflow: "hidden" }}>
          <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={1540} />
          <div style={{ position: "absolute", top: 178, left: "50%", transform: "translateX(-50%)" }}>
            <RealCartoonAtlas width={900} height={680} mode="campaign_1285" progress={localProgress * 1.4} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <ComicImpactBurst x={chargeX} y={1330} radius={260} color="#FDE047" opacity={0.45} />
            <DustPuffs x={chargeX - 40} y={1525} count={4} />
            <ChubbyStickRig
              config={GIA_NO}
              x={chargeX - 185}
              y={1525}
              scale={1.25}
              mood="angry"
              action="run"
              prop="spear"
              seed={31}
            />
            <ChubbyStickRig
              config={TRAN_QUOC_TOAN}
              x={chargeX}
              y={1540}
              scale={1.58}
              mood="happy"
              action="run"
              prop="flag"
              viseme={audioViseme(0)}
              seed={32}
            />
          </svg>
          <ComicSpeedLines opacity={0.18} color="#991B1B" />
        </AbsoluteFill>
      );
    }

    // BEAT 7: SOLEMN SUNSET MEMORIAL — VUA TỰ VIẾT VĂN TẾ (30% Sacred Gravitas!)
    if (beat.id === "b07") {
      const p = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 80 } });
      return (
        <AbsoluteFill>
          <SunsetMemorialStage width={1080} height={1920} floorY={floorY} />
          <div
            style={{
              position: "absolute",
              top: 235,
              left: 72,
              right: 72,
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
              backgroundColor: "rgba(28, 17, 13, 0.88)",
              border: "5px solid #FBBF24",
              borderRadius: 32,
              padding: "36px 40px",
              textAlign: "center",
              color: "#FEF3C7",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 900, color: "#FBBF24", letterSpacing: 2.5 }}>
              NĂM ẤT DẬU (1285) · CHÍNH SỬ TOÀN THƯ
            </div>
            <div style={{ fontFamily: "Noto Serif, serif", fontSize: 52, fontWeight: 900, marginTop: 14, lineHeight: 1.28 }}>
              Truy tặng tước
              <br />
              <span style={{ color: "#FDE047" }}>HOÀI VĂN VƯƠNG</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "#E7D8B9", marginTop: 16, lineHeight: 1.4 }}>
              “Vua rất thương tiếc, tự làm văn tế, gia phong tước vương.”
            </div>
          </div>

          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <ChubbyStickRig
              config={VUA_NHAN_TONG}
              x={540}
              y={floorY + 14}
              scale={1.85}
              mood="sad"
              action="bow"
              prop="book"
              viseme="X"
              seed={40}
            />
          </svg>
        </AbsoluteFill>
      );
    }

    // BEAT 8: OUTRO CTA (Warm Morning Dock + All 3 Characters Waving!)
    return (
      <AbsoluteFill>
        <CartoonStageBackdrop preset="binh_than_dock" width={1080} height={1920} floorY={floorY} />
        <SpeechBubble
          x={540}
          y={210}
          speaker="BÒ HỌC LỊCH SỬ · THẢO LUẬN"
          text="Bạn đoán đúng trong 3 giây hay bị đánh lừa rồi? Khoe tốc độ đoán ngay bên dưới nha!"
          maxWidth={920}
        />
        <div
          style={{
            position: "absolute",
            top: 495,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 20,
          }}
        >
          {[
            { icon: "♥", txt: "THẢ TIM", bg: "#DC2626" },
            { icon: "★", txt: "ĐĂNG KÝ", bg: "#B45309" },
            { icon: "💬", txt: "BÌNH LUẬN", bg: "#1D4ED8" },
          ].map((b) => (
            <div
              key={b.txt}
              style={{
                backgroundColor: b.bg,
                color: "#FFFFFF",
                border: `5px solid ${INK}`,
                borderRadius: 99,
                padding: "14px 28px",
                fontSize: 25,
                fontWeight: 900,
                boxShadow: "0 8px 0 rgba(26,20,17,0.28)",
                whiteSpace: "nowrap",
              }}
            >
              {b.icon} {b.txt}
            </div>
          ))}
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <ChubbyStickRig config={GIA_NO} x={225} y={floorY + 2} scale={1.4} mood="happy" action="jump" seed={51} />
          <ChubbyStickRig
            config={TRAN_QUOC_TOAN}
            x={540}
            y={floorY + 18}
            scale={1.72}
            mood="happy"
            action="raise_flag"
            prop="flag"
            viseme={audioViseme(0)}
            seed={52}
          />
          <ChubbyStickRig config={VUA_NHAN_TONG} x={855} y={floorY + 10} scale={1.52} facing={-1} mood="happy" action="nod" seed={53} />
        </svg>
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill style={{ fontFamily: "Be Vietnam Pro, sans-serif", overflow: "hidden" }}>
      {audioSrc && <Audio src={staticFile(audioSrc)} />}

      {renderScene()}

      {/* Consistent Top Brand Pill */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: INK,
          color: "#FEF3C7",
          padding: "11px 30px",
          borderRadius: 99,
          border: "4px solid #F59E0B",
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: 1.5,
          whiteSpace: "nowrap",
          boxShadow: "0 8px 0 rgba(26,20,17,0.22)",
        }}
      >
        BÒ HỌC LỊCH SỬ · @BoHocLichSu
      </div>

      {/* Consistent Crisp Kinetic Caption Bar at Bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 112,
          left: 56,
          right: 56,
          backgroundColor: "rgba(26, 20, 17, 0.92)",
          border: "4.5px solid #F59E0B",
          borderRadius: 26,
          padding: "20px 30px",
          textAlign: "center",
          boxShadow: "0 12px 0 rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ fontSize: 35, fontWeight: 900, color: "#FFFDF7", lineHeight: 1.32 }}>{activeChunk}</div>
      </div>

      {/* Tiny source note */}
      <div
        style={{
          position: "absolute",
          bottom: 52,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: 19,
          fontWeight: 800,
          color: beat.id === "b01" || beat.id === "b07" ? "#FDE68A" : INK,
          opacity: 0.72,
          whiteSpace: "nowrap",
        }}
      >
        Nguồn chính sử: Đại Việt Sử Ký Toàn Thư (1282 · 1285)
      </div>
    </AbsoluteFill>
  );
};
