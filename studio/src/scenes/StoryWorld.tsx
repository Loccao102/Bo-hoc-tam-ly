import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { PaperNote, SectionHeadline } from "../components/PaperElements";
import { FONT_FAMILY, PALETTE, THEMES } from "../theme";
import { AlignedBeat, OutfitId, ThemeId } from "../types";

export const StoryWorld: React.FC<{
  beat: AlignedBeat;
  theme: ThemeId;
  outfit: OutfitId;
  mouthOpen: number;
}> = ({ beat, theme, outfit, mouthOpen }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const th = THEMES[theme];
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const props = beat.sceneProps || {};
  const world = props.world || "choice_overload_scroll";

  const renderWorldSvg = () => {
    // 1. Tập 08: Choice Overload (Netflix endless posters + Shopee 99+ tabs + Brain Frozen)
    if (world === "choice_overload_scroll") {
      const scrollY = (frame * 2.2) % 60;
      const clockAngle = frame * 4;
      const pulse = 0.85 + 0.15 * Math.sin(frame * 0.25);
      return (
        <svg width="880" height="390" viewBox="0 0 880 390">
          {/* Left card: Netflix / Shopping Infinite Grid */}
          <g transform="translate(22, 16)">
            <rect
              x="0"
              y="0"
              width="405"
              height="282"
              rx="12"
              fill="#1E232B"
              stroke={PALETTE.ink}
              strokeWidth="4"
              filter="url(#scribble-soft)"
            />
            <text x="20" y="34" fill="#FCFBF7" fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
              NETFLIX · SHOPEE · HẸN HÒ
            </text>
            <rect x="295" y="14" width="94" height="28" rx="6" fill={PALETTE.coral} />
            <text x="342" y="33" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              999+ MỤC
            </text>

            {/* Scrolling grid of tiny options */}
            <clipPath id="grid-clip">
              <rect x="16" y="50" width="373" height="172" rx="6" />
            </clipPath>
            <g clipPath="url(#grid-clip)">
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2, 3].map((col) => {
                  const colors = ["#E46958", "#EAB83A", "#469497", "#7D6EE0", "#5B8E6D"];
                  const c = colors[(row * 3 + col) % colors.length];
                  const yy = 54 + row * 60 - scrollY;
                  return (
                    <g key={`${row}-${col}`} transform={`translate(${22 + col * 91}, ${yy})`}>
                      <rect
                        width="81"
                        height="50"
                        rx="6"
                        fill={c}
                        opacity={0.86}
                        stroke="#111"
                        strokeWidth="2"
                      />
                      <rect x="8" y="33" width="48" height="7" rx="3" fill="rgba(255,255,255,0.6)" />
                    </g>
                  );
                })
              )}
            </g>
            {/* Bottom warning pill */}
            <rect x="20" y="232" width="365" height="36" rx="8" fill="#F2BE36" stroke="#111" strokeWidth="2.5" />
            <text x="202" y="256" textAnchor="middle" fill="#1E1E1E" fontFamily={FONT_FAMILY} fontSize="17" fontWeight="800">
              “Lướt 30 phút... xong tắt app đi ngủ!”
            </text>
          </g>

          {/* Right card: Overheated Decision Brain */}
          <g transform="translate(453, 16)">
            <rect
              x="0"
              y="0"
              width="405"
              height="282"
              rx="12"
              fill="#FAF4E6"
              stroke={PALETTE.ink}
              strokeWidth="4"
              filter="url(#scribble-soft)"
            />
            <text x="20" y="34" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
              NÃO BỘ QUÁ TẢI
            </text>
            <rect x="285" y="14" width="104" height="28" rx="6" fill="#2C7A7B" />
            <text x="337" y="33" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              ĐƠ CỨNG!
            </text>

            {/* Spinner clock + tangled arrows */}
            <g transform="translate(125, 140)">
              <circle cx="0" cy="0" r="54" fill="#FFF" stroke={PALETTE.ink} strokeWidth="4" />
              <line
                x1="0"
                y1="0"
                x2={Math.cos((clockAngle * Math.PI) / 180) * 34}
                y2={Math.sin((clockAngle * Math.PI) / 180) * 34}
                stroke={PALETTE.coral}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line x1="0" y1="0" x2="0" y2="-24" stroke={PALETTE.ink} strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="5" fill={PALETTE.ink} />
              <text x="0" y="76" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
                30 PHÚT TRÔI QUA
              </text>
            </g>

            {/* Tangled choices icon */}
            <g transform="translate(292, 138) scale(1.05)" opacity={pulse}>
              <path
                d="M -40 -26 C -15 -45 25 -42 36 -18 C 46 6 22 26 2 18 C -18 10 -10 -12 8 -8 C 22 -4 14 28 -18 32"
                fill="none"
                stroke={PALETTE.coral}
                strokeWidth="5"
                strokeLinecap="round"
                filter="url(#scribble-boil)"
              />
              <text x="0" y="-42" textAnchor="middle" fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontSize="22" fontWeight="800">
                ? ? ?
              </text>
              <text x="0" y="64" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="700">
                SO SÁNH MÃI KHÔNG CHỐT
              </text>
            </g>

            <rect x="20" y="232" width="365" height="36" rx="8" fill={PALETTE.coral} stroke="#111" strokeWidth="2.5" />
            <text x="202" y="256" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="17" fontWeight="800">
              “Chọn cái này... nhỡ cái kia ngon hơn?”
            </text>
          </g>

          {/* Bottom red ribbon subNote */}
          <rect x="74" y="320" width="732" height="50" rx="10" fill={PALETTE.sketchRed} stroke={PALETTE.ink} strokeWidth="3.2" />
          <text x="440" y="352" textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_FAMILY} fontSize="21" fontWeight="800">
            {props.subNote || "CÀNG NHIỀU LỰA CHỌN — NÃO CÀNG TÊ LIỆT!"}
          </text>
        </svg>
      );
    }

    // 2. Tập 09: Skinner Loop (Slot Machine Scroll + Blind Box + Hot/Cold Chat)
    if (world === "skinner_tiktok_loop") {
      const thumbY = Math.sin(frame * 0.35) * 14;
      const slotSpin = Math.floor(frame / 4) % 3;
      const symbols = ["★", "♥", "?", "⚡"];
      const boxShake = Math.sin(frame * 0.7) * 4;
      return (
        <svg width="880" height="390" viewBox="0 0 880 390">
          {/* Panel 1: Endless Scroll / Slot machine */}
          <g transform="translate(18, 16)">
            <rect x="0" y="0" width="268" height="282" rx="12" fill="#1C222D" stroke={PALETTE.ink} strokeWidth="4" />
            <text x="134" y="34" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
              VUỐT TIKTOK / REELS
            </text>
            {/* Slot reels inside phone */}
            <rect x="44" y="54" width="180" height="148" rx="14" fill="#2A3242" stroke="#F2B830" strokeWidth="3.5" />
            {[0, 1, 2].map((r) => (
              <g key={r} transform={`translate(${58 + r * 54}, 88)`}>
                <rect width="44" height="72" rx="6" fill="#FCFBF7" stroke="#111" strokeWidth="2.5" />
                <text
                  x="22"
                  y="48"
                  textAnchor="middle"
                  fill={r === 1 ? PALETTE.coral : PALETTE.ink}
                  fontFamily={FONT_FAMILY}
                  fontSize="32"
                  fontWeight="800"
                >
                  {symbols[(slotSpin + r) % symbols.length]}
                </text>
              </g>
            ))}
            {/* Up swipe arrow */}
            <g transform={`translate(134, ${234 + thumbY * 0.4})`}>
              <rect x="-98" y="-18" width="196" height="36" rx="8" fill="#F2BE36" stroke="#111" strokeWidth="2.4" />
              <text x="0" y="6" textAnchor="middle" fill="#111" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
                ↑ Kéo nữa biết đâu cuốn!
              </text>
            </g>
          </g>

          {/* Panel 2: Blind Box Mystery */}
          <g transform="translate(306, 16)">
            <rect x="0" y="0" width="268" height="282" rx="12" fill="#214E3D" stroke={PALETTE.ink} strokeWidth="4" />
            <text x="134" y="34" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
              XÉ TÚI MÙ / BLIND BOX
            </text>
            {/* Shaking Mystery Box */}
            <g transform={`translate(134, 134) rotate(${boxShake})`}>
              <rect x="-52" y="-44" width="104" height="92" rx="10" fill="#F3C144" stroke={PALETTE.ink} strokeWidth="4" />
              <rect x="-58" y="-56" width="116" height="24" rx="6" fill="#D45243" stroke={PALETTE.ink} strokeWidth="3.5" />
              <text x="0" y="22" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="50" fontWeight="800">
                ?
              </text>
            </g>
            <rect x="24" y="224" width="220" height="38" rx="8" fill={PALETTE.coral} stroke="#111" strokeWidth="2.4" />
            <text x="134" y="249" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              “Hộp này chắc ra Secret!”
            </text>
          </g>

          {/* Panel 3: Hot & Cold Situationship */}
          <g transform="translate(594, 16)">
            <rect x="0" y="0" width="268" height="282" rx="12" fill="#2A1F2D" stroke={PALETTE.ink} strokeWidth="4" />
            <text x="134" y="34" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
              TÌNH YÊU LÚC NÓNG LẠNH
            </text>
            {/* Chat bubbles */}
            <rect x="22" y="58" width="196" height="44" rx="12" fill="#E96D7B" stroke="#111" strokeWidth="2.5" />
            <text x="36" y="86" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Thứ 2: “Nhớ cậu quá ♥”
            </text>
            <rect x="46" y="116" width="200" height="40" rx="12" fill="#4B5263" stroke="#111" strokeWidth="2.5" />
            <text x="60" y="142" fill="#D5D8E0" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="700">
              Thứ 3–5: Đã xem · Im bặt...
            </text>
            <rect x="22" y="168" width="196" height="40" rx="12" fill="#E96D7B" stroke="#111" strokeWidth="2.5" />
            <text x="36" y="194" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Thứ 6: “Ngủ chưa nè? 😊”
            </text>
            <rect x="24" y="224" width="220" height="38" rx="8" fill="#5A4AE3" stroke="#111" strokeWidth="2.4" />
            <text x="134" y="249" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Càng bất định → Càng nghiện!
            </text>
          </g>

          {/* Bottom subNote */}
          <rect x="64" y="320" width="752" height="50" rx="10" fill={PALETTE.sketchRed} stroke={PALETTE.ink} strokeWidth="3.2" />
          <text x="440" y="352" textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
            {props.subNote || "PHẦN THƯỞNG BẤT ĐỊNH: ĐÒN KHÓA DOPAMINE MẠNH NHẤT!"}
          </text>
        </svg>
      );
    }

    // 3. Tập 10: Social Stage vs Backstage (Curated Highlight Reel vs Messy Reality)
    const heartPop = 1 + 0.08 * Math.sin(frame * 0.25);
    return (
      <svg width="880" height="390" viewBox="0 0 880 390">
        {/* Left: Highlight Reel of Everyone Else */}
        <g transform="translate(22, 16)">
          <rect x="0" y="0" width="405" height="282" rx="12" fill="#FCFBF7" stroke={PALETTE.ink} strokeWidth="4" />
          <rect x="0" y="0" width="405" height="46" rx="10" fill="#2C7A7B" stroke={PALETTE.ink} strokeWidth="3" />
          <text x="202" y="30" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
            SÂN KHẤU CỦA NGƯỜI KHÁC (MẠNG XÃ HỘI)
          </text>

          {/* 3 polished social cards */}
          <g transform="translate(20, 62)">
            <rect width="365" height="48" rx="8" fill="#FFF4D6" stroke={PALETTE.ink} strokeWidth="2.5" />
            <text x="16" y="31" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="17" fontWeight="800">
              ★ Bạn A: “24 tuổi tậu xe & nhà mới!”
            </text>
          </g>
          <g transform="translate(20, 120)">
            <rect width="365" height="48" rx="8" fill="#E3F4F1" stroke={PALETTE.ink} strokeWidth="2.5" />
            <text x="16" y="31" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="17" fontWeight="800">
              ✈ Bạn B: “Check-in Thụy Sĩ chill quá~”
            </text>
          </g>
          <g transform="translate(20, 178)">
            <rect width="365" height="48" rx="8" fill="#FCE4E1" stroke={PALETTE.ink} strokeWidth="2.5" />
            <text x="16" y="31" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="17" fontWeight="800">
              ♥ Bạn C: “Offer lương 9 chữ số!”
            </text>
          </g>
          <g transform={`translate(345, 250) scale(${heartPop})`}>
            <text x="0" y="6" textAnchor="middle" fill={PALETTE.coral} fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
              ♥ 2,4K
            </text>
          </g>
          <text x="22" y="258" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">
            100% ĐÃ CHỈNH SÁNG & CHỌN LỌC
          </text>
        </g>

        {/* Right: Your Backstage Reality */}
        <g transform="translate(453, 16)">
          <rect x="0" y="0" width="405" height="282" rx="12" fill="#23252C" stroke={PALETTE.ink} strokeWidth="4" />
          <rect x="0" y="0" width="405" height="46" rx="10" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="3" />
          <text x="202" y="30" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
            HẬU TRƯỜNG CỦA BẠN (23:45 ĐÊM)
          </text>

          {/* Tired figure + phone glow + noodle bowl */}
          <g transform="translate(115, 145)">
            <circle cx="0" cy="-26" r="30" fill="#F2E9D8" stroke="#111" strokeWidth="3.5" />
            <circle cx="-10" cy="-30" r="3.5" fill="#111" />
            <circle cx="10" cy="-30" r="3.5" fill="#111" />
            <path d="M -12 -14 Q 0 -22 12 -14" fill="none" stroke="#111" strokeWidth="3" />
            <rect x="-28" y="8" width="56" height="44" rx="12" fill="#5B697C" stroke="#111" strokeWidth="3.5" />
            <rect x="26" y="-8" width="24" height="40" rx="5" fill="#9BD3F5" stroke="#111" strokeWidth="2.8" />
          </g>
          <g transform="translate(205, 86)">
            <rect width="178" height="44" rx="8" fill="#353945" stroke="#8F96A8" strokeWidth="2" />
            <text x="12" y="28" fill="#F2F4F8" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="700">
              “Deadline chồng chất...”
            </text>
            <rect y="58" width="178" height="44" rx="8" fill="#353945" stroke="#8F96A8" strokeWidth="2" />
            <text x="12" y="86" fill="#F2F4F8" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="700">
              “Tài khoản còn 300k...”
            </text>
          </g>
          <rect x="20" y="232" width="365" height="36" rx="8" fill="#F2BE36" stroke="#111" strokeWidth="2.5" />
          <text x="202" y="256" textAnchor="middle" fill="#111" fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">
            “Sao ai cũng ổn, mỗi mình chật vật?”
          </text>
        </g>

        <rect x="64" y="320" width="752" height="50" rx="10" fill={PALETTE.sketchRed} stroke={PALETTE.ink} strokeWidth="3.2" />
        <text x="440" y="352" textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
          {props.subNote || "SO SÁNH HẬU TRƯỜNG MÌNH VỚI PHÒNG TRƯNG BÀY THIÊN HẠ!"}
        </text>
      </svg>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        top: 190,
        left: 0,
        right: 0,
        bottom: 520,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <SectionHeadline headline={beat.headline} accentColor={th.accent} />

      <div
        style={{
          marginTop: 54,
          width: 960,
          transform: `translateY(${(1 - enter) * 26}px) scale(${0.96 + 0.04 * enter})`,
          opacity: enter,
        }}
      >
        <PaperNote kraft pinStyle="tape" rotateDeg={-0.7} style={{ padding: "26px 36px 24px 36px" }}>
          {renderWorldSvg()}
        </PaperNote>
      </div>

      <div style={{ marginTop: 22 }}>
        <BullHost
          mood={beat.mood}
          pose={beat.pose}
          prop={beat.prop}
          outfit={outfit}
          lookAt={beat.lookAt}
          mouthOpen={mouthOpen}
          scale={1.08}
        />
      </div>
    </div>
  );
};
