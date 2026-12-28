import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import { ChubbyStickRig, ToonMood, ToonViseme } from "../ChubbyStickRig";
import { resolveToonCast } from "../castPresets";

const INK = "#18181B";

/** Repainted Art-Director-grade bespoke scenes for VL-L01 (Chí Phèo)
 *  Goal: ANY viewer recognizes WHERE this is and WHAT happened in 0.5 seconds
 *  with ZERO title card and ZERO sound!
 */

const BambooCluster: React.FC<{ x: number; baseY: number; height: number; flip?: boolean; opacity?: number }> = ({
  x,
  baseY,
  height,
  flip = false,
  opacity = 0.85,
}) => (
  <g transform={`translate(${x}, ${baseY}) scale(${flip ? -1 : 1}, 1)`} opacity={opacity}>
    {/* Segmented curving bamboo culms */}
    {[0, 26, -24].map((ox, ci) => {
      const h = height * (ci === 0 ? 1 : ci === 1 ? 0.86 : 0.72);
      const lean = ci === 0 ? 34 : ci === 1 ? 58 : -16;
      return (
        <g key={ci}>
          <path
            d={`M ${ox} 0 Q ${ox + lean * 0.45} ${-h * 0.55} ${ox + lean} ${-h}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth={ci === 0 ? 14 : 10}
            strokeLinecap="round"
          />
          <path
            d={`M ${ox} 0 Q ${ox + lean * 0.45} ${-h * 0.55} ${ox + lean} ${-h}`}
            fill="none"
            stroke="#365314"
            strokeWidth={ci === 0 ? 8 : 5.5}
            strokeLinecap="round"
          />
          {/* Node joints & sharp fluttering leaf clusters */}
          {[0.38, 0.58, 0.78, 0.94].map((t, li) => {
            const lx = ox + lean * t * t + (li % 2 === 0 ? 4 : -4);
            const ly = -h * t;
            return (
              <g key={li} transform={`translate(${lx}, ${ly})`}>
                <path d="M 0 0 C 18 -18, 44 -14, 58 -2 C 36 4, 16 4, 0 0 Z" fill="#1F3A1A" stroke={INK} strokeWidth={2} />
                <path d="M 0 0 C -14 -22, -40 -22, -52 -10 C -32 0, -14 2, 0 0 Z" fill="#2F5225" stroke={INK} strokeWidth={2} />
                <path d="M 0 0 C 10 10, 32 18, 46 22 C 28 18, 12 10, 0 0 Z" fill="#3F6212" />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

/** Custom Scene 1: Cái lò gạch cũ — REAL terracotta brick kiln, broken crown, moss, muddy path, puddles & infant basket */
export const VlL01LoGachCu: React.FC<{
  localFrame: number;
  width: number;
  height: number;
  showTitle?: boolean;
}> = ({ localFrame, width, height, showTitle = true }) => {
  const isLong = width > height;
  const floorY = isLong ? 815 : 1440;
  const kx = width * 0.5;
  const drift = Math.sin(localFrame * 0.03) * 20;
  const smokeRise = (localFrame * 1.2) % 140;
  const firefly = 0.45 + Math.sin(localFrame * 0.14) * 0.35;

  // Individual staggered bricks for authentic masonry texture
  const brickRows = [
    { y: -335, w: 184, count: 4 },
    { y: -300, w: 204, count: 5 },
    { y: -265, w: 228, count: 5 },
    { y: -230, w: 256, count: 6 },
    { y: -195, w: 290, count: 6 },
    { y: -160, w: 326, count: 7 },
    { y: -125, w: 356, count: 7 },
    { y: -90, w: 382, count: 8 },
    { y: -55, w: 404, count: 8 },
    { y: -20, w: 422, count: 9 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="lg2-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#172033" />
            <stop offset="48%" stopColor="#3B4E68" />
            <stop offset="82%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <radialGradient id="lg2-moon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#FEF3C7" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lg2-glow" cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Cold dawn mist sky */}
        <rect width={width} height={height} fill="url(#lg2-sky)" />
        {/* Luminous misty moon halo */}
        <circle cx={width * 0.78} cy={isLong ? 210 : 390} r={isLong ? 190 : 210} fill="url(#lg2-moon)" />
        <circle cx={width * 0.78} cy={isLong ? 210 : 390} r={isLong ? 64 : 74} fill="#FEF9C3" opacity={0.82} />

        {/* Far rice-field dyke silhouette */}
        <path
          d={`M 0 ${floorY - 110} Q ${width * 0.25} ${floorY - 165} ${width * 0.55} ${floorY - 120} T ${width} ${floorY - 135} L ${width} ${floorY} L 0 ${floorY} Z`}
          fill="#263344"
          opacity={0.75}
        />

        {/* Real layered bamboo groves framing left & right */}
        <BambooCluster x={isLong ? 160 : 90} baseY={floorY} height={isLong ? 620 : 720} opacity={0.92} />
        <BambooCluster x={isLong ? 320 : 200} baseY={floorY - 18} height={isLong ? 470 : 540} flip opacity={0.62} />
        <BambooCluster x={isLong ? width - 160 : width - 90} baseY={floorY} height={isLong ? 600 : 700} flip opacity={0.92} />
        <BambooCluster x={isLong ? width - 310 : width - 185} baseY={floorY - 16} height={isLong ? 450 : 520} opacity={0.58} />

        {/* Iconic crumbling brick kiln (Lò gạch cũ Bắc Bộ) */}
        <g transform={`translate(${kx}, ${floorY})`}>
          {/* Soft morning smoke rising from crumbling chimney */}
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-10 + Math.sin(localFrame * 0.05 + i) * 32} cy={-385 - ((smokeRise + i * 44) % 150)} r={24 + i * 9} fill="#E2E8F0" opacity={0.22 - i * 0.03} />
          ))}

          {/* Main domed kiln body */}
          <path
            d="M -228 0 L -212 -85 L -162 -230 L -112 -335 L -88 -368 L -52 -348 L -18 -378 L 28 -355 L 70 -374 L 106 -344 L 160 -230 L 210 -85 L 228 0 Z"
            fill="#8C331A"
            stroke={INK}
            strokeWidth={7.5}
            strokeLinejoin="round"
          />

          {/* Staggered individual terracotta bricks! */}
          {brickRows.map((row, ri) => {
            const bw = row.w / row.count;
            const x0 = -row.w / 2;
            return Array.from({ length: row.count }).map((_, bi) => {
              // Skip central firebox opening rows
              const bx = x0 + bi * bw + (ri % 2 ? 4 : -4);
              if (row.y > -165 && Math.abs(bx + bw / 2) < 76) return null;
              const tone = (ri * 7 + bi * 3) % 4 === 0 ? "#6D2411" : (ri + bi) % 3 === 0 ? "#A34122" : "#7F2B15";
              return (
                <rect key={`${ri}-${bi}`} x={bx} y={row.y} width={bw - 4} height={29} rx={3} fill={tone} stroke="#3B1206" strokeWidth={2.4} opacity={0.86} />
              );
            });
          })}

          {/* Creeping dark green moss patches along cracks */}
          <path d="M -148 -230 Q -120 -250 -92 -224 Q -114 -195 -148 -206 Z" fill="#3F6212" opacity={0.82} />
          <path d="M 102 -120 Q 134 -144 166 -110 Q 136 -82 104 -96 Z" fill="#365314" opacity={0.78} />
          <path d="M -216 -44 Q -170 -64 -150 -20 L -222 0 Z" fill="#3F6212" opacity={0.82} />

          {/* Deep vaulted soot-blackened kiln firebox arch */}
          <path d="M -86 0 L -86 -112 A 86 86 0 0 1 86 -112 L 86 0 Z" fill="#181210" stroke="#3B1206" strokeWidth={12} />
          <path d="M -72 0 L -72 -106 A 72 72 0 0 1 72 -106 L 72 0 Z" fill="#0F0B0A" stroke={INK} strokeWidth={5} />
          {/* Faint warm halo behind the abandoned infant basket */}
          <ellipse cx={0} cy={-38} rx={78} ry={58} fill="url(#lg2-glow)" />

          {/* Scattered fallen loose bricks in front of kiln */}
          {[
            { x: -188, y: 12, r: -14 },
            { x: -142, y: 20, r: 8 },
            { x: 162, y: 16, r: 12 },
            { x: 208, y: 8, r: -9 },
          ].map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={44} height={20} rx={3} fill="#9A3412" stroke={INK} strokeWidth={3.5} transform={`rotate(${b.r} ${b.x + 22} ${b.y + 10})`} />
          ))}

          {/* Woven bamboo basket + clearly readable swaddled baby bundle! */}
          <g transform="translate(0, -14)">
            {/* Basket rim */}
            <path d="M -52 -4 Q 0 18 52 -4 L 40 24 Q 0 36 -40 24 Z" fill="#B45309" stroke={INK} strokeWidth={4.8} strokeLinejoin="round" />
            <line x1={-34} y1={10} x2={34} y2={10} stroke="#78350F" strokeWidth={3} />
            {/* Swaddled cream cloth + rosy baby head */}
            <ellipse cx={12} cy={-6} rx={34} ry={17} fill="#FEF3C7" stroke={INK} strokeWidth={4.2} />
            <circle cx={-16} cy={-16} r={17} fill="#FFE4C4" stroke={INK} strokeWidth={4.5} />
            {/* Cute closed sleeping eyes + rosy cheek */}
            <path d="M -23 -16 Q -19 -12 -15 -16" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
            <path d="M -12 -16 Q -8 -12 -4 -16" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={-18} cy={-9} r={3.5} fill="#FCA5A5" opacity={0.85} />
            <path d="M -16 -9 Q -13 -6 -10 -9" fill="none" stroke="#991B1B" strokeWidth={2} />
          </g>

          {/* Hanging straw cobweb corner inside arch */}
          <path d="M -72 -118 Q -42 -110 -46 -152" fill="none" stroke="#CBD5E1" strokeOpacity={0.35} strokeWidth={2} />
        </g>

        {/* Ground soil bank + muddy village path winding straight to kiln + puddle reflection */}
        <rect x={0} y={floorY - 6} width={width} height={height - floorY + 80} fill="#2F281E" stroke={INK} strokeWidth={6} />
        <path
          d={`M ${kx - 96} ${floorY - 4} Q ${kx - 130} ${floorY + 95} ${kx - 220} ${height} L ${kx + 240} ${height} Q ${kx + 120} ${floorY + 100} ${kx + 96} ${floorY - 4} Z`}
          fill="#4A3C2C"
        />
        {/* Rain puddle reflecting pale dawn moon */}
        <ellipse cx={kx - 280} cy={floorY + 86} rx={94} ry={18} fill="#64748B" stroke={INK} strokeWidth={3} opacity={0.72} />
        <ellipse cx={kx - 280} cy={floorY + 86} rx={42} ry={8} fill="#FEF9C3" opacity={0.35} />

        {/* Rolling low morning mist ribbon */}
        <path
          d={`M -120 ${floorY - 52} Q ${width * 0.25 + drift} ${floorY - 96} ${width * 0.55} ${floorY - 42} T ${width + 120} ${floorY - 56} L ${width + 120} ${floorY + 18} L -120 ${floorY + 18} Z`}
          fill="#E2E8F0"
          opacity={0.28}
        />

        {/* Delicate floating fireflies */}
        {[
          { x: kx - 260, y: floorY - 170 },
          { x: kx + 275, y: floorY - 210 },
          { x: kx - 140, y: floorY - 320 },
        ].map((f, i) => (
          <circle key={i} cx={f.x + Math.sin(localFrame * 0.08 + i) * 14} cy={f.y + Math.cos(localFrame * 0.07 + i) * 10} r={5} fill="#FEF08A" opacity={firefly} />
        ))}
      </svg>

      {showTitle && (
        <div style={{ position: "absolute", top: isLong ? 106 : 196, left: "50%", transform: "translateX(-50%)", backgroundColor: "rgba(24,24,27,0.88)", color: "#FEF3C7", border: "4px solid #F59E0B", borderRadius: 20, padding: "12px 34px", textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#F59E0B", letterSpacing: 2.5 }}>ĐỊA DANH BIỂU TƯỢNG · NAM CAO (1941)</div>
          <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 40 : 38, fontWeight: 900, marginTop: 4 }}>Cái Lò Gạch Cũ Bỏ Không</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Custom Scene 2: Nhà ngang Bá Kiến — carved timber hall, mahogany tea bed, teapot, betel tray, glowing lantern & looming shadow */
export const VlL01NhaBaKien: React.FC<{
  localFrame: number;
  width: number;
  height: number;
  computeViseme: (mood?: ToonMood, talk?: boolean, seed?: number) => ToonViseme;
  showTitle?: boolean;
}> = ({ localFrame, width, height, computeViseme, showTitle = true }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const floorY = isLong ? 810 : 1440;
  const sway = Math.sin(localFrame * 0.05) * 6;
  const appear = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        {/* Warm rich dark wooden landlord interior */}
        <rect width={width} height={height} fill="#2E1A0E" />
        {/* Wooden vertical wall paneling */}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={i * (width / 17)} y1={0} x2={i * (width / 17)} y2={floorY} stroke="#1B0F08" strokeWidth={3} opacity={0.45} />
        ))}
        {/* Hanging silk oil-lamp pool */}
        <radialGradient id="bk2-lamp" cx="50%" cy="22%" r="62%">
          <stop offset="0%" stopColor="rgba(253, 224, 71, 0.42)" />
          <stop offset="55%" stopColor="rgba(217, 119, 6, 0.16)" />
          <stop offset="100%" stopColor="rgba(20, 10, 4, 0.78)" />
        </radialGradient>
        <rect width={width} height={height} fill="url(#bk2-lamp)" />

        {/* Carved wooden roof tie-beams (kèo gỗ chạm trổ) */}
        <rect x={0} y={isLong ? 168 : 238} width={width} height={28} fill="#4D2610" stroke={INK} strokeWidth={5} />
        {/* Ornate hanging red silk lantern */}
        <g transform={`translate(${width * 0.5}, ${isLong ? 196 : 266}) rotate(${sway * 0.4})`}>
          <line x1={0} y1={0} x2={0} y2={48} stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={88} rx={44} ry={40} fill="#DC2626" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={88} rx={24} ry={40} fill="none" stroke="#FDE047" strokeWidth={2.5} opacity={0.65} />
          <rect x={-20} y={44} width={40} height={10} rx={3} fill="#F59E0B" stroke={INK} strokeWidth={3.5} />
          <rect x={-18} y={124} width={36} height={10} rx={3} fill="#F59E0B" stroke={INK} strokeWidth={3.5} />
          <line x1={0} y1={134} x2={0} y2={164} stroke="#F59E0B" strokeWidth={4} />
        </g>

        {/* Carved grand timber columns */}
        {[width * 0.12, width * 0.88].map((px, i) => (
          <g key={i}>
            <rect x={px - 32} y={0} width={64} height={floorY} fill="#5C2D12" stroke={INK} strokeWidth={7} />
            <rect x={px - 18} y={isLong ? 220 : 380} width={36} height={280} rx={4} fill="#991B1B" stroke="#F59E0B" strokeWidth={4.5} />
            <circle cx={px} cy={isLong ? 280 : 440} r={8} fill="#FEF08A" opacity={0.85} />
            <rect x={px - 8} y={isLong ? 320 : 480} width={16} height={120} rx={3} fill="none" stroke="#FEF08A" strokeWidth={2.5} opacity={0.7} />
          </g>
        ))}

        {/* Horizontal golden ancestor plaque (hoành phi) placed cleanly below channel header pill */}
        <rect x={width * 0.36} y={isLong ? 98 : 162} width={width * 0.28} height={58} rx={8} fill="#1C1917" stroke="#F59E0B" strokeWidth={6} />
        <text x={width * 0.5} y={isLong ? 136 : 200} textAnchor="middle" fill="#FEF08A" fontFamily="Noto Serif, serif" fontSize={26} fontWeight={900} letterSpacing={4}>
          PHÚ QUÝ ĐƯỜNG
        </text>

        {/* Bamboo screen blind behind bed */}
        <rect x={width * 0.28} y={isLong ? 260 : 460} width={width * 0.44} height={isLong ? 320 : 420} fill="#92400E" opacity={0.42} stroke={INK} strokeWidth={6} />
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1={width * 0.28} y1={(isLong ? 275 : 478) + i * 24} x2={width * 0.72} y2={(isLong ? 275 : 478) + i * 24} stroke="#451A03" strokeWidth={2.2} opacity={0.5} />
        ))}

        {/* Rich carved mahogany platform bed (phản gỗ gụ khảm trai) */}
        <rect x={width * 0.19} y={floorY - 120} width={width * 0.62} height={60} rx={8} fill="#6D2E14" stroke={INK} strokeWidth={7} />
        {/* Mother-of-pearl inlay diamond trim */}
        {Array.from({ length: 9 }).map((_, i) => (
          <polygon key={i} points={`${width * 0.24 + i * (width * 0.064)},${floorY - 90} ${width * 0.24 + i * (width * 0.064) + 10},${floorY - 98} ${width * 0.24 + i * (width * 0.064) + 20},${floorY - 90} ${width * 0.24 + i * (width * 0.064) + 10},${floorY - 82}`} fill="#FEF3C7" opacity={0.55} />
        ))}
        <rect x={width * 0.23} y={floorY - 60} width={40} height={64} fill="#451A03" stroke={INK} strokeWidth={5} />
        <rect x={width * 0.77 - 40} y={floorY - 60} width={40} height={64} fill="#451A03" stroke={INK} strokeWidth={5} />

        {/* Ceramic teapot + tiny porcelain cups + antique brass betel tray on low table */}
        <g transform={`translate(${width * 0.56}, ${floorY - 122})`}>
          {/* Wooden tea tray */}
          <rect x={-56} y={-8} width={112} height={16} rx={6} fill="#78350F" stroke={INK} strokeWidth={4} />
          {/* Blue-white ceramic teapot */}
          <ellipse cx={-18} cy={-26} rx={20} ry={18} fill="#E0F2FE" stroke={INK} strokeWidth={3.8} />
          <path d="M -38 -26 Q -54 -36 -48 -44" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={-18} cy={-44} r={6} fill="#1E3A8A" stroke={INK} strokeWidth={2.5} />
          {/* Two little tea cups */}
          <rect x={14} y={-22} width={14} height={14} rx={3} fill="#FEF3C7" stroke={INK} strokeWidth={3} />
          <rect x={34} y={-22} width={14} height={14} rx={3} fill="#FEF3C7" stroke={INK} strokeWidth={3} />
        </g>

        {/* Terracotta brick floor */}
        <rect x={0} y={floorY - 4} width={width} height={height - floorY + 80} fill="#3B1D0F" stroke={INK} strokeWidth={6} />

        {/* Bá Kiến sitting pompously with fan on mahogany bed vs humble young Chí holding hoe */}
        <ChubbyStickRig
          config={resolveToonCast("ba_kien")}
          x={width * 0.39}
          y={floorY - 108}
          scale={isLong ? 1.56 : 1.55}
          facing={1}
          mood="smug"
          action="point_up"
          prop="fan"
          viseme={computeViseme("smug", true, 3)}
          showLabel={false}
          seed={3}
        />
        <ChubbyStickRig
          config={resolveToonCast("chi_pheo_young")}
          x={interpolate(appear, [0, 1], [width * 0.86, width * 0.72])}
          y={floorY + 14}
          scale={isLong ? 1.48 : 1.45}
          facing={-1}
          mood="sweat_panic"
          action="bow"
          prop="hoe"
          viseme="X"
          showLabel={false}
          seed={4}
        />
      </svg>

      {showTitle && (
        <div style={{ position: "absolute", top: isLong ? 96 : 195, left: "50%", transform: "translateX(-50%)", backgroundColor: "#FFFDF7", border: `5px solid ${INK}`, borderRadius: 18, padding: "10px 28px", fontSize: 26, fontWeight: 900, color: INK, whiteSpace: "nowrap" }}>
          Nhà Ngang Bá Kiến · Cơn Ghen Khởi Nguồn Bi Kịch
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Custom Scene 3: Sơ đồ vở ô ly bút đỏ — Quyền lực Làng Vũ Đại */
export const VlL01SoDoVuDai: React.FC<{
  localFrame: number;
  width: number;
  height: number;
}> = ({ localFrame, width, height }) => {
  const { fps } = useVideoConfig();
  const isLong = width > height;
  const step = 44;

  const tiers = [
    { title: "CƯỜNG HÀO BÁ KIẾN", note: "Nắm ruộng đất · Mềm nắn rắn buông", color: "#991B1B", text: "#FEF08A", preset: "ba_kien", w: isLong ? 620 : 760 },
    { title: "NHÀ TÙ THỰC DÂN", note: "7–8 năm không bản án · Xóa nhân tính", color: "#1E293B", text: "#F8FAFC", preset: undefined, w: isLong ? 740 : 810 },
    { title: "CHÍ PHÈO — “CON DAO”", note: "Từ canh điền hiền lành → Tay sai đòi nợ", color: "#451A03", text: "#FDE68A", preset: "chi_pheo", w: isLong ? 860 : 860 },
    { title: "ĐỊNH KIẾN LÀNG VŨ ĐẠI", note: "Đóng sập cánh cửa quay về lương thiện", color: "#7F1D1D", text: "#FFFFFF", preset: "dan_lang", w: isLong ? 980 : 910 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <rect width={width} height={height} fill="#FCFBF3" />
        {Array.from({ length: Math.ceil(width / step) }).map((_, i) => (
          <line key={`v${i}`} x1={i * step} y1={0} x2={i * step} y2={height} stroke="rgba(37,99,235,0.16)" strokeWidth={1.5} />
        ))}
        {Array.from({ length: Math.ceil(height / step) }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * step} x2={width} y2={i * step} stroke="rgba(37,99,235,0.16)" strokeWidth={1.5} />
        ))}
        <line x1={116} y1={0} x2={116} y2={height} stroke="rgba(220,38,38,0.34)" strokeWidth={3} />
      </svg>

      <div style={{ position: "absolute", top: isLong ? 104 : 185, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", color: "#DC2626", fontSize: 22, fontWeight: 900, letterSpacing: 2, borderBottom: "4px solid #DC2626", paddingBottom: 4 }}>
          SƠ ĐỒ GIẢI MÃ · BÚT ĐỎ CHẤM HỒ SƠ
        </div>
        <div style={{ fontFamily: "Noto Serif, serif", fontSize: isLong ? 46 : 42, fontWeight: 900, color: INK, marginTop: 8 }}>
          4 Tầng Ép Người Lương Thiện Thành Chí Phèo
        </div>
      </div>

      <div style={{ position: "absolute", top: isLong ? 232 : 340, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: isLong ? 20 : 32 }}>
        {tiers.map((t, i) => {
          const p = spring({ frame: Math.max(0, localFrame - i * 14), fps, config: { damping: 12, stiffness: 135 } });
          return (
            <div key={i} style={{ width: t.w, opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${interpolate(p, [0, 1], [0.82, 1])})`, display: "flex", alignItems: "center", gap: 22, backgroundColor: t.color, color: t.text, border: `6px solid ${INK}`, borderRadius: 22, padding: "15px 28px", boxShadow: "0 10px 0 rgba(24,24,27,0.25)" }}>
              <div style={{ minWidth: 52, height: 52, borderRadius: "50%", backgroundColor: "#FEF08A", color: INK, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900 }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 28, fontWeight: 900 }}>{t.title}</div>
                <div style={{ fontSize: 20, fontWeight: 700, opacity: 0.92 }}>{t.note}</div>
              </div>
              {t.preset && (
                <div style={{ width: 66, height: 66, borderRadius: "50%", backgroundColor: "#FEF3C7", border: `4px solid ${INK}`, overflow: "hidden" }}>
                  <svg width={66} height={66} viewBox="0 0 66 66">
                    <ChubbyStickRig config={resolveToonCast(t.preset)} x={33} y={34 + 182 * 0.27} scale={0.27} hideShadow seed={i + 5} viseme="X" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Custom Scene 4 (Epilogue): Lò gạch cũ kết tập trong sương mù — Thị Nở nhìn về lò gạch TRỐNG KHÔNG (khác hẳn cảnh mở đầu có rổ em bé!) */
export const VlL01LoGachKetSuong: React.FC<{
  localFrame: number;
  width: number;
  height: number;
}> = ({ localFrame, width, height }) => {
  const isLong = width > height;
  const floorY = isLong ? 810 : 1440;
  const fogShift = (localFrame * 1.1) % 240;
  const fadeKiln = interpolate(localFrame, [0, 90], [0.28, 0.86], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="lg-ep-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="52%" stopColor="#334155" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <rect width={width} height={height} fill="url(#lg-ep-sky)" />
        {/* Haunting distant empty kiln silhouette — NO infant basket, NO duplicate dawn banner */}
        <g transform={`translate(${width * 0.66}, ${floorY - 6})`} opacity={fadeKiln}>
          <path
            d="M -165 0 L -142 -110 L -95 -245 L -58 -310 L -10 -296 L 26 -318 L 78 -282 L 122 -165 L 165 0 Z"
            fill="#1E1B18"
            stroke="#475569"
            strokeWidth={4}
          />
          <path d="M -54 0 L -54 -84 A 54 54 0 0 1 54 -84 L 54 0 Z" fill="#0A0A0C" />
        </g>

        {/* Drifting thick dusk mist bands */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${-240 + ((fogShift + i * 90) % 240)} ${floorY - 40 - i * 48} Q ${width * 0.35} ${floorY - 120 - i * 36} ${width * 0.72} ${floorY - 30 - i * 44} T ${width + 260} ${floorY - 50 - i * 30} L ${width + 260} ${floorY + 30} L -260 ${floorY + 30} Z`}
            fill="#CBD5E1"
            opacity={0.14 + i * 0.05}
          />
        ))}

        <rect x={0} y={floorY - 4} width={width} height={height - floorY + 80} fill="#1E2022" stroke={INK} strokeWidth={6} />

        {/* Thị Nở standing quietly in the left foreground looking toward the empty kiln */}
        <ChubbyStickRig
          config={resolveToonCast("thi_no")}
          x={width * 0.28}
          y={floorY + 8}
          scale={isLong ? 1.56 : 1.48}
          facing={1}
          mood="sad"
          action="idle"
          prop="none"
          viseme="X"
          showLabel
          seed={91}
        />
      </svg>
    </AbsoluteFill>
  );
};
