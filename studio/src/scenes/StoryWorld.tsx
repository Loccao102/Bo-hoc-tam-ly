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
    // 00. Modern Digital Psych Hook: Same Coffee Table, Two Completely Different Algorithmic Universes!
    if (world === "coffee_two_universes") {
      const steam = Math.sin(frame * 0.2) * 3;
      const popL = interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const popR = interpolate(frame, [14, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <svg width="880" height="392" viewBox="0 0 880 392">
          {/* Left Universe (Coral / Anti-A) */}
          <g transform="translate(18, 14)">
            <rect x="0" y="0" width="406" height="288" rx="10" fill="#FDF2EE" stroke={PALETTE.ink} strokeWidth="3.6" />
            {/* Diagonal coral crayon hatching accents in corner */}
            <path d="M 10 26 L 34 6 M 10 44 L 52 6 M 10 62 L 68 6" stroke="#E8A297" strokeWidth="2.4" strokeLinecap="round" opacity={0.65} />
            <text x="203" y="34" textAnchor="middle" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
              BẢNG TIN CỦA BẠN
            </text>
            {/* Stick figure 1 */}
            <g transform="translate(92, 168)">
              <circle cx="0" cy="-42" r="23" fill="#FCFBF7" stroke={PALETTE.ink} strokeWidth="3.6" />
              <path d="M -9 -46 L -3 -43 M 9 -46 L 3 -43" stroke={PALETTE.ink} strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="-6" cy="-38" r="2.8" fill={PALETTE.ink} />
              <circle cx="6" cy="-38" r="2.8" fill={PALETTE.ink} />
              <path d="M -8 -28 Q 0 -33 8 -28" fill="none" stroke={PALETTE.ink} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M 0 -19 L -2 40 M -2 4 L 34 10 L 48 -4 M -2 40 L -18 82 M -2 40 L 18 82" fill="none" stroke={PALETTE.ink} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="44" y="-32" width="30" height="52" rx="5" fill="#FBE0DA" stroke={PALETTE.ink} strokeWidth="3" />
              <text x="59" y="-1" textAnchor="middle" fill={PALETTE.sketchRed} fontSize="18" fontWeight="800">!</text>
            </g>
            {/* Angry echo cards */}
            <g transform={`translate(182, 58) scale(${0.86 + 0.14 * popL})`} opacity={popL}>
              <rect width="206" height="58" rx="8" fill="#FCE0D9" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="25" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">“90% chửi nhân vật A!”</text>
              <text x="14" y="46" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">12,4K phẫn nộ · Top bình luận</text>
            </g>
            <g transform={`translate(182, 130) scale(${0.86 + 0.14 * popL})`} opacity={popL}>
              <rect width="206" height="58" rx="8" fill="#FCE0D9" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="25" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">“Không thể bênh nổi!”</text>
              <text x="14" y="46" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">Ai cũng nghĩ giống bạn!</text>
            </g>
            <rect x="182" y="206" width="206" height="36" rx="7" fill={PALETTE.sketchRed} />
            <text x="285" y="230" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              VŨ TRỤ A: TOÀN PHÊ PHÁN
            </text>
          </g>

          {/* Center Coffee Table Divider */}
          <g transform="translate(440, 154)">
            <circle cx="0" cy="0" r="30" fill="#FCF8EE" stroke={PALETTE.ink} strokeWidth="3.4" />
            {/* Tiny steaming coffee cup */}
            <rect x="-11" y="-5" width="20" height="18" rx="3" fill="#E9B236" stroke={PALETTE.ink} strokeWidth="2.6" />
            <path d="M 9 -2 Q 16 -2 16 4 Q 16 10 9 10" fill="none" stroke={PALETTE.ink} strokeWidth="2.4" />
            <path d={`M -5 -12 Q ${-2 + steam * 0.5} -18 -5 -22 M 3 -12 Q ${6 - steam * 0.5} -18 3 -22`} fill="none" stroke={PALETTE.inkSoft} strokeWidth="2.2" strokeLinecap="round" />
            <text x="0" y="50" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="14" fontWeight="800">
              NGỒI CẠNH
            </text>
            <text x="0" y="68" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="14" fontWeight="800">
              NHAU!
            </text>
          </g>

          {/* Right Universe (Teal / Pro-A) */}
          <g transform="translate(456, 14)">
            <rect x="0" y="0" width="406" height="288" rx="10" fill="#EFF7F6" stroke={PALETTE.ink} strokeWidth="3.6" />
            <path d="M 338 6 L 396 62 M 356 6 L 396 44 M 374 6 L 396 26" stroke="#96C5C8" strokeWidth="2.4" strokeLinecap="round" opacity={0.65} />
            <text x="203" y="34" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="19" fontWeight="800">
              BẢNG TIN ĐỨA BẠN BÊN CẠNH
            </text>
            {/* Stick figure 2 */}
            <g transform="translate(314, 168)">
              <circle cx="0" cy="-42" r="23" fill="#FCFBF7" stroke={PALETTE.ink} strokeWidth="3.6" />
              <circle cx="-6" cy="-42" r="2.8" fill={PALETTE.ink} />
              <circle cx="6" cy="-42" r="2.8" fill={PALETTE.ink} />
              <path d="M -8 -31 Q 0 -24 8 -31" fill="none" stroke={PALETTE.ink} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M 0 -19 L 2 40 M 2 4 L -34 10 L -48 -4 M 2 40 L -18 82 M 2 40 L 18 82" fill="none" stroke={PALETTE.ink} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="-74" y="-32" width="30" height="52" rx="5" fill="#D5ECEE" stroke={PALETTE.ink} strokeWidth="3" />
              <text x="-59" y="-1" textAnchor="middle" fill={PALETTE.teal} fontSize="18" fontWeight="800">♥</text>
            </g>
            {/* Supportive echo cards */}
            <g transform={`translate(18, 58) scale(${0.86 + 0.14 * popR})`} opacity={popR}>
              <rect width="206" height="58" rx="8" fill="#D9EFEF" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="25" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">“90% bênh vực A!”</text>
              <text x="14" y="46" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">15K thả tim · “A bị oan!”</text>
            </g>
            <g transform={`translate(18, 130) scale(${0.86 + 0.14 * popR})`} opacity={popR}>
              <rect width="206" height="58" rx="8" fill="#D9EFEF" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="25" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">“Cả mạng đều thương A”</text>
              <text x="14" y="46" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">Bình luận 100% cùng phe</text>
            </g>
            <rect x="18" y="206" width="206" height="36" rx="7" fill={PALETTE.teal} />
            <text x="121" y="230" textAnchor="middle" fill="#FFF" fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              VŨ TRỤ B: TOÀN BÊNH VỰC
            </text>
          </g>

          {/* Bottom Taped Summary Ribbon */}
          <rect x="44" y="320" width="792" height="52" rx="9" fill={PALETTE.mustard} stroke={PALETTE.ink} strokeWidth="3.2" />
          <text x="440" y="353" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
            {props.subNote || "CÙNG 1 VỤ VIỆC — NHƯNG HAI BẢNG TIN LÀ HAI THẾ GIỚI TRÁI NGƯỢC!"}
          </text>
        </svg>
      );
    }

    // 0A. Modern Digital Psych: Echo Chamber Feed (scrolling phone builds a paper wall of matching likes!)
    if (world === "echo_chamber_feed") {
      const wave = (frame * 2.2) % 76;
      const heartPulse = 1 + 0.1 * Math.sin(frame * 0.28);
      const cardPop1 = interpolate(frame, [6, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const cardPop2 = interpolate(frame, [16, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const cardPop3 = interpolate(frame, [26, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const bounceX = Math.sin(frame * 0.18) * 8;
      return (
        <svg width="880" height="392" viewBox="0 0 880 392">
          {/* Left Zine Sketch Panel: Stick-figure scrolling & building paper wall */}
          <g transform="translate(18, 14)">
            <rect
              x="0"
              y="0"
              width="412"
              height="286"
              rx="10"
              fill="#FAF5EA"
              stroke={PALETTE.ink}
              strokeWidth="3.6"
            />
            <text x="18" y="34" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
              1. BẠN DỪNG LẠI 3 GIÂY & THẢ TIM
            </text>

            {/* Cute hand-drawn boiling-ink stick figure holding smartphone */}
            <g transform="translate(96, 152)">
              <circle cx="0" cy="-42" r="24" fill="#FCFBF7" stroke={PALETTE.ink} strokeWidth="3.8" />
              {/* Eyes glancing right at phone */}
              <circle cx="5" cy="-45" r="3.2" fill={PALETTE.ink} />
              <circle cx="15" cy="-45" r="3.2" fill={PALETTE.ink} />
              <path d="M 2 -32 Q 10 -27 16 -33" fill="none" stroke={PALETTE.ink} strokeWidth="3" strokeLinecap="round" />
              {/* Body + arms holding phone */}
              <path d="M 0 -18 L -4 44" stroke={PALETTE.ink} strokeWidth="4.2" strokeLinecap="round" />
              <path d="M -2 0 L 34 8 L 52 -6" fill="none" stroke={PALETTE.ink} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M -4 44 L -22 86 M -4 44 L 18 86" stroke={PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
              {/* Glowing phone */}
              <rect x="48" y="-34" width="32" height="54" rx="5" fill="#DCEFF5" stroke={PALETTE.ink} strokeWidth="3.2" />
              <line x1="56" y1="-20" x2="72" y2="-20" stroke={PALETTE.coral} strokeWidth="3" />
              <line x1="56" y1="-10" x2="70" y2="-10" stroke={PALETTE.teal} strokeWidth="3" />
              <g transform={`translate(64, -46) scale(${heartPulse})`}>
                <text x="0" y="0" textAnchor="middle" fill={PALETTE.coral} fontSize="22" fontWeight="800">♥</text>
              </g>
            </g>

            {/* Stacked echoing feed cards building a wall right next to user */}
            <g transform={`translate(194, 58) scale(${0.85 + 0.15 * cardPop1})`} opacity={cardPop1}>
              <rect width="198" height="52" rx="8" fill="#FCE2DC" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="24" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">♥ “Chuẩn không cần chỉnh!”</text>
              <text x="14" y="43" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">Gợi ý giống hệt ý bạn</text>
            </g>
            <g transform={`translate(194, 122) scale(${0.85 + 0.15 * cardPop2})`} opacity={cardPop2}>
              <rect width="198" height="52" rx="8" fill="#FCE2DC" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="24" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">♥ “Ai cũng đồng ý thế!”</text>
              <text x="14" y="43" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">Lặp lại lần thứ 24</text>
            </g>
            <g transform={`translate(194, 186) scale(${0.85 + 0.15 * cardPop3})`} opacity={cardPop3}>
              <rect width="198" height="52" rx="8" fill="#FCE2DC" stroke={PALETTE.ink} strokeWidth="2.8" />
              <text x="14" y="24" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">♥ “Chân lý 100% rồi!”</text>
              <text x="14" y="43" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="13" fontWeight="700">Thuật toán đẩy tiếp →</text>
            </g>
            <text x="206" y="268" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Feed biến thành tấm gương phản chiếu chính bạn
            </text>
          </g>

          {/* Right Zine Sketch Panel: Echo Chamber Wall bouncing sound waves inside */}
          <g transform="translate(450, 14)">
            <rect
              x="0"
              y="0"
              width="412"
              height="286"
              rx="10"
              fill="#FAF5EA"
              stroke={PALETTE.ink}
              strokeWidth="3.6"
            />
            <text x="18" y="34" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
              2. BUỒNG VANG (ECHO CHAMBER)
            </text>

            {/* Thick pencil-drawn chamber dome enclosing echoing sound waves */}
            <g transform="translate(155, 160)">
              <circle
                cx="0"
                cy="0"
                r="88"
                fill="#FCE8DF"
                stroke={PALETTE.ink}
                strokeWidth="5"
                strokeDasharray="16 6"
              />
              {/* Animated concentric echo ripples */}
              <circle cx="0" cy="0" r={18 + wave * 0.72} fill="none" stroke={PALETTE.coral} strokeWidth="3.2" opacity={Math.max(0.15, 1 - wave / 76)} />
              <circle cx="0" cy="0" r={18 + ((wave + 38) % 76) * 0.72} fill="none" stroke={PALETTE.coral} strokeWidth="3.2" opacity={Math.max(0.15, 1 - ((wave + 38) % 76) / 76)} />
              <circle cx="0" cy="0" r="22" fill="#FFFDF7" stroke={PALETTE.ink} strokeWidth="3.2" />
              <text x="0" y="6" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
                BẠN
              </text>
              <text x="0" y="-44" textAnchor="middle" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="14" fontWeight="800">
                “Đúng! Đúng!”
              </text>
              <text x="0" y="58" textAnchor="middle" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="14" fontWeight="800">
                “Chuẩn luôn!”
              </text>
            </g>

            {/* Outside opposing opinion bouncing off the chamber wall */}
            <g transform={`translate(${322 + bounceX}, 136)`}>
              <rect x="-56" y="-26" width="124" height="52" rx="8" fill="#E3F0EE" stroke={PALETTE.teal} strokeWidth="2.6" strokeDasharray="5 4" />
              <text x="6" y="-4" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="14" fontWeight="800">Góc nhìn khác</text>
              <text x="6" y="15" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="12" fontWeight="700">Bị bật ra ngoài ✕</text>
            </g>
            <path d="M 264 136 L 245 136 M 252 128 L 244 136 L 252 144" fill="none" stroke={PALETTE.teal} strokeWidth="3.2" strokeLinecap="round" />

            <text x="206" y="268" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              Càng nghe lặp lại → Não càng tưởng là sự thật!
            </text>
          </g>

          {/* Bottom Taped Ribbon Summary */}
          <rect
            x="44"
            y="320"
            width="792"
            height="52"
            rx="9"
            fill={PALETTE.mustard}
            stroke={PALETTE.ink}
            strokeWidth="3.2"
          />
          <text x="440" y="353" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
            {props.subNote || "MẠNG XÃ HỘI KHÔNG PHẢN ÁNH CẢ THẾ GIỚI — CHỈ PHẢN ÁNH BẠN!"}
          </text>
        </svg>
      );
    }

    // 0B. Modern Digital Psych: Polarized Homophilic Clusters (Cinelli et al., 2021 PNAS)
    if (world === "echo_bubble_network") {
      const pulse = Math.sin(frame * 0.2) * 4;
      const leftNodes = [
        [150, 120], [225, 92], [270, 152], [202, 206], [126, 186], [195, 148],
      ];
      const rightNodes = [
        [630, 112], [712, 96], [748, 166], [682, 212], [608, 178], [674, 150],
      ];
      return (
        <svg width="880" height="392" viewBox="0 0 880 392">
          <rect
            x="16"
            y="14"
            width="848"
            height="288"
            rx="10"
            fill="#FAF5EA"
            stroke={PALETTE.ink}
            strokeWidth="3.6"
            filter="url(#scribble-soft)"
          />
          <text x="440" y="46" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
            BẢN ĐỒ TƯƠNG TÁC MẠNG XÃ HỘI · CINELLI & CS. (2021, PNAS · &gt;100 TRIỆU BÀI)
          </text>

          {/* Left Echo Bubble (Phe A) */}
          <circle cx="198" cy="152" r={96 + pulse * 0.4} fill="rgba(212, 82, 67, 0.14)" stroke={PALETTE.sketchRed} strokeWidth="3.4" strokeDasharray="10 7" />
          {leftNodes.map(([x1, y1], i) =>
            leftNodes.slice(i + 1).map(([x2, y2], j) => (
              <line key={`l-${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PALETTE.sketchRed} strokeWidth="2.4" opacity={0.6} />
            ))
          )}
          {leftNodes.map(([nx, ny], i) => (
            <circle key={`ln-${i}`} cx={nx} cy={ny} r="13" fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth="2.8" />
          ))}
          <text x="198" y="276" textAnchor="middle" fill={PALETTE.sketchRed} fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
            CỤM PHE A (Chỉ like & share Phe A)
          </text>

          {/* Center Broken Bridge */}
          <g transform="translate(440, 152)">
            <line x1="-115" y1="0" x2="-24" y2="0" stroke="#9B9285" strokeWidth="3.5" strokeDasharray="8 6" />
            <line x1="24" y1="0" x2="115" y2="0" stroke="#9B9285" strokeWidth="3.5" strokeDasharray="8 6" />
            <circle cx="0" cy="0" r="24" fill="#FCFBF7" stroke={PALETTE.sketchRed} strokeWidth="3.5" />
            <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke={PALETTE.sketchRed} strokeWidth="4.2" strokeLinecap="round" />
            <text x="0" y="54" textAnchor="middle" fill={PALETTE.inkSoft} fontFamily={FONT_FAMILY} fontSize="15" fontWeight="800">
              CÔ LẬP CAO TRÊN
            </text>
            <text x="0" y="75" textAnchor="middle" fill={PALETTE.ink} fontFamily={FONT_FAMILY} fontSize="16" fontWeight="800">
              FACEBOOK &amp; TWITTER
            </text>
          </g>

          {/* Right Echo Bubble (Phe B) */}
          <circle cx="676" cy="152" r={96 - pulse * 0.4} fill="rgba(43, 110, 117, 0.14)" stroke={PALETTE.teal} strokeWidth="3.4" strokeDasharray="10 7" />
          {rightNodes.map(([x1, y1], i) =>
            rightNodes.slice(i + 1).map(([x2, y2], j) => (
              <line key={`r-${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PALETTE.teal} strokeWidth="2.4" opacity={0.6} />
            ))
          )}
          {rightNodes.map(([nx, ny], i) => (
            <circle key={`rn-${i}`} cx={nx} cy={ny} r="13" fill={PALETTE.teal} stroke={PALETTE.ink} strokeWidth="2.8" />
          ))}
          <text x="676" y="276" textAnchor="middle" fill={PALETTE.teal} fontFamily={FONT_FAMILY} fontSize="18" fontWeight="800">
            CỤM PHE B (Chỉ like & share Phe B)
          </text>

          <rect x="44" y="320" width="792" height="52" rx="9" fill={PALETTE.teal} stroke={PALETTE.ink} strokeWidth="3.2" filter="url(#scribble-soft)" />
          <text x="440" y="353" textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_FAMILY} fontSize="20" fontWeight="800">
            {props.subNote || "HAI THẾ GIỚI SONG SONG — AI CŨNG TƯỞNG MÌNH LÀ SỐ ĐÔNG!"}
          </text>
        </svg>
      );
    }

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
