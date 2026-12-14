import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles } from "../components/PaperElements";
import { V5_FONTS } from "./fontsV5";

const INK = "#1E1D1B";

/* ========================================================================== */
/* FRAME 0: Sa Bàn 90' — RAZOR-SHARP Tactical Cutout (Zero Blurry BG!)        */
/* ========================================================================== */

const Frame0SaBanSharp: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#04261E",
      fontFamily: V5_FONTS.sans,
      color: "#F8FAFC",
      overflow: "hidden",
    }}
  >
    {/* Crisp Geometric Tactical Pitch Blueprint Backdrop (ZERO blur!) */}
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <radialGradient id="sb-spot" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#0C5B46" />
          <stop offset="60%" stopColor="#053025" />
          <stop offset="100%" stopColor="#021913" />
        </radialGradient>
        <pattern id="sb-grid" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(163,230,53,0.09)" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="1080" height="1920" fill="url(#sb-spot)" />
      <rect width="1080" height="1920" fill="url(#sb-grid)" />

      {/* Crisp Chalk Tactical Pitch Lines Behind Player */}
      <g stroke="rgba(240, 253, 244, 0.24)" strokeWidth="3.5" fill="none">
        <rect x="64" y="340" width="952" height="1220" rx="8" />
        <line x1="64" y1="950" x2="1016" y2="950" />
        <circle cx="540" cy="950" r="155" />
        <circle cx="540" cy="950" r="9" fill="rgba(240, 253, 244, 0.35)" />
        <rect x="275" y="340" width="530" height="230" />
        <rect x="275" y="1330" width="530" height="230" />
      </g>

      {/* Highlighted Half-Space Tactical Zone */}
      <rect x="195" y="540" width="215" height="620" rx="14" fill="rgba(163, 230, 53, 0.10)" stroke="#A3E635" strokeWidth="3" strokeDasharray="12 10" />
      <rect x="670" y="540" width="215" height="620" rx="14" fill="rgba(163, 230, 53, 0.10)" stroke="#A3E635" strokeWidth="3" strokeDasharray="12 10" />

      {/* Sharp Tactical Passing Vectors */}
      <g stroke="#A3E635" strokeWidth="5" strokeLinecap="round" fill="none" opacity={0.85}>
        <path d="M 290 1240 Q 400 1050 540 940" strokeDasharray="14 10" />
        <path d="M 790 1240 Q 680 1050 540 940" strokeDasharray="14 10" />
      </g>
      <circle cx="290" cy="1240" r="18" fill="#04261E" stroke="#A3E635" strokeWidth="5" />
      <circle cx="790" cy="1240" r="18" fill="#04261E" stroke="#A3E635" strokeWidth="5" />
    </svg>

    {/* Top Minimal Broadcast Strip */}
    <div
      style={{
        position: "absolute",
        top: 42,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: V5_FONTS.mono,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#A3E635" }} />
        <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 1.8 }}>SA BÀN 90&apos; · CHIẾN THUẬT</span>
      </div>
      <span style={{ fontSize: 20, fontWeight: 800, color: "#A3E635" }}>CONCEPT NÉT CĂNG (0% BLUR)</span>
    </div>

    {/* Punchy Top Title */}
    <div style={{ position: "absolute", top: 108, left: 44, right: 44 }}>
      <div style={{ display: "inline-flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        <span style={{ padding: "6px 16px", backgroundColor: "#A3E635", color: "#022C22", fontFamily: V5_FONTS.mono, fontSize: 21, fontWeight: 900, borderRadius: 6 }}>
          BOX MIDFIELD 3–2–5
        </span>
        <span style={{ fontFamily: V5_FONTS.mono, fontSize: 21, fontWeight: 900, color: "#BEF264" }}>
          94 BÀN · CÚ ĂN BA
        </span>
      </div>
      <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 58, fontWeight: 800, lineHeight: 1.08 }}>
        Rodri &amp; Man City Bóp Nghẹt Trung Lộ
      </div>
    </div>

    {/* 2.5D Giant Crisp Stat Sitting Cleanly Behind Sharp Cutout */}
    <div
      style={{
        position: "absolute",
        top: 435,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: V5_FONTS.serifEditorial,
        fontSize: 162,
        fontWeight: 900,
        fontStyle: "italic",
        color: "#FACC15",
        letterSpacing: -2,
        textShadow: "0 14px 40px rgba(0,0,0,0.85)",
      }}
    >
      78.6 xG
    </div>

    {/* RAZOR-SHARP HD Cutout Subject (No Blurred Background Photo!) */}
    <Img
      src={staticFile("art/vs-s01/rodri_cutout.png")}
      style={{
        position: "absolute",
        left: "50%",
        bottom: 315,
        height: 1020,
        width: 820,
        objectFit: "contain",
        transform: "translateX(-50%)",
        filter: "contrast(1.06) saturate(1.05) drop-shadow(0 0 2px rgba(163,230,53,0.65)) drop-shadow(0 28px 46px rgba(0,0,0,0.85))",
      }}
    />

    {/* Floating Sharp Tactical Stat Badges */}
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 325,
        display: "flex",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      {[
        { label: "KIỂM SOÁT BÓNG", val: "64.7%" },
        { label: "QUÂN SỐ TRUNG LỘ", val: "4 vs 3" },
        { label: "BÀN THẮNG", val: "94" },
      ].map((s, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            backgroundColor: "rgba(2, 24, 18, 0.92)",
            border: "2.5px solid #A3E635",
            borderRadius: 14,
            padding: "14px 16px",
            textAlign: "center",
            boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 16, fontWeight: 800, color: "#A7F3D0" }}>{s.label}</div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 38, fontWeight: 900, color: "#A3E635", marginTop: 2 }}>{s.val}</div>
        </div>
      ))}
    </div>

    {/* Big Safe-Zone Subtitle */}
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 36,
        bottom: 168,
        padding: "18px 26px",
        borderRadius: 18,
        backgroundColor: "rgba(4, 10, 12, 0.88)",
        border: "2px solid rgba(163, 230, 53, 0.35)",
        textAlign: "center",
        fontSize: 48,
        fontWeight: 900,
      }}
    >
      và giành trọn <span style={{ color: "#A3E635" }}>cú ăn ba</span>
    </div>
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 1: Bò Học Lịch Sử — Lyric / Poetry Opening Hook (Bạch Đằng 938!)     */
/* ========================================================================== */

const Frame1LichSuPoetryHook: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#140D08",
      fontFamily: V5_FONTS.sans,
      color: "#FAF2E1",
      overflow: "hidden",
    }}
  >
    {/* Hand-Inked Moonlit Bạch Đằng River & Iron-Tipped Stakes Scene */}
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E0906" />
          <stop offset="40%" stopColor="#2B180D" />
          <stop offset="68%" stopColor="#5B2C16" />
          <stop offset="100%" stopColor="#120A06" />
        </linearGradient>
        <radialGradient id="bd-moon" cx="50%" cy="32%" r="28%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.62" />
          <stop offset="50%" stopColor="#D97706" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#140D08" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bd-sky)" />
      <rect width="1080" height="1920" fill="url(#bd-moon)" />

      {/* Warm Full Moon Behind Mist */}
      <circle cx="540" cy="620" r="145" fill="#FEF3C7" opacity={0.18} />
      <circle cx="540" cy="620" r="112" fill="#FDE68A" opacity={0.28} />

      {/* Distant Limestone Karst Peaks Along Bạch Đằng */}
      <path d="M 0 1040 L 140 860 L 290 980 L 440 820 L 620 960 L 820 800 L 1080 980 L 1080 1120 L 0 1120 Z" fill="#1F130B" />

      {/* Dramatic Crimson-Gold River Surface */}
      <rect x="0" y="1080" width="1080" height="840" fill="#171E24" />
      <path d="M 0 1120 Q 270 1095 540 1120 T 1080 1120 L 1080 1200 L 0 1200 Z" fill="#273642" opacity={0.65} />

      {/* Enemy Nam Hán Warship Silhouette Tilted & Impaled */}
      <g transform="translate(565, 965) rotate(-14)">
        <path d="M -230 85 L 250 85 L 190 165 L -185 165 Z" fill="#1A0E0A" stroke="#EF4444" strokeWidth="4" />
        <line x1="-20" y1="85" x2="-20" y2="-165" stroke="#1A0E0A" strokeWidth="14" />
        <path d="M -16 -150 Q 130 -85 100 50 L -16 55 Z" fill="#991B1B" stroke="#FCA5A5" strokeWidth="3" opacity={0.92} />
        <path d="M -24 -120 Q -140 -65 -115 45 L -24 50 Z" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="2.5" opacity={0.85} />
      </g>

      {/* Rows of Sharp Iron-Tipped Bạch Đằng Wooden Stakes Rising From Low Tide! */}
      {[120, 235, 350, 470, 595, 725, 845, 960].map((sx, i) => {
        const topY = 1045 + (i % 3) * 32;
        const rot = (i % 2 === 0 ? -1 : 1) * (4 + (i % 3) * 2);
        return (
          <g key={i} transform={`translate(${sx}, ${topY}) rotate(${rot})`}>
            {/* Wooden body */}
            <polygon points="-16,320 -11,42 0,0 11,42 16,320" fill="#3B2313" stroke="#D97706" strokeWidth="3" />
            {/* Gleaming iron tip */}
            <polygon points="-11,42 0,0 11,42" fill="#E2E8F0" stroke="#FCD34D" strokeWidth="2.5" />
            {/* Water splash ring around stake */}
            <ellipse cx="0" cy="145" rx="46" ry="11" fill="none" stroke="#BAE6FD" strokeWidth="3" opacity={0.65} />
          </g>
        );
      })}

      {/* Dark Scrim Top & Bottom for Effortless Reading */}
      <rect x="0" y="0" width="1080" height="820" fill="rgba(12, 7, 4, 0.48)" />
      <rect x="0" y="1380" width="1080" height="540" fill="rgba(10, 6, 3, 0.85)" />
    </svg>

    {/* Antique Gold Border */}
    <div style={{ position: "absolute", inset: 22, border: "1.5px solid rgba(216,166,66,0.35)", pointerEvents: "none" }} />

    {/* Opening Lyric / Poetry Hook Card (0:00 - 0:04 Retention Trigger!) */}
    <div style={{ position: "absolute", top: 88, left: 48, right: 48, textAlign: "center" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(216, 166, 66, 0.16)",
          border: "2px solid #D8A642",
          fontFamily: V5_FONTS.mono,
          fontSize: 21,
          fontWeight: 900,
          color: "#FCD34D",
          letterSpacing: 1.6,
        }}
      >
        ◆ BÒ HỌC LỊCH SỬ · MỞ ĐẦU BẰNG CÂU HÁT ◆
      </div>

      {/* Big Emotional Lyric Quote */}
      <div
        style={{
          marginTop: 34,
          padding: "34px 36px",
          borderRadius: 20,
          backgroundColor: "rgba(18, 11, 7, 0.84)",
          border: "2.5px solid rgba(229, 152, 36, 0.65)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.72)",
        }}
      >
        <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 64, fontWeight: 800, fontStyle: "italic", lineHeight: 1.18, color: "#FAF2E1" }}>
          “<span style={{ color: "#FCD34D" }}>Cọc chông cắm sâu</span> Bạch Đằng giang,
          <br />
          nhiều phen <span style={{ color: "#F87171" }}>xóa tan quân thù</span>...”
        </div>
        <div style={{ marginTop: 22, fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 800, color: "#D6C5A3", letterSpacing: 1.4 }}>
          — TRÍCH CÂU HÁT GỢI NHỚ TRẬN BẠCH ĐẰNG 938 —
        </div>
      </div>

      {/* Key Curiosity Pivot */}
      <div
        style={{
          marginTop: 28,
          display: "inline-block",
          padding: "14px 28px",
          borderRadius: 14,
          backgroundColor: "#991B1B",
          border: "2.5px solid #FDE68A",
          fontSize: 32,
          fontWeight: 900,
          color: "#FEF3C7",
          boxShadow: "0 12px 26px rgba(0,0,0,0.65)",
        }}
      >
        Bí mật tính giờ thủy triều của Ngô Quyền là gì?
      </div>
    </div>

    {/* Mute-Readable Visual Cue + Bò Sử Gia Medallion */}
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 242,
        bottom: 326,
        padding: "16px 22px",
        borderRadius: 14,
        backgroundColor: "rgba(15, 10, 6, 0.92)",
        border: "2px solid rgba(229, 152, 36, 0.6)",
        borderLeft: "8px solid #E59824",
        fontSize: 28,
        fontWeight: 900,
        lineHeight: 1.25,
      }}
    >
      Triều lên giấu kín bãi cọc → Triều rút nhấn chìm cả hạm đội Nam Hán!
    </div>

    <div style={{ position: "absolute", right: 28, bottom: 322, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: 186,
          height: 186,
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 42%, #FFF9EC 0%, #EFE2C6 100%)",
          border: "5px solid #D8A642",
          boxShadow: "0 0 0 3px #15100B, 0 14px 28px rgba(0,0,0,0.8)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ transform: "translateY(26px)" }}>
          <BullHost mood="confident" pose="present" prop="none" outfit="explorer" mouthOpen={0.4} scale={0.62} />
        </div>
      </div>
      <div style={{ marginTop: -18, padding: "4px 16px", borderRadius: 999, backgroundColor: "#15100B", border: "2.5px solid #D8A642", fontFamily: V5_FONTS.mono, fontSize: 16, fontWeight: 900, color: "#FCD34D" }}>
        BÒ SỬ GIA
      </div>
    </div>

    {/* Big Safe-Zone Subtitle */}
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 36,
        bottom: 168,
        padding: "18px 26px",
        borderRadius: 18,
        backgroundColor: "rgba(8, 10, 14, 0.85)",
        border: "1.5px solid rgba(255,255,255,0.14)",
        textAlign: "center",
        fontSize: 48,
        fontWeight: 900,
      }}
    >
      nghe câu hát này <span style={{ color: "#FCD34D" }}>ai cũng nổi da gà</span>
    </div>
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 2: Bò Học Văn — Series 1: Con Người & Ẩn Ý Văn Học (Nam Cao)         */
/* ========================================================================== */

const Frame2BoHocVanAuthor: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#FAF3E4",
      backgroundImage: "radial-gradient(#DFD1B8 2px, transparent 2px)",
      backgroundSize: "34px 34px",
      fontFamily: V5_FONTS.sans,
      color: INK,
      padding: "42px 34px 168px 34px",
      display: "flex",
      flexDirection: "column",
      gap: 18,
    }}
  >
    {/* Top Brand Bar */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 12, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#B45309", border: `2px solid ${INK}` }} />
        <span style={{ fontSize: 22, fontWeight: 900 }}>BÒ HỌC VĂN</span>
      </div>
      <div style={{ padding: "8px 18px", borderRadius: 12, backgroundColor: "#FEF3C7", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}`, fontFamily: V5_FONTS.mono, fontSize: 19, fontWeight: 900, color: "#92400E" }}>
        CON NGƯỜI VĂN HỌC · 60%
      </div>
    </div>

    {/* Big Crisp Hook Headline */}
    <div>
      <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 10, backgroundColor: "#B45309", color: "#FFFDF8", border: `3px solid ${INK}`, fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 900, marginBottom: 10 }}>
        NAM CAO · CHÍ PHÈO (1941)
      </div>
      <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.12, letterSpacing: -0.6 }}>
        Chí Phèo Không Say Rượu — Mà Đang Đòi Quyền Làm Người
      </div>
    </div>

    {/* Central Warm Paper-Zine Book Page Illustration */}
    <div
      style={{
        flex: 1,
        backgroundColor: "#FFFDF7",
        border: `4px solid ${INK}`,
        borderRadius: 24,
        boxShadow: `8px 8px 0 ${INK}`,
        padding: "24px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Illustrated Open Manuscript Page + Fountain Pen + Steaming Onion Porridge Bowl */}
      <svg viewBox="0 0 920 690" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Open Vintage Notebook Spread */}
        <rect x="28" y="24" width="864" height="390" rx="16" fill="#FBF5E6" stroke={INK} strokeWidth="5" />
        <line x1="460" y1="24" x2="460" y2="414" stroke={INK} strokeWidth="4" strokeDasharray="10 8" opacity={0.4} />
        {/* Faint ruled book lines */}
        {[95, 145, 195, 245, 295, 345].map((ly) => (
          <line key={ly} x1="64" y1={ly} x2="856" y2={ly} stroke="#E4D7BE" strokeWidth="2.5" />
        ))}

        {/* Highlighted Iconic Quote Inside Manuscript */}
        <rect x="82" y="88" width="756" height="122" rx="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="4" />
        <text x="460" y="168" textAnchor="middle" fill="#991B1B" fontSize="60" fontWeight="900" fontFamily={V5_FONTS.serifEditorial} fontStyle="italic">
          “Ai cho tao lương thiện?”
        </text>
        <text x="460" y="275" textAnchor="middle" fill={INK} fontSize="29" fontWeight="800" fontFamily={V5_FONTS.sans}>
          Nam Cao viết trong căn buồng nghèo năm 1941
        </text>
        <text x="460" y="325" textAnchor="middle" fill="#78716C" fontSize="26" fontWeight="700" fontFamily={V5_FONTS.sans}>
          Khi bản thân ông cũng đang vật lộn vì miếng cơm manh áo
        </text>

        {/* Hand-Inked Fountain Pen */}
        <g transform="translate(822, 378) rotate(-32)">
          <rect x="-10" y="-75" width="20" height="108" rx="6" fill="#1E293B" stroke={INK} strokeWidth="4" />
          <polygon points="-10,33 10,33 0,64" fill="#F59E0B" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="44" r="3.5" fill={INK} />
        </g>

        {/* Bottom Left: Steaming Bowl of Onion Porridge (Symbol of Humanity!) */}
        <g transform="translate(182, 562)">
          {/* Warm glow behind bowl */}
          <circle cx="0" cy="-16" r="96" fill="#FEF3C7" opacity={0.85} />
          {/* Steam wisps */}
          <path d="M -30 -74 Q -42 -106 -20 -132 M 6 -82 Q -6 -114 16 -140 M 40 -70 Q 28 -100 48 -124" fill="none" stroke="#D97706" strokeWidth="5.5" strokeLinecap="round" />
          {/* Porridge top */}
          <ellipse cx="0" cy="-22" rx="104" ry="28" fill="#FFFDF8" stroke={INK} strokeWidth="5" />
          {/* Green onion bits */}
          <g fill="#059669" stroke={INK} strokeWidth="2">
            <rect x="-42" y="-30" width="18" height="9" rx="3" transform="rotate(-12 -42 -30)" />
            <rect x="8" y="-26" width="20" height="9" rx="3" transform="rotate(15 8 -26)" />
            <rect x="-12" y="-16" width="16" height="8" rx="3" />
            <rect x="36" y="-20" width="16" height="8" rx="3" transform="rotate(-18 36 -20)" />
          </g>
          {/* Ceramic bowl body */}
          <path d="M -104 -22 C -98 58 -48 88 0 88 C 48 88 98 58 104 -22 Z" fill="#3B82F6" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M -72 22 Q 0 42 72 22" fill="none" stroke="#DBEAFE" strokeWidth="5" strokeLinecap="round" />
          <rect x="-50" y="84" width="100" height="16" rx="6" fill="#1D4ED8" stroke={INK} strokeWidth="4.5" />
        </g>

        {/* Bottom Right: 2 Crisp Visual Meaning Cards (Cleanly Fitted!) */}
        <g transform="translate(345, 456)">
          <rect x="0" y="0" width="545" height="96" rx="16" fill="#D1FAE5" stroke={INK} strokeWidth="4.5" />
          <text x="22" y="42" fill="#065F46" fontSize="25" fontWeight="900" fontFamily={V5_FONTS.sans}>BÁT CHÁO HÀNH = TÌNH NGƯỜI</text>
          <text x="22" y="76" fill={INK} fontSize="21" fontWeight="700" fontFamily={V5_FONTS.sans}>Lần đầu Chí được đối xử như con người</text>

          <rect x="0" y="114" width="545" height="96" rx="16" fill="#FFE4E6" stroke={INK} strokeWidth="4.5" />
          <text x="22" y="156" fill="#9F1239" fontSize="25" fontWeight="900" fontFamily={V5_FONTS.sans}>BI KỊCH THẬT SỰ</text>
          <text x="22" y="190" fill={INK} fontSize="21" fontWeight="700" fontFamily={V5_FONTS.sans}>Muốn lương thiện mà xã hội khước từ</text>
        </g>
      </svg>

      {/* Bottom Stage Strip with Scholarly BullHost */}
      <div style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderRadius: 16, backgroundColor: "#FEF3C7", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 28, fontWeight: 900 }}>Hồi đi học tưởng Chí Phèo chỉ biết chửi...</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#B45309", marginTop: 4 }}>Lớn lên đọc lại mới thấy đau thắt lòng!</div>
        </div>
        <div style={{ width: 150, height: 126, position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", right: -10, bottom: -18 }}>
            <BullHost mood="curious" pose="hold_prop" prop="coffee" outfit="mind" mouthOpen={0.3} scale={0.68} />
          </div>
        </div>
      </div>
    </div>

    {/* Big Safe-Zone Subtitle */}
    <div style={{ padding: "16px 24px", borderRadius: 18, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, textAlign: "center", fontSize: 48, fontWeight: 900 }}>
      Ai cho tao <span style={{ color: "#DC2626" }}>lương thiện?</span>
    </div>
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 3: Bò Học Văn — Series 2: Review Sách Tinh Gọn (Nhà Giả Kim)         */
/* ========================================================================== */

const Frame3BoHocVanBookReview: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#FAF3E4",
      backgroundImage: "radial-gradient(#DFD1B8 2px, transparent 2px)",
      backgroundSize: "34px 34px",
      fontFamily: V5_FONTS.sans,
      color: INK,
      padding: "42px 34px 168px 34px",
      display: "flex",
      flexDirection: "column",
      gap: 18,
    }}
  >
    {/* Top Brand Bar */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 12, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#059669", border: `2px solid ${INK}` }} />
        <span style={{ fontSize: 22, fontWeight: 900 }}>BÒ HỌC VĂN</span>
      </div>
      <div style={{ padding: "8px 18px", borderRadius: 12, backgroundColor: "#D1FAE5", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}`, fontFamily: V5_FONTS.mono, fontSize: 19, fontWeight: 900, color: "#065F46" }}>
        1 PHÚT 1 CUỐN SÁCH · 40%
      </div>
    </div>

    {/* Headline */}
    <div>
      <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 10, backgroundColor: "#059669", color: "#FFFFFF", border: `3px solid ${INK}`, fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 900, marginBottom: 10 }}>
        NHÀ GIẢ KIM · PAULO COELHO
      </div>
      <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.12, letterSpacing: -0.6 }}>
        1 Bài Học Đắt Giá Nhất Trong Cuốn Sách Bán 150 Triệu Bản
      </div>
    </div>

    {/* Central Book Review Comic Card */}
    <div
      style={{
        flex: 1,
        backgroundColor: "#FFFDF8",
        border: `4px solid ${INK}`,
        borderRadius: 24,
        boxShadow: `8px 8px 0 ${INK}`,
        padding: "24px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <svg viewBox="0 0 920 690" style={{ width: "100%", flex: 1, overflow: "visible" }}>
        {/* Left: Chunky Hand-Inked 3D Hardcover Book */}
        <g transform="translate(188, 255) rotate(-5)">
          {/* Shadow */}
          <rect x="-126" y="-178" width="272" height="372" rx="16" fill={INK} transform="translate(14, 16)" />
          {/* Pages edge */}
          <path d="M 134 -170 L 156 -154 L 156 198 L -116 198 L -132 182 Z" fill="#FEF3C7" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {/* Front Hardcover */}
          <rect x="-132" y="-182" width="268" height="366" rx="14" fill="#F59E0B" stroke={INK} strokeWidth="5.5" />
          {/* Spine accent */}
          <rect x="-132" y="-182" width="34" height="366" rx="8" fill="#D97706" stroke={INK} strokeWidth="5" />
          {/* Sun / Desert Emblem */}
          <circle cx="18" cy="-18" r="52" fill="#FEF3C7" stroke={INK} strokeWidth="4.5" />
          <polygon points="-50,82 18,-14 86,82" fill="#B45309" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <text x="18" y="-116" textAnchor="middle" fill={INK} fontSize="28" fontWeight="900" fontFamily={V5_FONTS.serifEditorial}>NHÀ GIẢ KIM</text>
          <text x="18" y="138" textAnchor="middle" fill="#FFFDF8" fontSize="20" fontWeight="900" fontFamily={V5_FONTS.mono}>PAULO COELHO</text>
          {/* Red ribbon bookmark */}
          <polygon points="75,184 105,184 105,244 90,226 75,244" fill="#E11D48" stroke={INK} strokeWidth="4" />
        </g>

        {/* Right: Single High-Impact Visual Takeaway (Clean Padding!) */}
        <g transform="translate(382, 56)">
          <rect x="0" y="0" width="510" height="225" rx="20" fill="#FEF3C7" stroke={INK} strokeWidth="5" />
          <text x="255" y="48" textAnchor="middle" fill="#B45309" fontSize="22" fontWeight="900" fontFamily={V5_FONTS.mono}>CÂU ĐẮT GIÁ NHẤT</text>
          <text x="255" y="106" textAnchor="middle" fill={INK} fontSize="31" fontWeight="900" fontFamily={V5_FONTS.serifEditorial} fontStyle="italic">
            “Nỗi sợ đau khổ còn tệ hơn
          </text>
          <text x="255" y="152" textAnchor="middle" fill="#E11D48" fontSize="32" fontWeight="900" fontFamily={V5_FONTS.serifEditorial} fontStyle="italic">
            chính bản thân nỗi đau khổ.”
          </text>
          <text x="255" y="198" textAnchor="middle" fill="#57534E" fontSize="20" fontWeight="800" fontFamily={V5_FONTS.sans}>
            — Đừng đứng yên vì sợ mất cái đang có
          </text>

          {/* Visual 2-step Shift Box */}
          <rect x="0" y="254" width="510" height="174" rx="20" fill="#E0F2FE" stroke={INK} strokeWidth="5" />
          <text x="24" y="302" fill="#0369A1" fontSize="22" fontWeight="900" fontFamily={V5_FONTS.mono}>AI NÊN ĐỌC CUỐN NÀY?</text>
          <text x="24" y="346" fill={INK} fontSize="23" fontWeight="900" fontFamily={V5_FONTS.sans}>✓ Người 20–30 tuổi đang chênh vênh</text>
          <text x="24" y="392" fill={INK} fontSize="23" fontWeight="900" fontFamily={V5_FONTS.sans}>✓ Dễ đọc · Chỉ 220 trang (~3 buổi tối)</text>
        </g>

        {/* Bottom Rating Stamp Bar */}
        <g transform="translate(42, 540)">
          <rect x="0" y="0" width="844" height="106" rx="18" fill={INK} />
          <text x="36" y="45" fill="#FDE68A" fontSize="24" fontWeight="900" fontFamily={V5_FONTS.mono}>CHẤM ĐIỂM BÒ HỌC VĂN</text>
          <text x="36" y="84" fill="#FFFFFF" fontSize="28" fontWeight="800" fontFamily={V5_FONTS.sans}>Dễ đọc · Giàu ẩn dụ · Nên đọc lại ở tuổi 25</text>
          <rect x="650" y="18" width="166" height="70" rx="14" fill="#10B981" stroke="#FFFDF8" strokeWidth="3.5" />
          <text x="733" y="66" textAnchor="middle" fill="#FFFFFF" fontSize="42" fontWeight="900" fontFamily={V5_FONTS.mono}>9.2/10</text>
        </g>
      </svg>

      {/* Bottom BullHost CTA */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderRadius: 16, backgroundColor: "#D1FAE5", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 27, fontWeight: 900 }}>Bạn muốn Bò review cuốn sách nào tiếp?</div>
          <div style={{ fontSize: 21, fontWeight: 800, color: "#047857", marginTop: 2 }}>Hoặc bình luận tác phẩm văn học bạn thích nhất!</div>
        </div>
        <div style={{ width: 150, height: 122, position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", right: -10, bottom: -18 }}>
            <BullHost mood="excited" pose="point_up" prop="lightbulb" outfit="mind" mouthOpen={0.45} scale={0.66} />
          </div>
        </div>
      </div>
    </div>

    {/* Big Safe-Zone Subtitle */}
    <div style={{ padding: "16px 24px", borderRadius: 18, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, textAlign: "center", fontSize: 48, fontWeight: 900 }}>
      cả vũ trụ sẽ <span style={{ color: "#059669" }}>hợp lực giúp bạn</span>
    </div>
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 4: GLOBAL CONCEPT A — Editorial Paper-Cut & Visual Metaphor          */
/* (Direct Remake of the Ugly Dark Costco Inflation Chart -> ZERO Dashboard!) */
/* ========================================================================== */

const Frame4GlobalPaperCutMetaphor: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#EFE7D8",
      backgroundImage: "radial-gradient(rgba(30,29,27,0.08) 1.5px, transparent 1.5px)",
      backgroundSize: "24px 24px",
      fontFamily: V5_FONTS.sans,
      color: "#181512",
      overflow: "hidden",
    }}
  >
    {/* Subtle Editorial Magazine Corner Grain & Torn Paper Top Accent */}
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, backgroundColor: "#DC2626" }} />

    {/* Ultra-Minimal Top Kicker (ZERO tickers, ZERO 4 stacked bars!) */}
    <div style={{ position: "absolute", top: 52, left: 48, right: 48, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: V5_FONTS.mono, fontSize: 22, fontWeight: 900, letterSpacing: 2.2, color: "#78716C" }}>
        COSTCO · 1985 vs 2024
      </span>
      <span style={{ padding: "6px 16px", backgroundColor: "#181512", color: "#FEF3C7", fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 900 }}>
        +203% INFLATION
      </span>
    </div>

    {/* Giant Visual Metaphor Stage: 1 Hot Dog ($1.50) vs 3 Hot Dogs ($4.55) */}
    <div
      style={{
        position: "absolute",
        top: 132,
        left: 44,
        right: 44,
        bottom: 325,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* TOP HALF: 1985 = 1 Hot Dog ($1.50) */}
      <div
        style={{
          width: "100%",
          padding: "26px 32px",
          backgroundColor: "#FFFDF8",
          border: "3px solid #181512",
          boxShadow: "0 18px 40px rgba(24,21,18,0.14)",
          transform: "rotate(-1deg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        {/* Masking Tape */}
        <div style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%) rotate(1.5deg)", width: 136, height: 32, backgroundColor: "rgba(232,198,118,0.8)" }} />

        <div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 30, fontWeight: 900, color: "#78716C", marginBottom: 14 }}>1985</div>
          <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 118, fontWeight: 900, lineHeight: 0.95, color: "#181512" }}>
            $1.50
          </div>
        </div>
        <Img
          src={staticFile("art/gb-s01/costco_hotdog_combo_cutout.png")}
          style={{
            width: 380,
            height: 290,
            objectFit: "contain",
            filter: "drop-shadow(0 16px 22px rgba(0,0,0,0.28))",
          }}
        />
      </div>

      {/* CENTER: Dramatic Hand-Drawn Red Down Arrow (ZERO chart clutter!) */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width="72" height="92" viewBox="0 0 72 92">
          <path d="M 36 4 L 36 74 M 12 52 L 36 80 L 60 52" fill="none" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 48, fontWeight: 900, fontStyle: "italic", color: "#DC2626" }}>
          40 Years of Inflation
        </div>
      </div>

      {/* BOTTOM HALF: 2024 = Should Be 3 Hot Dogs ($4.55) — Costco Eats 2 of Them! */}
      <div
        style={{
          width: "100%",
          flex: 1,
          maxHeight: 650,
          padding: "28px 32px",
          backgroundColor: "#FFFDF8",
          border: "3px solid #181512",
          boxShadow: "0 20px 48px rgba(24,21,18,0.18)",
          transform: "rotate(0.8deg)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: 28, fontWeight: 900, color: "#78716C", marginBottom: 14 }}>2024 REAL VALUE</div>
            <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 108, fontWeight: 900, lineHeight: 0.95, color: "#DC2626", textDecoration: "line-through", textDecorationThickness: 8 }}>
              $4.55
            </div>
          </div>
          <div style={{ padding: "14px 26px", backgroundColor: "#16A34A", color: "#FFFFFF", borderRadius: 12, transform: "rotate(-4deg)", boxShadow: "6px 6px 0 #181512" }}>
            <div style={{ fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 900, marginBottom: 8 }}>YOU PAY</div>
            <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 66, fontWeight: 900, lineHeight: 0.95 }}>$1.50</div>
          </div>
        </div>

        {/* 3 Real Cutout Hot Dogs Visual Metaphor! */}
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", position: "relative", marginTop: 10 }}>
          {[0, 1, 2].map((idx) => (
            <div key={idx} style={{ position: "relative", textAlign: "center" }}>
              <Img
                src={staticFile("art/gb-s01/costco_hotdog_combo_cutout.png")}
                style={{
                  width: 285,
                  height: 225,
                  objectFit: "contain",
                  opacity: idx === 0 ? 1 : 0.42,
                  filter: idx === 0 ? "drop-shadow(0 14px 20px rgba(0,0,0,0.3))" : "grayscale(0.65)",
                }}
              />
              {idx > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "40%",
                    left: "50%",
                    transform: "translate(-50%, -50%) rotate(-12deg)",
                    padding: "6px 14px",
                    border: "4px solid #DC2626",
                    backgroundColor: "rgba(255,253,248,0.92)",
                    color: "#DC2626",
                    fontFamily: V5_FONTS.mono,
                    fontSize: 22,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  COSTCO EATS
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", fontFamily: V5_FONTS.mono, fontSize: 26, fontWeight: 900, color: "#DC2626" }}>
          -$3.05 HIDDEN SUBSIDY ON EVERY SINGLE COMBO
        </div>
      </div>
    </div>

    {/* Minimal Bold 3-Word Western Subtitle */}
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 168,
        padding: "18px 26px",
        borderRadius: 16,
        backgroundColor: "#181512",
        color: "#FAF6EE",
        textAlign: "center",
        fontSize: 54,
        fontWeight: 900,
        letterSpacing: -0.5,
      }}
    >
      STILL <span style={{ color: "#FACC15" }}>$1.50.</span>
    </div>
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 5: GLOBAL CONCEPT B — Bold Illustrated / Kurzgesagt-Style Metaphor   */
/* (Zero Dashboard Boxes, Ultra-Minimal Text, Instant Global Visual Story!)   */
/* ========================================================================== */

const Frame5GlobalBoldIllustrated: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#0E172A",
      fontFamily: V5_FONTS.sans,
      color: "#F8FAFC",
      overflow: "hidden",
    }}
  >
    {/* Full-Bleed Crisp Flat-Vector Kurzgesagt / OverSimplified Scene */}
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="gl-glow" cx="50%" cy="38%" r="54%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="65%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#070B14" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#gl-glow)" />

      {/* Subtle Starburst Rays Behind Giant Bait */}
      <g stroke="rgba(250, 204, 21, 0.08)" strokeWidth="28">
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <line key={deg} x1="540" y1="540" x2={540 + Math.cos((deg * Math.PI) / 180) * 900} y2={540 + Math.sin((deg * Math.PI) / 180) * 900} />
        ))}
      </g>

      {/* TOP HERO: Giant Glowing $1.50 Hot Dog Magnet! */}
      <g transform="translate(540, 490)">
        {/* Magnetic field waves */}
        <circle cx="0" cy="0" r="245" fill="none" stroke="#FACC15" strokeWidth="4" strokeDasharray="16 18" opacity={0.45} />
        <circle cx="0" cy="0" r="320" fill="none" stroke="#FACC15" strokeWidth="3" strokeDasharray="12 22" opacity={0.25} />

        {/* Stylized Bold Vector Hot Dog */}
        <g transform="rotate(-8)">
          {/* Bun */}
          <rect x="-210" y="-68" width="420" height="136" rx="68" fill="#F59E0B" stroke="#0B1120" strokeWidth="10" />
          {/* Sausage */}
          <rect x="-235" y="-34" width="470" height="68" rx="34" fill="#DC2626" stroke="#0B1120" strokeWidth="10" />
          {/* Zigzag Mustard */}
          <path d="M -170 0 Q -145 -24 -120 0 T -70 0 T -20 0 T 30 0 T 80 0 T 130 0 T 175 0" fill="none" stroke="#FDE047" strokeWidth="13" strokeLinecap="round" />
        </g>

        {/* Giant Bold Price Pill */}
        <g transform="translate(0, -170)">
          <rect x="-155" y="-58" width="310" height="106" rx="22" fill="#FACC15" stroke="#0B1120" strokeWidth="8" />
          <text x="0" y="16" textAnchor="middle" fill="#0B1120" fontSize="72" fontWeight="900" fontFamily={V5_FONTS.mono}>
            $1.50
          </text>
        </g>
        <text x="0" y="165" textAnchor="middle" fill="#FDE68A" fontSize="34" fontWeight="900" letterSpacing="4" fontFamily={V5_FONTS.mono}>
          THE BAIT
        </text>
      </g>

      {/* MIDDLE: Crowd of Minimal Illustrated Shoppers Flowing Into The Giant Vault */}
      <g>
        <path d="M 380 730 Q 430 890 480 1015" fill="none" stroke="#38BDF8" strokeWidth="10" strokeDasharray="16 14" strokeLinecap="round" />
        <path d="M 540 720 L 540 1015" fill="none" stroke="#38BDF8" strokeWidth="12" strokeDasharray="16 14" strokeLinecap="round" />
        <path d="M 700 730 Q 650 890 600 1015" fill="none" stroke="#38BDF8" strokeWidth="10" strokeDasharray="16 14" strokeLinecap="round" />

        {/* Cute Stylized Shopper Silhouettes + Shopping Carts */}
        {[
          { x: 320, y: 865, col: "#38BDF8" },
          { x: 465, y: 890, col: "#A78BFA" },
          { x: 615, y: 890, col: "#34D399" },
          { x: 760, y: 865, col: "#FB7185" },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
            <circle cx="0" cy="-32" r="22" fill={p.col} stroke="#0B1120" strokeWidth="6" />
            <path d="M -30 42 C -30 -4 30 -4 30 42 Z" fill={p.col} stroke="#0B1120" strokeWidth="6" />
          </g>
        ))}
      </g>

      {/* BOTTOM HERO: Giant Emerald Membership Vault ($4.6 BILLION / YR) */}
      <g transform="translate(540, 1265)">
        <rect x="-390" y="-205" width="780" height="390" rx="34" fill="#10B981" stroke="#0B1120" strokeWidth="12" />
        <rect x="-356" y="-172" width="712" height="324" rx="22" fill="#065F46" stroke="#6EE7B7" strokeWidth="4" />

        {/* Vault Lock Dial on Left */}
        <g transform="translate(-235, -10)">
          <circle cx="0" cy="0" r="82" fill="#047857" stroke="#A7F3D0" strokeWidth="8" />
          <circle cx="0" cy="0" r="26" fill="#FACC15" stroke="#0B1120" strokeWidth="6" />
          <line x1="-58" y1="0" x2="58" y2="0" stroke="#A7F3D0" strokeWidth="8" strokeLinecap="round" />
          <line x1="0" y1="-58" x2="0" y2="58" stroke="#A7F3D0" strokeWidth="8" strokeLinecap="round" />
        </g>

        {/* Giant Number on Right */}
        <text x="95" y="-42" textAnchor="middle" fill="#A7F3D0" fontSize="28" fontWeight="900" letterSpacing="3" fontFamily={V5_FONTS.mono}>
          MEMBERSHIP FEES
        </text>
        <text x="95" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="126" fontWeight="900" fontFamily={V5_FONTS.mono}>
          $4.6B
        </text>
        <text x="95" y="118" textAnchor="middle" fill="#FDE68A" fontSize="28" fontWeight="900" letterSpacing="2" fontFamily={V5_FONTS.mono}>
          PURE PROFIT / YEAR
        </text>
      </g>
    </svg>

    {/* Minimal Top Tag Only */}
    <div style={{ position: "absolute", top: 52, left: 0, right: 0, textAlign: "center", fontFamily: V5_FONTS.mono, fontSize: 22, fontWeight: 900, color: "#94A3B8", letterSpacing: 3 }}>
      GLOBAL CONCEPT B · BOLD ILLUSTRATED
    </div>

    {/* Big 3-Word Subtitle */}
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 168,
        padding: "18px 26px",
        borderRadius: 18,
        backgroundColor: "rgba(7, 11, 20, 0.88)",
        border: "2.5px solid #FACC15",
        textAlign: "center",
        fontSize: 54,
        fontWeight: 900,
      }}
    >
      THE <span style={{ color: "#10B981" }}>$4.6 BILLION</span> TRAP.
    </div>
  </AbsoluteFill>
);

export const ConceptBoardsV9: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FontStyles />
      {frame === 0 && <Frame0SaBanSharp />}
      {frame === 1 && <Frame1LichSuPoetryHook />}
      {frame === 2 && <Frame2BoHocVanAuthor />}
      {frame === 3 && <Frame3BoHocVanBookReview />}
      {frame === 4 && <Frame4GlobalPaperCutMetaphor />}
      {frame >= 5 && <Frame5GlobalBoldIllustrated />}
    </AbsoluteFill>
  );
};
