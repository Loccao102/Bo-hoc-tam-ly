import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles } from "../components/PaperElements";
import { V5_FONTS } from "./fontsV5";

const INK = "#1E1D1B";

/** Subtle Real Photographic Film-Grain & Paper-Fiber Overlay (Eliminates Flat Digital AI Look!) */
const TactileGrainOverlay: React.FC<{ opacity?: number; mode?: "overlay" | "multiply" }> = ({
  opacity = 0.08,
  mode = "overlay",
}) => (
  <svg
    width="1080"
    height="1920"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity,
      mixBlendMode: mode,
      pointerEvents: "none",
      zIndex: 50,
    }}
  >
    <filter id="tactile-film-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" seed="17" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1080" height="1920" filter="url(#tactile-film-grain)" />
  </svg>
);

/* ========================================================================== */
/* FRAME 0: Bò Học Lịch Sử — MIXED-MEDIA Hook Bạch Đằng 938                   */
/* (Real Bạch Đằng River + Real Archaeological Stakes + Hand-Drawn Ink + Bò!) */
/* ========================================================================== */

const Frame0BachDangMixedMedia: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#110D0A",
      fontFamily: V5_FONTS.sans,
      color: "#FAF2E1",
      overflow: "hidden",
    }}
  >
    {/* LAYER 1: REAL Photograph of Misty Bạch Đằng River Estuary (Zero Flat SVG Landscape!) */}
    <Img
      src={staticFile("art/vh-s01/cua_song_bach_dang.jpg")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "50% 55%",
        filter: "contrast(1.14) saturate(0.72) sepia(0.22) brightness(0.68)",
      }}
    />

    {/* Cinematic Documentary Scrim (Top & Bottom readable, Middle Real River Bright!) */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(180deg, rgba(12,8,5,0.92) 0%, rgba(14,10,6,0.56) 28%, rgba(14,10,6,0.16) 52%, rgba(12,8,5,0.72) 76%, rgba(8,5,3,0.96) 100%)",
      }}
    />

    {/* LAYER 2: Opening Calligraphic Lyric Hook Over Mist */}
    <div style={{ position: "absolute", top: 72, left: 44, right: 44, textAlign: "center", zIndex: 10 }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "7px 20px",
          borderRadius: 999,
          backgroundColor: "rgba(18, 12, 8, 0.82)",
          border: "2px solid #D8A642",
          fontFamily: V5_FONTS.mono,
          fontSize: 20,
          fontWeight: 900,
          color: "#FCD34D",
          letterSpacing: 1.6,
        }}
      >
        ◆ BÒ HỌC LỊCH SỬ · MIXED-MEDIA HOOK ◆
      </div>

      <div
        style={{
          marginTop: 22,
          fontFamily: V5_FONTS.serifEditorial,
          fontSize: 62,
          fontWeight: 800,
          fontStyle: "italic",
          lineHeight: 1.16,
          color: "#FAF2E1",
          textShadow: "0 8px 30px rgba(0,0,0,0.96)",
        }}
      >
        “<span style={{ color: "#FCD34D" }}>Cọc chông cắm sâu</span> Bạch Đằng giang,
        <br />
        nhiều phen <span style={{ color: "#FCA5A5" }}>xóa tan quân thù</span>...”
      </div>

      <div
        style={{
          marginTop: 22,
          display: "inline-block",
          padding: "12px 26px",
          borderRadius: 10,
          backgroundColor: "#991B1B",
          border: "2.5px solid #FDE68A",
          fontSize: 30,
          fontWeight: 900,
          color: "#FEF3C7",
          boxShadow: "0 12px 28px rgba(0,0,0,0.75)",
        }}
      >
        Ngô Quyền tính giờ thủy triều chuẩn từng khắc thế nào?
      </div>
    </div>

    {/* LAYER 3: REAL Archaeological Stakes Photo in Tactile Torn-Paper Polaroid Inset! */}
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 665,
        width: 560,
        backgroundColor: "#F5EEE0",
        padding: "16px 16px 22px 16px",
        border: "3px solid #1E1D1B",
        boxShadow: "0 26px 56px rgba(0,0,0,0.78)",
        transform: "rotate(-3.2deg)",
        zIndex: 14,
      }}
    >
      {/* Realistic Yellow Masking Tape */}
      <div
        style={{
          position: "absolute",
          top: -18,
          left: "50%",
          transform: "translateX(-50%) rotate(2deg)",
          width: 148,
          height: 36,
          backgroundColor: "rgba(235, 200, 118, 0.86)",
          border: "1px solid rgba(120,90,30,0.3)",
        }}
      />
      <div style={{ width: "100%", height: 345, overflow: "hidden", border: "2px solid #1E1D1B" }}>
        <Img
          src={staticFile("art/vh-s01/bach_dang_stakes.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.1) sepia(0.14)",
          }}
        />
      </div>
      <div
        style={{
          marginTop: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#1E1D1B",
        }}
      >
        <span style={{ fontFamily: V5_FONTS.mono, fontSize: 21, fontWeight: 900, color: "#991B1B" }}>
          BÃI CỌC BẠCH ĐẰNG THẬT
        </span>
        <span style={{ fontFamily: V5_FONTS.mono, fontSize: 18, fontWeight: 800, color: "#57534E" }}>
          DI TÍCH THẾ KỶ 10–13
        </span>
      </div>
    </div>

    {/* LAYER 4: Hand-Drawn Editorial Ink Annotations & Tide Sketch OVER Real Photo! */}
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 18, pointerEvents: "none" }}
    >
      {/* Hand-drawn curved chalk-gold arrow pointing from tide schematic to the real stakes photo */}
      <path
        d="M 815 805 Q 760 720 635 765"
        fill="none"
        stroke="#FCD34D"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="16 12"
      />
      <polygon points="622,772 648,748 654,778" fill="#FCD34D" />

      {/* Hand-sketched Tide-Drop Callout Note on Right */}
      <g transform="translate(835, 925) rotate(2.5)">
        <rect x="-185" y="-118" width="370" height="236" rx="14" fill="rgba(18, 12, 8, 0.90)" stroke="#FCD34D" strokeWidth="4" />
        <text x="0" y="-70" textAnchor="middle" fill="#FCD34D" fontSize="24" fontWeight="900" fontFamily={V5_FONTS.mono}>
          CƠ CHẾ BẪY THỦY TRIỀU
        </text>
        {/* Wave line HIGH -> LOW */}
        <path d="M -145 -22 Q -105 -42 -65 -22 T 15 -22 T 95 -22 T 145 -22" fill="none" stroke="#38BDF8" strokeWidth="5.5" strokeLinecap="round" />
        <text x="0" y="14" textAnchor="middle" fill="#BAE6FD" fontSize="22" fontWeight="800" fontFamily={V5_FONTS.sans}>
          Triều lên: Giấu kín bãi cọc
        </text>
        <path d="M -145 48 Q -105 32 -65 48 T 15 48 T 95 48 T 145 48" fill="none" stroke="#EF4444" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="10 8" />
        <text x="0" y="88" textAnchor="middle" fill="#FCA5A5" fontSize="22" fontWeight="900" fontFamily={V5_FONTS.sans}>
          Triều rút: Đâm thủng thuyền giặc!
        </text>
      </g>
    </svg>

    {/* Bottom Mute-Readable Key Fact + Bò Sử Gia Medallion */}
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 242,
        bottom: 326,
        padding: "16px 22px",
        borderRadius: 14,
        backgroundColor: "rgba(15, 10, 6, 0.90)",
        border: "2px solid rgba(229, 152, 36, 0.6)",
        borderLeft: "8px solid #E59824",
        fontSize: 27,
        fontWeight: 900,
        lineHeight: 1.25,
        zIndex: 22,
      }}
    >
      Ảnh tư liệu bãi cọc thật + sơ đồ thủy triều: 1 trận kết thúc 1.000 năm Bắc thuộc!
    </div>

    <div style={{ position: "absolute", right: 28, bottom: 322, zIndex: 24, display: "flex", flexDirection: "column", alignItems: "center" }}>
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
        backgroundColor: "rgba(8, 10, 14, 0.86)",
        border: "1.5px solid rgba(255,255,255,0.16)",
        textAlign: "center",
        fontSize: 48,
        fontWeight: 900,
        zIndex: 24,
      }}
    >
      nghe câu hát này <span style={{ color: "#FCD34D" }}>ai cũng nổi da gà</span>
    </div>

    <TactileGrainOverlay opacity={0.09} mode="overlay" />
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 1: Bò Học Văn — MIXED-MEDIA (Real Nam Cao Portrait + Cartoon Zine!)  */
/* ========================================================================== */

const Frame1BoHocVanMixedMedia: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#F2E9D6",
      backgroundImage: "radial-gradient(#D4C6AA 1.8px, transparent 1.8px)",
      backgroundSize: "30px 30px",
      fontFamily: V5_FONTS.sans,
      color: INK,
      padding: "42px 36px 168px 36px",
      display: "flex",
      flexDirection: "column",
      gap: 18,
      overflow: "hidden",
    }}
  >
    {/* Top Brand Header */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 12, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}>
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#B45309", border: `2px solid ${INK}` }} />
        <span style={{ fontSize: 22, fontWeight: 900 }}>BÒ HỌC VĂN</span>
      </div>
      <div style={{ padding: "8px 18px", borderRadius: 12, backgroundColor: "#1E1D1B", color: "#FDE68A", fontFamily: V5_FONTS.mono, fontSize: 19, fontWeight: 900 }}>
        MIXED-MEDIA · ẢNH THẬT + VẼ TAY
      </div>
    </div>

    {/* Punchy Headline */}
    <div style={{ zIndex: 10 }}>
      <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 8, backgroundColor: "#991B1B", color: "#FFFDF8", fontFamily: V5_FONTS.mono, fontSize: 20, fontWeight: 900, marginBottom: 10 }}>
        NAM CAO · CHÍ PHÈO (1941)
      </div>
      <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 58, fontWeight: 900, lineHeight: 1.08, letterSpacing: -0.6 }}>
        Chí Phèo Không Say Rượu — Mà Đang Đòi Quyền Làm Người
      </div>
    </div>

    {/* MAIN MIXED-MEDIA COLLAGE BOARD (Real Archival Portrait + Torn Book Clipping + Hand-Drawn Cartoon Bowl + BullHost!) */}
    <div style={{ flex: 1, position: "relative", zIndex: 10 }}>
      {/* LEFT: REAL Archival Portrait of Nam Cao in Pinned Vintage Polaroid! */}
      <div
        style={{
          position: "absolute",
          left: 8,
          top: 34,
          width: 440,
          backgroundColor: "#FFFDF8",
          border: `3.5px solid ${INK}`,
          padding: "16px 16px 22px 16px",
          boxShadow: "10px 14px 32px rgba(30,29,27,0.28)",
          transform: "rotate(-3.5deg)",
          zIndex: 4,
        }}
      >
        {/* Red Pushpin */}
        <div
          style={{
            position: "absolute",
            top: -15,
            left: "50%",
            transform: "translateX(-50%)",
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor: "#DC2626",
            border: `3px solid ${INK}`,
            boxShadow: "2px 4px 0 rgba(0,0,0,0.3)",
          }}
        />
        <div style={{ width: "100%", height: 500, overflow: "hidden", border: `2px solid ${INK}`, backgroundColor: "#E5DCC8" }}>
          <Img
            src={staticFile("art/vl-s01/nam_cao_archival.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 18%",
              filter: "contrast(1.1) sepia(0.22)",
            }}
          />
        </div>
        <div style={{ marginTop: 14, textAlign: "center" }}>
          <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 30, fontWeight: 900, color: INK }}>
            Nhà văn Nam Cao
          </div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 18, fontWeight: 800, color: "#78716C", marginTop: 2 }}>
            1915 – 1951 · Ảnh tư liệu gốc
          </div>
        </div>
      </div>

      {/* TOP RIGHT: Hand-Torn Archival Book Page Clipping with Red Highlighter Sweep! */}
      <div
        style={{
          position: "absolute",
          right: 4,
          top: 52,
          width: 530,
          backgroundColor: "#FFFDF7",
          padding: "30px 28px 34px 28px",
          boxShadow: "0 18px 42px rgba(30,29,27,0.22)",
          transform: "rotate(2deg)",
          clipPath:
            "polygon(0% 1%, 6% 0%, 14% 2%, 25% 0%, 38% 1.8%, 52% 0%, 66% 2%, 80% 0%, 92% 1.5%, 100% 0%, 99% 98%, 90% 100%, 76% 98.2%, 60% 100%, 44% 98%, 28% 100%, 12% 98.4%, 0% 100%)",
          zIndex: 6,
        }}
      >
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 17, fontWeight: 900, color: "#991B1B", letterSpacing: 1.4, borderBottom: "2px solid rgba(30,29,27,0.2)", paddingBottom: 8 }}>
          TRÍCH BẢN IN GỐC · 1941
        </div>
        <div style={{ marginTop: 18, fontFamily: V5_FONTS.serifEditorial, fontSize: 48, fontWeight: 900, fontStyle: "italic", lineHeight: 1.18, color: INK }}>
          “<span style={{ backgroundColor: "rgba(251, 191, 36, 0.72)", padding: "2px 8px" }}>Ai cho tao lương thiện?</span>”
        </div>
        <div style={{ marginTop: 18, fontSize: 23, fontWeight: 700, color: "#44403C", lineHeight: 1.38 }}>
          Lời kêu cứu của một người muốn sống tử tế nhưng bị cả xã hội đẩy ra ngoài rìa.
        </div>
      </div>

      {/* MIDDLE RIGHT: Hand-Drawn Cartoon Steaming Onion Porridge Bowl + Ink Arrow */}
      <svg
        viewBox="0 0 1000 1050"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 8, pointerEvents: "none" }}
      >
        {/* Hand-drawn red ink arrow connecting Nam Cao's portrait to the quote */}
        <path d="M 410 210 Q 455 170 492 195" fill="none" stroke="#DC2626" strokeWidth="7" strokeLinecap="round" />
        <polygon points="502,202 476,204 488,180" fill="#DC2626" />

        {/* Expressive Hand-Inked Cartoon Bowl of Onion Porridge */}
        <g transform="translate(650, 620) rotate(-3)">
          <circle cx="0" cy="-12" r="92" fill="#FEF3C7" opacity={0.9} />
          <path d="M -28 -74 Q -40 -106 -18 -130 M 6 -82 Q -6 -114 16 -138 M 38 -70 Q 26 -100 46 -122" fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="0" cy="-18" rx="100" ry="28" fill="#FFFDF8" stroke={INK} strokeWidth="5.5" />
          <g fill="#059669" stroke={INK} strokeWidth="2.2">
            <rect x="-40" y="-26" width="18" height="9" rx="3" transform="rotate(-12 -40 -26)" />
            <rect x="8" y="-22" width="20" height="9" rx="3" transform="rotate(15 8 -22)" />
            <rect x="-12" y="-12" width="16" height="8" rx="3" />
          </g>
          <path d="M -100 -18 C -94 58 -46 88 0 88 C 46 88 94 58 100 -18 Z" fill="#2563EB" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M -68 24 Q 0 42 68 24" fill="none" stroke="#DBEAFE" strokeWidth="5" strokeLinecap="round" />
          <rect x="-48" y="84" width="96" height="16" rx="6" fill="#1D4ED8" stroke={INK} strokeWidth="4.5" />
          <rect x="-125" y="114" width="250" height="44" rx="10" fill="#D1FAE5" stroke={INK} strokeWidth="4" />
          <text x="0" y="144" textAnchor="middle" fill="#065F46" fontSize="24" fontWeight="900" fontFamily={V5_FONTS.sans}>
            BÁT CHÁO HÀNH
          </text>
        </g>
      </svg>

      {/* BOTTOM STRIP: Expressive Cartoon BullHost Interacting Directly With Real Archival Board! */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 12,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "#FFFDF8",
          border: `3.5px solid ${INK}`,
          boxShadow: `6px 6px 0 ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 29, fontWeight: 900, color: INK }}>
            Ảnh tư liệu thật + nét vẽ minh họa sống động
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#B45309", marginTop: 4 }}>
            Đọc lại Nam Cao ở tuổi 25 mới thấy đau từng câu chữ!
          </div>
        </div>
        <div style={{ width: 158, height: 132, position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", right: -10, bottom: -18 }}>
            <BullHost mood="curious" pose="hold_prop" prop="coffee" outfit="mind" mouthOpen={0.35} scale={0.72} />
          </div>
        </div>
      </div>
    </div>

    {/* Big Safe-Zone Subtitle */}
    <div style={{ padding: "16px 24px", borderRadius: 18, backgroundColor: "#FFFDF8", border: `3.5px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, textAlign: "center", fontSize: 48, fontWeight: 900, zIndex: 20 }}>
      Ai cho tao <span style={{ color: "#DC2626" }}>lương thiện?</span>
    </div>

    <TactileGrainOverlay opacity={0.07} mode="multiply" />
  </AbsoluteFill>
);

/* ========================================================================== */
/* FRAME 2: GLOBAL MIXED-MEDIA — Real Costco Warehouse + Torn Newsprint!      */
/* (Zero Dashboard Boxes, Real Photo + Real Cutout + Hand-Drawn Red Marker!)  */
/* ========================================================================== */

const Frame2GlobalMixedEditorial: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#14110E",
      fontFamily: V5_FONTS.sans,
      color: "#FAF6EE",
      overflow: "hidden",
    }}
  >
    {/* LAYER 1: REAL Costco Warehouse Interior Photo (NOT empty dark CSS gradient!) */}
    <Img
      src={staticFile("art/gb-s01/costco_interior.jpg")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: "contrast(1.16) saturate(0.75) brightness(0.46)",
      }}
    />

    {/* Subtle Editorial Vignette */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 48%, transparent 35%, rgba(10,8,6,0.78) 100%)",
      }}
    />

    {/* Ultra-Clean Top Dateline (ZERO tickers, ZERO dashboard chrome!) */}
    <div
      style={{
        position: "absolute",
        top: 56,
        left: 48,
        right: 48,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: V5_FONTS.mono,
        zIndex: 10,
      }}
    >
      <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.2, color: "#FDE68A" }}>
        COSTCO · 1985 — 2024
      </span>
      <span style={{ padding: "6px 16px", backgroundColor: "#DC2626", color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
        +203% INFLATION
      </span>
    </div>

    {/* LAYER 2: Giant Torn Archival Newsprint Strip Across Real Warehouse Photo! */}
    <div
      style={{
        position: "absolute",
        left: 34,
        right: 34,
        top: 195,
        backgroundColor: "#F2E9D8",
        color: "#181512",
        padding: "46px 38px 50px 38px",
        boxShadow: "0 34px 70px rgba(0,0,0,0.85)",
        transform: "rotate(-1.2deg)",
        clipPath:
          "polygon(0% 1.2%, 5% 0%, 11% 1.8%, 19% 0.2%, 28% 1.6%, 38% 0%, 49% 1.5%, 60% 0%, 71% 1.8%, 83% 0.2%, 93% 1.5%, 100% 0%, 100% 98.6%, 92% 100%, 82% 98.4%, 70% 100%, 58% 98.5%, 45% 100%, 33% 98.4%, 20% 100%, 9% 98.6%, 0% 100%)",
        zIndex: 14,
      }}
    >
      {/* Newsprint Masthead Hairline */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: V5_FONTS.mono,
          fontSize: 18,
          fontWeight: 900,
          color: "#78716C",
          borderBottom: "2.5px solid #181512",
          paddingBottom: 10,
        }}
      >
        <span>INFLATION REALITY CHECK</span>
        <span>U.S. CPI DATA</span>
      </div>

      {/* Big Serif Price Contrast with Hand-Drawn Red Marker Cross-Out! */}
      <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 22, fontWeight: 900, color: "#78716C", marginBottom: 8 }}>
            SHOULD COST TODAY
          </div>
          <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 126, fontWeight: 900, lineHeight: 0.9, color: "#181512" }}>
            $4.55
          </div>
          {/* Hand-drawn thick Red Sharpie strike-through */}
          <svg viewBox="0 0 360 110" style={{ position: "absolute", left: -12, top: 34, width: 350, height: 105, pointerEvents: "none" }}>
            <path d="M 10 82 Q 175 40 345 18" fill="none" stroke="#DC2626" strokeWidth="14" strokeLinecap="round" />
            <path d="M 18 20 Q 180 56 335 88" fill="none" stroke="#DC2626" strokeWidth="11" strokeLinecap="round" opacity={0.85} />
          </svg>
        </div>

        {/* Highlighted Actual Price Stamp */}
        <div
          style={{
            padding: "20px 30px",
            backgroundColor: "#FACC15",
            border: "5px solid #181512",
            boxShadow: "8px 8px 0 #181512",
            transform: "rotate(3deg)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: 22, fontWeight: 900, color: "#181512", marginBottom: 4 }}>
            STILL ONLY
          </div>
          <div style={{ fontFamily: V5_FONTS.serifEditorial, fontSize: 96, fontWeight: 900, lineHeight: 0.9, color: "#181512" }}>
            $1.50
          </div>
        </div>
      </div>

      {/* LAYER 3: REAL Cutout Costco Hot Dog Photos Visual Metaphor (1 vs 3!) */}
      <div style={{ marginTop: 34, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
        {[0, 1, 2].map((idx) => (
          <div key={idx} style={{ position: "relative", textAlign: "center" }}>
            <Img
              src={staticFile("art/gb-s01/costco_hotdog_combo_cutout.png")}
              style={{
                width: 290,
                height: 215,
                objectFit: "contain",
                opacity: idx === 0 ? 1 : 0.45,
                filter: idx === 0 ? "contrast(1.08) drop-shadow(0 18px 24px rgba(0,0,0,0.38))" : "grayscale(0.75)",
              }}
            />
            {idx > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "42%",
                  left: "50%",
                  transform: "translate(-50%, -50%) rotate(-10deg)",
                  padding: "6px 14px",
                  border: "4px solid #DC2626",
                  backgroundColor: "rgba(255,253,248,0.92)",
                  color: "#DC2626",
                  fontFamily: V5_FONTS.mono,
                  fontSize: 21,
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

      {/* Hand-Highlighted Editorial Bottom Line */}
      <div
        style={{
          marginTop: 22,
          padding: "14px 20px",
          backgroundColor: "rgba(220, 38, 38, 0.12)",
          borderLeft: "8px solid #DC2626",
          fontFamily: V5_FONTS.mono,
          fontSize: 25,
          fontWeight: 900,
          color: "#991B1B",
        }}
      >
        -$3.05 HIDDEN LOSS PER COMBO → FUNDED BY $4.6B FEES
      </div>
    </div>

    {/* Bottom Real Cutout Floating Accent + Minimal 3-Word Subtitle */}
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 168,
        padding: "18px 28px",
        borderRadius: 16,
        backgroundColor: "rgba(12, 10, 8, 0.92)",
        border: "2px solid rgba(250, 204, 21, 0.55)",
        textAlign: "center",
        fontSize: 54,
        fontWeight: 900,
        zIndex: 24,
      }}
    >
      COSTCO EATS <span style={{ color: "#FACC15" }}>$3.05.</span>
    </div>

    <TactileGrainOverlay opacity={0.11} mode="overlay" />
  </AbsoluteFill>
);

export const MixedMediaConceptsV10: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FontStyles />
      {frame === 0 && <Frame0BachDangMixedMedia />}
      {frame === 1 && <Frame1BoHocVanMixedMedia />}
      {frame >= 2 && <Frame2GlobalMixedEditorial />}
    </AbsoluteFill>
  );
};
