import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

const INK = "#1A1411";

/** Option A (Chubby Ink Clean) animated cartoon dust clouds behind running characters */
export const DustPuffs: React.FC<{ x: number; y: number; count?: number }> = ({ x, y, count = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const t = ((frame * 0.08 + i / count) % 1);
        const px = x - 24 - t * 90;
        const py = y - t * 28 - (i % 2) * 14;
        const r = (12 + t * 22) * (1 - t * 0.35);
        return (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={Math.max(2, r)}
            fill="#FEF3C7"
            stroke={INK}
            strokeWidth={3.5}
            opacity={1 - t * 0.85}
          />
        );
      })}
    </g>
  );
};

/** Option A dramatic dark-amber night stage for Beat 1 Quote-Quiz Opener */
export const QuoteQuizNightStage: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="qq-glow" cx="50%" cy="56%" r="58%">
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="52%" stopColor="#2A1610" />
          <stop offset="100%" stopColor="#140B08" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={width} height={height} fill="url(#qq-glow)" />

      {/* Stylized warm moon/torch halo */}
      <circle cx={width * 0.5} cy={height * 0.56} r={340 + Math.sin(frame * 0.09) * 14} fill="#F59E0B" opacity={0.12} />
      <circle cx={width * 0.5} cy={height * 0.56} r={240 + Math.cos(frame * 0.11) * 10} fill="#FBBF24" opacity={0.14} />

      {/* Layered ink mountains */}
      <path
        d={`M 0 ${height * 0.72} Q ${width * 0.25} ${height * 0.58} ${width * 0.5} ${height * 0.68} Q ${width * 0.78} ${height * 0.55} ${width} ${height * 0.7} L ${width} ${height} L 0 ${height} Z`}
        fill="#1F120E"
        stroke="#451A03"
        strokeWidth={4}
      />

      {/* Rising ember sparks */}
      {Array.from({ length: 16 }).map((_, i) => {
        const speed = 1.1 + (i % 4) * 0.45;
        const ex = ((i * 89 + Math.sin(frame * 0.05 + i) * 32) % width + width) % width;
        const ey = height - (((frame * speed + i * 130) % (height * 0.85)));
        const r = 3 + (i % 3) * 2.2;
        return (
          <circle
            key={i}
            cx={ex}
            cy={ey}
            r={r}
            fill={i % 2 === 0 ? "#FDE047" : "#FB923C"}
            opacity={0.45 + Math.sin(frame * 0.15 + i) * 0.35}
          />
        );
      })}

      {/* Wooden dock floor */}
      <rect x={-10} y={1440} width={width + 20} height={500} fill="#2B1A12" stroke="#0F0907" strokeWidth={6} />
    </svg>
  );
};

/** Option A Solemn Golden Sunset Stage (Beat 7: Royal Eulogy 1285) */
export const SunsetMemorialStage: React.FC<{ width: number; height: number; floorY: number }> = ({
  width,
  height,
  floorY,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sun-mem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#431407" />
          <stop offset="40%" stopColor="#9A3412" />
          <stop offset="72%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
      </defs>
      <rect x={-60} y={-60} width={width + 120} height={height + 120} fill="url(#sun-mem)" />
      {/* Large soft sunset disc */}
      <circle cx={width * 0.5} cy={floorY - 360} r={220} fill="#FEF08A" opacity={0.82} stroke={INK} strokeOpacity={0.22} strokeWidth={5} />
      {/* Calm river reflection */}
      <rect x={-60} y={floorY - 150} width={width + 120} height={170} fill="#5C2B22" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => (
        <ellipse
          key={i}
          cx={width * 0.5 + Math.sin(frame * 0.08 + i) * 14}
          cy={floorY - 122 + i * 28}
          rx={150 - i * 22}
          ry={7}
          fill="#FDE047"
          opacity={0.45 - i * 0.08}
        />
      ))}
      {/* Floating warm sky lanterns */}
      {[0, 1, 2, 3, 4].map((i) => {
        const lx = 140 + i * 200 + Math.sin(frame * 0.04 + i) * 18;
        const ly = 440 + ((i * 190 - frame * 0.65) % 420);
        return (
          <g key={i} transform={`translate(${lx}, ${ly})`} opacity={0.85}>
            <circle cx={0} cy={0} r={24} fill="#F59E0B" opacity={0.25} />
            <rect x={-10} y={-13} width={20} height={24} rx={6} fill="#FEF08A" stroke={INK} strokeWidth={2.8} />
          </g>
        );
      })}
      {/* Stone temple courtyard floor */}
      <rect x={-60} y={floorY - 12} width={width + 120} height={height - floorY + 120} fill="#574133" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={floorY - 12} width={width + 120} height={22} fill="#785A47" />
    </svg>
  );
};

/** Option A Illustrated Cartoon Vietnam Map (simplified clean silhouette + Hoàng Sa & Trường Sa!) */
export const CartoonVietnamMiniMap: React.FC<{
  width?: number;
  height?: number;
  mode: "binh_than" | "campaign_1285";
  progress: number;
}> = ({ width = 880, height = 760, mode, progress }) => {
  const dash = interpolate(progress, [0, 1], [360, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: "#FFF8E7",
        border: `7px solid ${INK}`,
        borderRadius: 34,
        boxShadow: "0 16px 0 rgba(26,20,17,0.28)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <svg width={width} height={height} viewBox="0 0 880 760">
        {/* Ocean backdrop */}
        <rect x={0} y={0} width={880} height={760} fill="#BAE6FD" />
        {/* Stylized wave dashes */}
        {[[120, 420], [640, 210], [710, 470], [600, 620], [180, 610]].map(([wx, wy], i) => (
          <path
            key={i}
            d={`M ${wx} ${wy} Q ${wx + 24} ${wy - 12} ${wx + 48} ${wy} Q ${wx + 72} ${wy + 12} ${wx + 96} ${wy}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.75}
          />
        ))}

        {/* Simplified bold-ink Vietnam S-shape landmass */}
        <path
          d="M 275 88 L 350 96 L 415 112 L 455 152 L 430 198 L 392 222 L 382 268 L 416 322 L 478 366 L 510 426 L 502 496 L 460 562 L 404 606 L 368 656 L 330 684 L 298 666 L 320 606 L 348 564 L 386 520 L 424 468 L 426 408 L 378 352 L 328 302 L 310 242 L 268 194 L 238 148 L 248 112 Z"
          fill="#FDE68A"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />

        {/* Hoàng Sa Archipelago (mandatory sovereignty!) */}
        <g transform="translate(656, 336)">
          <circle cx={-12} cy={-8} r={6} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={8} cy={-12} r={5} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={14} cy={8} r={5.5} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={-6} cy={12} r={4.5} fill="#F59E0B" stroke={INK} strokeWidth={2.5} />
          <text
            x={0}
            y={38}
            textAnchor="middle"
            fill={INK}
            fontFamily="Be Vietnam Pro, sans-serif"
            fontSize={16}
            fontWeight={900}
          >
            Quần đảo Hoàng Sa
          </text>
          <text x={0} y={56} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={800}>
            (Việt Nam)
          </text>
        </g>

        {/* Trường Sa Archipelago (mandatory sovereignty!) */}
        <g transform="translate(686, 560)">
          <circle cx={-18} cy={-6} r={5.5} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={2} cy={-14} r={5} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={18} cy={2} r={5.5} fill="#F59E0B" stroke={INK} strokeWidth={2.8} />
          <circle cx={-4} cy={14} r={4.5} fill="#F59E0B" stroke={INK} strokeWidth={2.5} />
          <text
            x={0}
            y={38}
            textAnchor="middle"
            fill={INK}
            fontFamily="Be Vietnam Pro, sans-serif"
            fontSize={16}
            fontWeight={900}
          >
            Quần đảo Trường Sa
          </text>
          <text x={0} y={56} textAnchor="middle" fill="#B91C1C" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={800}>
            (Việt Nam)
          </text>
        </g>

        {/* North zoom inset circle */}
        <circle cx={355} cy={176} r={58} fill="none" stroke="#DC2626" strokeWidth={4.5} strokeDasharray="10 8" />

        {/* Zoom connector to Northern Battlefield callout */}
        <line x1={412} y1={162} x2={500} y2={112} stroke="#DC2626" strokeWidth={4} strokeDasharray="8 6" />

        {/* Right-top zoomed tactical box */}
        <g transform="translate(495, 36)">
          <rect x={0} y={0} width={352} height={224} rx={22} fill="#FEF3C7" stroke={INK} strokeWidth={5.5} />
          <text x={176} y={32} textAnchor="middle" fill="#991B1B" fontFamily="Be Vietnam Pro, sans-serif" fontSize={17} fontWeight={900}>
            {mode === "binh_than" ? "ĐẠI VIỆT · THÁNG 10/1282" : "PHẢN CÔNG SÔNG HỒNG · 1285"}
          </text>
          {/* Cartoon Red River curve */}
          <path d="M 38 78 Q 140 120 218 148 Q 272 168 320 182" fill="none" stroke="#0EA5E9" strokeWidth={18} strokeLinecap="round" opacity={0.7} />

          {mode === "binh_than" ? (
            <>
              <path
                d="M 110 108 Q 190 98 258 142"
                fill="none"
                stroke="#B91C1C"
                strokeWidth={7}
                strokeDasharray="360"
                strokeDashoffset={dash}
                strokeLinecap="round"
              />
              {/* Thăng Long */}
              <circle cx={110} cy={108} r={12} fill="#F59E0B" stroke={INK} strokeWidth={4} />
              <rect x={40} y={60} width={140} height={32} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
              <text x={110} y={82} textAnchor="middle" fill={INK} fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900}>
                Thăng Long
              </text>
              {/* Bến Bình Than */}
              <circle cx={258} cy={142} r={14} fill="#DC2626" stroke={INK} strokeWidth={4} />
              <rect x={166} y={166} width={164} height={36} rx={12} fill="#B91C1C" stroke={INK} strokeWidth={3} />
              <text x={248} y={190} textAnchor="middle" fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14.5} fontWeight={900}>
                Bến Bình Than ★
              </text>
            </>
          ) : (
            <>
              <path
                d="M 78 184 Q 158 144 218 120 Q 260 102 290 86"
                fill="none"
                stroke="#B91C1C"
                strokeWidth={8}
                strokeDasharray="360"
                strokeDashoffset={dash}
                strokeLinecap="round"
              />
              {[
                { x: 90, y: 176, label: "TÂY KẾT", dy: 30 },
                { x: 185, y: 132, label: "HÀM TỬ", dy: -26 },
                { x: 274, y: 94, label: "CHƯƠNG DƯƠNG", dy: -28 },
              ].map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r={11} fill="#FDE047" stroke={INK} strokeWidth={4} />
                  <rect x={pt.x - 66} y={pt.y + pt.dy - 18} width={132} height={28} rx={10} fill="#B91C1C" stroke={INK} strokeWidth={3} />
                  <text x={pt.x} y={pt.y + pt.dy + 1} textAnchor="middle" fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={900}>
                    {pt.label}
                  </text>
                </g>
              ))}
            </>
          )}
        </g>

        {/* Title tag bottom-left */}
        <g transform="translate(24, 676)">
          <rect x={0} y={0} width={286} height={54} rx={18} fill={INK} />
          <text x={143} y={24} textAnchor="middle" fill="#FCD34D" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900}>
            BẢN ĐỒ HOẠT HÌNH ĐẠI VIỆT
          </text>
          <text x={143} y={44} textAnchor="middle" fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12.5} fontWeight={700}>
            Chủ quyền Hoàng Sa · Trường Sa
          </text>
        </g>
      </svg>
    </div>
  );
};
