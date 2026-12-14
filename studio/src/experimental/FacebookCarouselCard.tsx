import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { V5_FONTS } from "../v5/fontsV5";

const notoSerif = loadNotoSerif("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});
loadNotoSerif("italic", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});

const SERIF = notoSerif.fontFamily;
const SANS = V5_FONTS.sans;

export type FacebookCardPresetId =
  | "post01-cover"
  | "post02-slide1-hook"
  | "post02-slide2-co-che"
  | "post02-slide3-so-lieu"
  | "post02-slide4-chot"
  | "post03-phubbing";

export interface FacebookCarouselCardProps {
  preset?: FacebookCardPresetId;
  /** Optional custom overrides for future Facebook editorial posts */
  masthead?: string;
  slideIndicator?: string;
  eyebrow?: string;
  headline?: string;
  highlightText?: string;
  body?: string;
  photoSrc?: string;
  photoCredit?: string;
}

const resolveMedia = (raw: string): string => {
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw;
  }
  return staticFile(raw.replace(/^\/+/, ""));
};

/** Ultra-subtle paper fiber grain for warm editorial print cards */
const EditorialPaperTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.038 }) => (
  <svg
    width="1080"
    height="1350"
    viewBox="0 0 1080 1350"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity,
      mixBlendMode: "multiply",
      pointerEvents: "none",
      zIndex: 2,
    }}
  >
    <filter id="fb-paper-grain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.68"
        numOctaves={3}
        seed={11}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1080" height="1350" filter="url(#fb-paper-grain)" />
  </svg>
);

/** Subtle 35mm grain for photographic editorial cards */
const PhotoCardGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.05 }) => (
  <svg
    width="1080"
    height="1350"
    viewBox="0 0 1080 1350"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity,
      mixBlendMode: "overlay",
      pointerEvents: "none",
      zIndex: 30,
    }}
  >
    <filter id="fb-photo-grain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.80"
        numOctaves={2}
        seed={5}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1080" height="1350" filter="url(#fb-photo-grain)" />
  </svg>
);

/** Reusable New Yorker / Economist Espresso top masthead */
const EditorialMasthead: React.FC<{
  left: string;
  right: string;
  dark?: boolean;
  accent?: string;
}> = ({ left, right, dark = false, accent = "#B83823" }) => {
  const strongRule = dark ? "rgba(250, 246, 238, 0.72)" : "#1C1917";
  const fineRule = dark ? "rgba(250, 246, 238, 0.16)" : "#D5CEC1";
  const textColor = dark ? "#FAF6EE" : "#1B1917";
  const rightColor = dark ? "rgba(250, 246, 238, 0.68)" : accent;

  return (
    <div
      style={{
        borderTop: `2.5px solid ${strongRule}`,
        borderBottom: `1px solid ${fineRule}`,
        padding: "16px 0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: SANS,
      }}
    >
      <span
        style={{
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.20em",
          color: textColor,
          textTransform: "uppercase",
        }}
      >
        {left}
      </span>
      <span
        style={{
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.14em",
          color: rightColor,
          textTransform: "uppercase",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {right}
      </span>
    </div>
  );
};

/**
 * POST 01: Editorial Cover Card (Warm Cream Paper #F6F2E9)
 * "5 cái bẫy tâm lý khiến mục tiêu cuối năm luôn trật đường ray"
 */
const Post01CoverCard: React.FC<{ masthead: string }> = ({ masthead }) => {
  const traps = [
    { num: "01", title: "Khởi đầu mới", x: 112, y: 214, labelY: 274 },
    { num: "02", title: "Lỗi lập kế hoạch", x: 288, y: 178, labelY: 236 },
    { num: "03", title: "Ảo tưởng kiểm soát", x: 472, y: 244, labelY: 306 },
    { num: "04", title: "Bẫy hoàn hảo", x: 654, y: 304, labelY: 230 },
    { num: "05", title: "Cạn kiệt ý chí", x: 836, y: 372, labelY: 426 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F2E9",
        color: "#181614",
        padding: "74px 76px 68px 76px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <EditorialPaperTexture />

      {/* Top Masthead & Headline */}
      <div style={{ position: "relative", zIndex: 5 }}>
        <EditorialMasthead left={masthead} right="TÂM LÝ HỌC HÀNH VI" />

        <div
          style={{
            marginTop: 42,
            fontFamily: SANS,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#7A7367",
          }}
        >
          CHUYÊN ĐỀ CUỐI NĂM · PHÂN TÍCH HÀNH VI
        </div>

        <div
          style={{
            marginTop: 18,
            fontFamily: SERIF,
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "#171513",
          }}
        >
          5 cái bẫy tâm lý khiến
          <br />
          mục tiêu cuối năm{" "}
          <span style={{ color: "#B83823", fontStyle: "italic" }}>
            luôn trật đường ray
          </span>
        </div>

        <div
          style={{
            marginTop: 22,
            fontFamily: SANS,
            fontSize: 23.5,
            fontWeight: 400,
            lineHeight: 1.52,
            color: "#575148",
            maxWidth: 820,
          }}
        >
          Không phải bạn thiếu kỷ luật — mà là não bộ có những thiên kiến mặc định
          âm thầm bẻ lái kế hoạch ngay từ tuần thứ hai.
        </div>
      </div>

      {/* Center Minimalist Print Editorial Diagram: Intended Track vs Real Drift */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          borderTop: "1px solid #DDD6C8",
          borderBottom: "1px solid #DDD6C8",
          padding: "28px 0 22px 0",
          margin: "18px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
            fontFamily: SANS,
            fontSize: 14.5,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#7C7468",
          }}
        >
          <span>BIỂU ĐỒ ĐỘ LỆCH QUỸ ĐẠO MỤC TIÊU</span>
          <span style={{ color: "#B83823" }}>5 ĐIỂM GÃY PHỔ BIẾN</span>
        </div>

        <svg width="928" height="445" viewBox="0 0 928 445" style={{ display: "block" }}>
          {/* Subtle architectural baseline grid */}
          {[74, 166, 258, 350].map((y, idx) => (
            <line
              key={idx}
              x1="0"
              y1={y}
              x2="928"
              y2={y}
              stroke="#E4DDD0"
              strokeWidth="1"
            />
          ))}

          {/* Intended straight railway path (dashed calm slate) */}
          <line
            x1="28"
            y1="146"
            x2="892"
            y2="146"
            stroke="#2B5556"
            strokeWidth="2.5"
            strokeDasharray="8 8"
          />
          <text
            x="28"
            y="128"
            fill="#2B5556"
            fontFamily={SANS}
            fontSize="15"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            KẾ HOẠCH LÝ TƯỞNG TRÊN GIẤY
          </text>
          <circle cx="892" cy="146" r="6" fill="#2B5556" />
          <text
            x="892"
            y="126"
            textAnchor="end"
            fill="#2B5556"
            fontFamily={SANS}
            fontSize="15"
            fontWeight="700"
          >
            ĐÍCH ĐẾN
          </text>

          {/* Actual derailing trajectory (editorial terracotta ink curve) */}
          <path
            d="M 28 146 C 72 150 84 214 112 214 C 176 214 220 178 288 178 C 362 178 400 244 472 244 C 544 244 584 304 654 304 C 728 304 766 372 836 372 L 892 386"
            fill="none"
            stroke="#B83823"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Subtle vertical deviation drops from ideal line to actual curve */}
          {traps.map((t, idx) => (
            <g key={idx}>
              <line
                x1={t.x}
                y1="146"
                x2={t.x}
                y2={t.y}
                stroke="#B83823"
                strokeWidth="1.2"
                strokeDasharray="3 4"
                opacity="0.45"
              />
              {/* Node marker */}
              <circle
                cx={t.x}
                cy={t.y}
                r="18"
                fill="#F6F2E9"
                stroke="#B83823"
                strokeWidth="2.6"
              />
              <text
                x={t.x}
                y={t.y + 5.5}
                textAnchor="middle"
                fill="#B83823"
                fontFamily={SANS}
                fontSize="14.5"
                fontWeight="700"
              >
                {t.num}
              </text>
              {/* Clean Vietnamese label */}
              <text
                x={t.x}
                y={t.labelY}
                textAnchor="middle"
                fill="#1D1A17"
                fontFamily={SANS}
                fontSize="17"
                fontWeight="600"
              >
                {t.title}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom Editorial Footer */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: SANS,
        }}
      >
        <div style={{ fontSize: 19, fontWeight: 500, color: "#3A352E" }}>
          Bạn đang vướng ở điểm gãy số mấy trong năm nay?
        </div>
        <div
          style={{
            fontSize: 15.5,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#B83823",
          }}
        >
          ĐỌC BÀI VIẾT ↓
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * POST 02 - SLIDE 1/4: Carousel Hook Cover (Deep Editorial Charcoal #141416)
 * "Tại sao người lúc nóng lúc lạnh lại khiến bạn lụy hơn người tử tế hết lòng?"
 */
const Post02Slide1Hook: React.FC<{ masthead: string }> = ({ masthead }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#141416",
      color: "#FAF6EE",
      padding: "74px 76px 68px 76px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxSizing: "border-box",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "relative", zIndex: 5 }}>
      <EditorialMasthead left={masthead} right="01 / 04" dark />

      <div
        style={{
          marginTop: 52,
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.20em",
          textTransform: "uppercase",
          color: "#D9B26F",
        }}
      >
        TÂM LÝ HỌC GẮN BÓ · PHẦN 1
      </div>

      <div
        style={{
          width: 48,
          height: 2.5,
          backgroundColor: "#D94933",
          marginTop: 22,
          marginBottom: 34,
        }}
      />

      <div
        style={{
          fontFamily: SERIF,
          fontSize: 66,
          fontWeight: 600,
          lineHeight: 1.18,
          letterSpacing: "-0.018em",
          color: "#FAF6EE",
        }}
      >
        Tại sao người lúc nóng
        <br />
        lúc lạnh lại khiến bạn
        <br />
        <span style={{ color: "#E8B968", fontStyle: "italic", whiteSpace: "nowrap" }}>
          lụy hơn
        </span>{" "}
        người tử tế hết lòng?
      </div>
    </div>

    {/* Minimalist Swiss editorial contrast motif: Steady vs Erratic Pulse */}
    <div
      style={{
        position: "relative",
        zIndex: 5,
        borderTop: "1px solid rgba(250, 246, 238, 0.14)",
        borderBottom: "1px solid rgba(250, 246, 238, 0.14)",
        padding: "32px 0",
      }}
    >
      <svg width="928" height="236" viewBox="0 0 928 236" style={{ display: "block" }}>
        {/* Top label cleanly clear of all wave peaks */}
        <text
          x="928"
          y="20"
          textAnchor="end"
          fill="#E8B968"
          fontFamily={SANS}
          fontSize="15.5"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          LÚC NÓNG LÚC LẠNH · KÍCH HOẠT VÒNG LẶP DOPAMINE
        </text>

        {/* Steady calm baseline */}
        <line
          x1="0"
          y1="146"
          x2="928"
          y2="146"
          stroke="rgba(148, 184, 178, 0.55)"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />

        {/* Erratic hot-and-cold emotional spike wave (bounds y: 54..174) */}
        <path
          d="M 0 146 L 110 146 L 146 66 L 182 170 L 310 170 L 348 52 L 386 168 L 548 168 L 584 74 L 622 174 L 760 174 L 800 58 L 842 150 L 928 150"
          fill="none"
          stroke="#D94933"
          strokeWidth="3.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="146" cy="66" r="6" fill="#E8B968" />
        <circle cx="348" cy="52" r="6" fill="#E8B968" />
        <circle cx="584" cy="74" r="6" fill="#E8B968" />
        <circle cx="800" cy="58" r="6" fill="#E8B968" />

        {/* Bottom label cleanly below the lowest trough */}
        <text
          x="0"
          y="220"
          fill="rgba(168, 200, 195, 0.88)"
          fontFamily={SANS}
          fontSize="15.5"
          fontWeight="500"
          letterSpacing="0.06em"
        >
          NGƯỜI TỬ TẾ · ỔN ĐỊNH, AN TOÀN, DỄ ĐOÁN
        </text>
      </svg>
    </div>

    {/* Bottom Editorial Hook Footer */}
    <div
      style={{
        position: "relative",
        zIndex: 5,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        gap: 32,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 23,
          fontWeight: 400,
          lineHeight: 1.5,
          color: "rgba(246, 241, 232, 0.82)",
          maxWidth: 670,
        }}
      >
        Câu trả lời không nằm ở việc bạn “yếu đuối” — mà ở cách não bộ phản ứng
        trước sự bất định.
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#E8B968",
          whiteSpace: "nowrap",
        }}
      >
        LƯỚT TIẾP →
      </div>
    </div>
  </AbsoluteFill>
);

/**
 * POST 02 - SLIDE 2/4: Minimalist Mechanism Diagram (Warm Cream Paper #F6F2E9)
 * "Cơ chế Phần thưởng ngắt quãng (Variable Ratio)"
 */
const Post02Slide2Mechanism: React.FC<{ masthead: string }> = ({ masthead }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#F6F2E9",
      color: "#181614",
      padding: "74px 76px 68px 76px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxSizing: "border-box",
      overflow: "hidden",
    }}
  >
    <EditorialPaperTexture />

    <div style={{ position: "relative", zIndex: 5 }}>
      <EditorialMasthead left={masthead} right="02 / 04" />

      <div
        style={{
          marginTop: 38,
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "#7A7367",
        }}
      >
        CƠ CHẾ THẦN KINH HỌC
      </div>

      <div
        style={{
          marginTop: 14,
          fontFamily: SERIF,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.18,
          letterSpacing: "-0.016em",
          color: "#171513",
        }}
      >
        Cơ chế Phần thưởng ngắt quãng
        <br />
        <span style={{ color: "#B83823", fontStyle: "italic" }}>
          (Variable Ratio Schedule)
        </span>
      </div>
    </div>

    {/* Clean Economist-style Dual Curve Diagram */}
    <div
      style={{
        position: "relative",
        zIndex: 5,
        borderTop: "1px solid #DDD6C8",
        borderBottom: "1px solid #DDD6C8",
        padding: "28px 0 26px 0",
      }}
    >
      {/* Legend Row */}
      <div
        style={{
          display: "flex",
          gap: 38,
          marginBottom: 18,
          fontFamily: SANS,
          fontSize: 17,
          fontWeight: 600,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#B83823" }}>
          <span
            style={{
              width: 24,
              height: 4,
              backgroundColor: "#B83823",
              display: "inline-block",
            }}
          />
          Phần thưởng ngẫu nhiên (Mập mờ / Máy slot)
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#2B5556" }}>
          <span
            style={{
              width: 24,
              height: 3,
              borderTop: "3px dashed #2B5556",
              display: "inline-block",
            }}
          />
          Phần thưởng ổn định (Tử tế, đều đặn)
        </div>
      </div>

      <svg width="928" height="405" viewBox="0 0 928 405" style={{ display: "block" }}>
        {/* Horizontal reference hairlines */}
        {[58, 146, 234, 322].map((y, idx) => (
          <line
            key={idx}
            x1="58"
            y1={y}
            x2="914"
            y2={y}
            stroke="#E3DCD0"
            strokeWidth="1.2"
          />
        ))}
        {/* Axes */}
        <line x1="58" y1="24" x2="58" y2="346" stroke="#26231F" strokeWidth="2" />
        <line x1="58" y1="346" x2="914" y2="346" stroke="#26231F" strokeWidth="2" />

        {/* Y-axis labels (generous left margin so 'Thấp' never clips) */}
        <text
          x="46"
          y="64"
          textAnchor="end"
          fill="#6E675C"
          fontFamily={SANS}
          fontSize="14.5"
          fontWeight="600"
        >
          Cao
        </text>
        <text
          x="46"
          y="238"
          textAnchor="end"
          fill="#6E675C"
          fontFamily={SANS}
          fontSize="14.5"
          fontWeight="600"
        >
          Vừa
        </text>
        <text
          x="46"
          y="328"
          textAnchor="end"
          fill="#6E675C"
          fontFamily={SANS}
          fontSize="14.5"
          fontWeight="600"
        >
          Thấp
        </text>

        {/* Steady Curve (Calm, predictable plateau) */}
        <path
          d="M 70 266 C 180 226 308 224 462 226 C 618 228 768 230 902 232"
          fill="none"
          stroke="#2B5556"
          strokeWidth="3.5"
          strokeDasharray="10 7"
        />

        {/* Variable Ratio Curve (Sharp anticipation spikes & drops — slot machine loop) */}
        <path
          d="M 70 294 C 122 292 158 112 196 112 C 234 112 252 296 308 296 C 374 296 414 68 456 68 C 498 68 528 286 598 286 C 664 286 702 46 746 46 C 790 46 828 254 902 248"
          fill="none"
          stroke="#B83823"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Peak markers & concise editorial callouts */}
        {[
          { x: 196, y: 112, label: "Tin nhắn ngọt bất ngờ" },
          { x: 456, y: 68, label: "Đột ngột ấm áp lại" },
          { x: 746, y: 46, label: "Cơn nghiện cảm xúc" },
        ].map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="7.5" fill="#F6F2E9" stroke="#B83823" strokeWidth="3.2" />
            <text
              x={p.x}
              y={p.y - 16}
              textAnchor="middle"
              fill="#1C1917"
              fontFamily={SANS}
              fontSize="15.5"
              fontWeight="700"
            >
              {p.label}
            </text>
          </g>
        ))}

        {/* Trough quiet annotation */}
        <text
          x="318"
          y="324"
          textAnchor="middle"
          fill="#7C7468"
          fontFamily={SANS}
          fontSize="14.5"
          fontWeight="500"
        >
          Im lặng · Hồi hộp chờ đợi
        </text>
        <text
          x="602"
          y="318"
          textAnchor="middle"
          fill="#7C7468"
          fontFamily={SANS}
          fontSize="14.5"
          fontWeight="500"
        >
          Lạnh nhạt · Tự nghi ngờ
        </text>

        {/* X-axis label */}
        <text
          x="914"
          y="386"
          textAnchor="end"
          fill="#6E675C"
          fontFamily={SANS}
          fontSize="15.5"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          THỜI GIAN TƯƠNG TÁC →
        </text>
        <text
          x="58"
          y="386"
          fill="#6E675C"
          fontFamily={SANS}
          fontSize="15.5"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          MỨC ĐỘ DOPAMINE &amp; SỰ CUỐN HÚT
        </text>
      </svg>
    </div>

    {/* Bottom 2-Column Editorial Comparison */}
    <div style={{ position: "relative", zIndex: 5 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 40,
          marginBottom: 28,
        }}
      >
        <div style={{ borderLeft: "3px solid #2B5556", paddingLeft: 20 }}>
          <div style={{ fontFamily: SANS, fontSize: 20, fontWeight: 700, color: "#1C1917" }}>
            Ổn định &amp; Tử tế
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: SANS,
              fontSize: 18.5,
              lineHeight: 1.5,
              color: "#575148",
            }}
          >
            Não dự đoán được sự quan tâm nên sinh cảm giác bình yên, không tạo cao
            trào hồi hộp.
          </div>
        </div>

        <div style={{ borderLeft: "3px solid #B83823", paddingLeft: 20 }}>
          <div style={{ fontFamily: SANS, fontSize: 20, fontWeight: 700, color: "#B83823" }}>
            Ngắt quãng &amp; Khó lường
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: SANS,
              fontSize: 18.5,
              lineHeight: 1.5,
              color: "#575148",
            }}
          >
            Chính sự không biết khi nào mới được đáp lại biến tình cảm thành một
            vòng lặp gây nghiện.
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid #D5CEC1",
          paddingTop: 18,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: SANS,
          fontSize: 15.5,
          color: "#7A7367",
        }}
      >
        <span>Cơ sở: Tâm lý học hành vi (Operant Conditioning)</span>
        <span style={{ fontWeight: 700, color: "#1C1917", letterSpacing: "0.08em" }}>
          TIẾP: THÍ NGHIỆM SKINNER →
        </span>
      </div>
    </div>
  </AbsoluteFill>
);

/**
 * POST 02 - SLIDE 3/4: Archival Portrait + Big Quote/Stat Layout (Deep Charcoal #141416)
 * "Thí nghiệm B.F. Skinner: Não bạn tiết Dopamine mạnh nhất lúc CHỜ ĐỢI, không phải lúc nhận được"
 */
const Post02Slide3Skinner: React.FC<{ masthead: string }> = ({ masthead }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#141416",
      color: "#FAF6EE",
      padding: "74px 76px 68px 76px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxSizing: "border-box",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "relative", zIndex: 5 }}>
      <EditorialMasthead left={masthead} right="03 / 04" dark />

      {/* Top Archival Portrait + Experiment Context */}
      <div
        style={{
          marginTop: 42,
          display: "flex",
          gap: 36,
          alignItems: "center",
          paddingBottom: 38,
          borderBottom: "1px solid rgba(250, 246, 238, 0.16)",
        }}
      >
        <div style={{ flexShrink: 0, width: 206 }}>
          <div
            style={{
              width: 206,
              height: 236,
              overflow: "hidden",
              border: "1px solid rgba(250, 246, 238, 0.24)",
              backgroundColor: "#202022",
            }}
          >
            <Img
              src={resolveMedia("art/experiments/bf_skinner.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 24%",
                filter: "grayscale(1) contrast(1.12)",
              }}
            />
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: SANS,
              fontSize: 13.5,
              color: "rgba(250, 246, 238, 0.56)",
              lineHeight: 1.35,
            }}
          >
            B.F. Skinner (1904–1990)
            <br />
            Đại học Harvard
          </div>
        </div>

        <div>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 15.5,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#E8B968",
            }}
          >
            THÍ NGHIỆM B.F. SKINNER · 1957
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: SANS,
              fontSize: 25,
              fontWeight: 500,
              lineHeight: 1.5,
              color: "rgba(250, 246, 238, 0.92)",
            }}
          >
            Trong thí nghiệm “Hộp Skinner”, nhóm chim bồ câu nhận thức ăn{" "}
            <span style={{ color: "#E8B968", fontWeight: 700 }}>ngẫu nhiên</span>{" "}
            mổ cần gạt liên tục gấp nhiều lần nhóm lần nào mổ cũng có hạt rơi ra.
          </div>
        </div>
      </div>
    </div>

    {/* Centerpiece Magazine Pull-Quote */}
    <div style={{ position: "relative", zIndex: 5, padding: "12px 0" }}>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 88,
          lineHeight: 0.6,
          color: "#D94933",
          marginBottom: 14,
        }}
      >
        “
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 54,
          fontWeight: 600,
          lineHeight: 1.24,
          letterSpacing: "-0.015em",
          color: "#FAF6EE",
        }}
      >
        Não bạn tiết Dopamine mạnh nhất lúc{" "}
        <span style={{ color: "#E8B968", fontStyle: "italic" }}>CHỜ ĐỢI</span>,
        không phải lúc nhận được.
      </div>
      <div
        style={{
          width: 64,
          height: 3,
          backgroundColor: "#D94933",
          marginTop: 32,
        }}
      />
    </div>

    {/* Bottom Editorial Insight & Citation */}
    <div style={{ position: "relative", zIndex: 5 }}>
      <div
        style={{
          backgroundColor: "#1D1E21",
          borderLeft: "3.5px solid #E8B968",
          padding: "26px 30px",
          marginBottom: 28,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 21,
            fontWeight: 400,
            lineHeight: 1.52,
            color: "rgba(250, 246, 238, 0.88)",
          }}
        >
          Mỗi lần họ im lặng cả ngày rồi bất ngờ nhắn một câu quan tâm, hệ thần
          kinh của bạn trải qua đúng cú sốc phần thưởng như khi kéo cần máy đánh
          bạc.
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid rgba(250, 246, 238, 0.14)",
          paddingTop: 18,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: SANS,
          fontSize: 15,
          color: "rgba(250, 246, 238, 0.56)",
        }}
      >
        <span>Nguồn: Ferster &amp; Skinner (1957) · Schedules of Reinforcement</span>
        <span style={{ fontWeight: 700, color: "#E8B968", letterSpacing: "0.08em" }}>
          CÁCH THOÁT BẪY →
        </span>
      </div>
    </div>
  </AbsoluteFill>
);

/**
 * POST 02 - SLIDE 4/4: Clean 3-Point Editorial Checklist + CTA (Warm Cream Paper #F6F2E9)
 * "Cách nhận diện & thoát bẫy mập mờ trong 3 câu hỏi"
 */
const Post02Slide4Checklist: React.FC<{ masthead: string }> = ({ masthead }) => {
  const questions = [
    {
      num: "01",
      title: "Bạn đang thương con người họ, hay nghiện cảm giác được họ đáp lại?",
      detail:
        "Nếu niềm vui trong ngày chỉ bật lên khi họ chịu trả lời tin nhắn, đó là phản xạ Dopamine — không phải sự gắn kết lành mạnh.",
    },
    {
      num: "02",
      title: "Họ có tử tế nhất quán khi không cần gì ở bạn không?",
      detail:
        "Tình cảm chân thành không thay đổi thất thường theo tâm trạng hay sự cô đơn lúc nửa đêm.",
    },
    {
      num: "03",
      title: "Nếu người bạn thân rơi vào đúng mối quan hệ này, bạn sẽ khuyên sao?",
      detail:
        "Đứng lùi lại một bước theo góc nhìn thứ ba giúp lý trí phá vỡ vòng lặp tự biện minh cho đối phương.",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F2E9",
        color: "#181614",
        padding: "74px 76px 68px 76px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <EditorialPaperTexture />

      <div style={{ position: "relative", zIndex: 5 }}>
        <EditorialMasthead left={masthead} right="04 / 04" />

        <div
          style={{
            marginTop: 36,
            fontFamily: SANS,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#7A7367",
          }}
        >
          BỘ LỌC TỈNH TÁO · ỨNG DỤNG THỰC TẾ
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: SERIF,
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: "-0.016em",
            color: "#171513",
          }}
        >
          Cách nhận diện &amp; thoát
          <br />
          bẫy mập mờ trong{" "}
          <span style={{ color: "#B83823", fontStyle: "italic" }}>3 câu hỏi</span>
        </div>
      </div>

      {/* 3-Point Spacious Editorial Checklist */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          borderTop: "1px solid #D8D0C2",
          margin: "12px 0",
        }}
      >
        {questions.map((q, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 30,
              padding: "30px 0",
              borderBottom: "1px solid #D8D0C2",
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontSize: 44,
                fontWeight: 700,
                lineHeight: 1,
                color: "#B83823",
                width: 66,
                flexShrink: 0,
                paddingTop: 4,
              }}
            >
              {q.num}
            </div>
            <div>
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 24.5,
                  fontWeight: 700,
                  lineHeight: 1.36,
                  color: "#181614",
                }}
              >
                {q.title}
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: SANS,
                  fontSize: 19.5,
                  fontWeight: 400,
                  lineHeight: 1.5,
                  color: "#5A5349",
                }}
              >
                {q.detail}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quiet Editorial Discussion CTA */}
      <div style={{ position: "relative", zIndex: 5 }}>
        <div
          style={{
            backgroundColor: "#EAE3D5",
            borderLeft: "4px solid #1C1917",
            padding: "24px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontSize: 20.5,
              fontWeight: 500,
              lineHeight: 1.44,
              color: "#1B1917",
            }}
          >
            Bạn từng tự hỏi câu nào trong 3 câu trên để bước ra khỏi một mối quan
            hệ mập mờ chưa? Chia sẻ dưới bình luận nhé.
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: SANS,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#7A7367",
          }}
        >
          <span>{masthead}</span>
          <span style={{ color: "#B83823" }}>LƯU BÀI ĐỂ ĐỌC LẠI</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * POST 03: Single Real-Photo Editorial Quote Card (Full-bleed 4:5 Photography)
 * Hiệu ứng Phubbing — Przybylski & Weinstein (2013)
 */
const Post03PhubbingPhotoCard: React.FC<{
  masthead: string;
  photoSrc?: string;
}> = ({ masthead, photoSrc }) => {
  const imgUrl = resolveMedia(photoSrc ?? "art/experiments/cafe_smartphone_coffee.jpg");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0C0B",
        color: "#FAF6EE",
        overflow: "hidden",
      }}
    >
      {/* Full-bleed crisp real café smartphone photograph */}
      <Img
        src={imgUrl}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "36% 24%",
          filter: "contrast(1.10) saturate(0.84) brightness(0.86)",
        }}
      />

      {/* Feather-soft top & bottom editorial scrims — preserves natural lighting over coffee & phone */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(12,10,9,0.52) 0%, rgba(12,10,9,0.08) 20%, rgba(12,10,9,0.04) 44%, rgba(11,10,9,0.62) 64%, rgba(10,9,8,0.92) 84%, rgba(9,8,7,0.98) 100%)",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />

      {/* Whisper-quiet top masthead (no boxes, no borders) */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 72,
          right: 72,
          zIndex: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.20em",
          textTransform: "uppercase",
          color: "rgba(250, 246, 238, 0.84)",
          textShadow: "0 2px 12px rgba(0, 0, 0, 0.72)",
        }}
      >
        <span>{masthead}</span>
        <span style={{ color: "#E8C98A" }}>HIỆU ỨNG PHUBBING</span>
      </div>

      {/* Bottom Editorial Quote Overlay — Zero boxes, zero HUD, pure documentary print feel */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 68,
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: 48,
            height: 2.5,
            backgroundColor: "#D94933",
            marginBottom: 24,
          }}
        />

        <div
          style={{
            fontFamily: SERIF,
            fontSize: 47,
            fontWeight: 600,
            lineHeight: 1.26,
            letterSpacing: "-0.012em",
            color: "#FAF6EE",
            textShadow: "0 6px 26px rgba(0, 0, 0, 0.72)",
          }}
        >
          “Chỉ cần đặt chiếc điện thoại trên bàn ăn — ngay cả khi không cầm lên
          — cũng đủ làm{" "}
          <span style={{ color: "#E8C98A", fontStyle: "italic" }}>
            giảm sự đồng cảm
          </span>{" "}
          và chiều sâu của cuộc trò chuyện.”
        </div>

        <div
          style={{
            marginTop: 24,
            fontFamily: SANS,
            fontSize: 21,
            fontWeight: 600,
            color: "#E8C98A",
            letterSpacing: "0.02em",
          }}
        >
          Przybylski &amp; Weinstein (2013) · Journal of Social and Personal Relationships
        </div>

        <div
          style={{
            marginTop: 12,
            fontFamily: SANS,
            fontSize: 20,
            fontWeight: 400,
            lineHeight: 1.5,
            color: "rgba(246, 241, 232, 0.80)",
            maxWidth: 860,
          }}
        >
          Sự hiện diện của màn hình âm thầm nhắc đối phương rằng sự chú ý của
          bạn luôn có thể bị kéo đi bất cứ lúc nào.
        </div>

        <div
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTop: "1px solid rgba(250, 246, 238, 0.18)",
            display: "flex",
            justifyContent: "space-between",
            fontFamily: SANS,
            fontSize: 14.5,
            color: "rgba(235, 226, 210, 0.56)",
          }}
        >
          <span>Tâm lý học giao tiếp · Bò Học Tâm Lý</span>
          <span>Ảnh tư liệu · CC0</span>
        </div>
      </div>

      <PhotoCardGrain opacity={0.05} />
    </AbsoluteFill>
  );
};

/**
 * Magazine-grade 4:5 (1080x1350) Vietnamese Facebook Editorial Card (`FacebookCard4x5`)
 * Inspired by The New Yorker, Economist Espresso & Spiderum editorial typography.
 */
export const FacebookCarouselCard: React.FC<FacebookCarouselCardProps> = ({
  preset = "post01-cover",
  masthead = "BÒ HỌC TÂM LÝ",
  photoSrc,
}) => {
  switch (preset) {
    case "post02-slide1-hook":
      return <Post02Slide1Hook masthead={masthead} />;
    case "post02-slide2-co-che":
      return <Post02Slide2Mechanism masthead={masthead} />;
    case "post02-slide3-so-lieu":
      return <Post02Slide3Skinner masthead={masthead} />;
    case "post02-slide4-chot":
      return <Post02Slide4Checklist masthead={masthead} />;
    case "post03-phubbing":
      return <Post03PhubbingPhotoCard masthead={masthead} photoSrc={photoSrc} />;
    case "post01-cover":
    default:
      return <Post01CoverCard masthead={masthead} />;
  }
};
