import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { ChannelTheme } from "./channelThemes";

export interface MapPin {
  label: string;
  x: number; // 0..900
  y: number; // 0..640
  year?: string;
  isDanger?: boolean;
}

export interface MapRoute {
  from: [number, number];
  via?: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface TacticalMapProps {
  theme: ChannelTheme;
  regionTitle?: string;
  subtitle?: string;
  zoomTarget?: { x: number; y: number; scale: number };
  pins?: MapPin[];
  routes?: MapRoute[];
  variant?: "vietnam" | "global";
  compact?: boolean;
}

const DEFAULT_VN_PINS: MapPin[] = [
  { label: "Thăng Long", x: 425, y: 148, year: "1010" },
  { label: "Bạch Đằng", x: 486, y: 158, year: "938 · 1288", isDanger: true },
  { label: "Phú Xuân (Huế)", x: 488, y: 318, year: "1789" },
  { label: "Rạch Gầm - Xoài Mút", x: 448, y: 525, year: "1785", isDanger: true },
];

const DEFAULT_VN_ROUTES: MapRoute[] = [
  { from: [488, 318], via: [435, 238], to: [425, 148], label: "Thần tốc Bắc tiến", dashed: false },
  { from: [425, 148], via: [458, 150], to: [486, 158], label: "Trận Bạch Đằng", dashed: true },
];

const DEFAULT_GEO_PINS: MapPin[] = [
  { label: "Strait of Malacca", x: 545, y: 392, year: "CHOKEPOINT", isDanger: true },
  { label: "Suez Corridor", x: 255, y: 268, year: "12% TRADE" },
  { label: "Taiwan Strait", x: 675, y: 256, year: "FLASHPOINT", isDanger: true },
];

const DEFAULT_GEO_ROUTES: MapRoute[] = [
  { from: [255, 268], via: [410, 365], to: [545, 392], label: "Energy Corridor", dashed: false },
  { from: [545, 392], via: [625, 340], to: [675, 256], label: "Semiconductor Lane", dashed: true },
];

const RouteArrow: React.FC<{
  route: MapRoute;
  progress: number;
  defaultColor: string;
  markerId: string;
  textColor: string;
}> = ({ route, progress, defaultColor, markerId, textColor }) => {
  const [x1, y1] = route.from;
  const [x2, y2] = route.to;
  const [cx, cy] = route.via ?? [(x1 + x2) / 2, (y1 + y2) / 2 - 40];
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const approxLen = Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy);
  const strokeColor = route.color || defaultColor;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeDasharray={route.dashed ? "10 8" : `${approxLen}`}
        strokeDashoffset={route.dashed ? (1 - progress) * 140 : approxLen * (1 - progress)}
        markerEnd={progress > 0.85 ? `url(#${markerId})` : undefined}
        opacity={Math.max(0.15, progress)}
      />
      {route.label && progress > 0.5 && (
        <g transform={`translate(${cx}, ${cy - 14})`} opacity={interpolate(progress, [0.5, 1], [0, 1])}>
          <rect
            x={-68}
            y={-15}
            width={136}
            height={24}
            rx={6}
            fill="rgba(18, 18, 20, 0.86)"
            stroke={strokeColor}
            strokeWidth={1.2}
          />
          <text x={0} y={2} textAnchor="middle" fill={textColor} fontSize={12} fontWeight={700}>
            {route.label}
          </text>
        </g>
      )}
    </g>
  );
};

export const TacticalMap: React.FC<TacticalMapProps> = ({
  theme,
  regionTitle,
  subtitle,
  zoomTarget,
  pins,
  routes,
  variant = "global",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isVietnam = variant === "vietnam";
  const resolvedPins = pins && pins.length > 0 ? pins : isVietnam ? DEFAULT_VN_PINS : DEFAULT_GEO_PINS;
  const resolvedRoutes = routes && routes.length > 0 ? routes : isVietnam ? DEFAULT_VN_ROUTES : DEFAULT_GEO_ROUTES;
  const resolvedTitle = regionTitle || (isVietnam ? "BẢN ĐỒ CHIẾN DỊCH ĐẠI VIỆT" : "STRATEGIC MARITIME CORRIDORS");
  const resolvedSub = subtitle || (isVietnam ? "SA BÀN LỊCH SỬ" : "TOPOGRAPHIC INTEL MAP");

  const zoomAnim = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 45 },
  });

  const targetScale = zoomTarget?.scale ?? 1.12;
  const targetX = zoomTarget?.x ?? 450;
  const targetY = zoomTarget?.y ?? 320;
  const curScale = interpolate(zoomAnim, [0, 1], [1, targetScale]);
  const panX = interpolate(zoomAnim, [0, 1], [0, (450 - targetX) * (targetScale - 1) * 0.55]);
  const panY = interpolate(zoomAnim, [0, 1], [0, (320 - targetY) * (targetScale - 1) * 0.55]);

  const routeProgress = interpolate(frame, [10, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pulse = 1 + Math.sin(frame * 0.16) * 0.25;
  const markerId = `route-arrow-${variant}`;
  const arrowColor = isVietnam ? theme.accent : theme.danger;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "20px 18px" : "24px 28px",
        backgroundColor: theme.bg,
        borderRadius: 24,
        border: `1.5px solid ${theme.border}`,
        position: "relative",
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Header overlay */}
      <div style={{ position: "relative", zIndex: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2.2, color: theme.accent, textTransform: "uppercase" }}>
            {resolvedSub}
          </div>
          <div style={{ fontSize: compact ? 23 : 28, fontWeight: 800, color: theme.text, marginTop: 3 }}>
            {resolvedTitle}
          </div>
        </div>
        <div
          style={{
            padding: "6px 12px",
            borderRadius: 8,
            border: `1px solid ${theme.border}`,
            backgroundColor: "rgba(0,0,0,0.35)",
            color: theme.textMuted,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.2,
          }}
        >
          ZOOM {curScale.toFixed(2)}x
        </div>
      </div>

      {/* Map Viewport with MapZoom camera transform */}
      <div style={{ position: "relative", flex: 1, marginTop: 12, borderRadius: 16, overflow: "hidden", border: `1px solid ${theme.border}` }}>
        <svg viewBox="0 0 900 640" style={{ width: "100%", height: "100%", display: "block" }}>
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 12 12"
              refX={9}
              refY={6}
              markerWidth={8}
              markerHeight={8}
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 11 6 L 0 11 z" fill={arrowColor} />
            </marker>
          </defs>

          {/* Background ocean / dó-paper tone */}
          <rect x={0} y={0} width={900} height={640} fill={isVietnam ? "#1A1816" : "#1C1917"} />

          {/* Lat/Long grid */}
          {[120, 240, 360, 480, 600, 720, 840].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={640} stroke={theme.gridColor} strokeWidth={1} />
          ))}
          {[100, 200, 300, 400, 500, 600].map((gy) => (
            <line key={`gy-${gy}`} x1={0} y1={gy} x2={900} y2={gy} stroke={theme.gridColor} strokeWidth={1} />
          ))}

          {/* MapZoom camera group */}
          <g transform={`translate(${450 + panX}, ${320 + panY}) scale(${curScale}) translate(-450, -320)`}>
            {isVietnam ? (
              <g>
                {/* Stylized topographic contours */}
                <ellipse cx={450} cy={320} rx={360} ry={250} fill="none" stroke="rgba(217,119,6,0.12)" strokeWidth={1.5} />
                <ellipse cx={450} cy={320} rx={250} ry={180} fill="none" stroke="rgba(217,119,6,0.16)" strokeWidth={1.5} />

                {/* Stylized Vietnam S-curve landmass */}
                <path
                  d="M 340 82 L 420 70 L 495 96 L 524 148 L 486 184 L 468 238 L 498 296 L 542 356 L 552 424 L 516 488 L 468 548 L 426 576 L 398 548 L 424 494 L 468 440 L 482 374 L 444 316 L 414 252 L 392 198 L 344 150 Z"
                  fill="#2E261E"
                  stroke="#D97706"
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                {/* Red River & Mekong Delta subtle accents */}
                <path d="M 368 112 Q 422 146 492 156" fill="none" stroke="#991B1B" strokeWidth={2.5} opacity={0.75} />
                <path d="M 432 500 Q 452 524 474 536" fill="none" stroke="#D97706" strokeWidth={2} opacity={0.65} />

                {/* Hoàng Sa & Trường Sa sovereign archipelagos */}
                <g opacity={0.85}>
                  <circle cx={652} cy={312} r={4} fill="#D97706" />
                  <circle cx={664} cy={318} r={3} fill="#D97706" />
                  <text x={658} y={338} textAnchor="middle" fill="#FEF3C7" fontSize={12} fontWeight={700}>
                    Hoàng Sa
                  </text>
                  <circle cx={676} cy={476} r={4} fill="#D97706" />
                  <circle cx={690} cy={486} r={3} fill="#D97706" />
                  <text x={682} y={506} textAnchor="middle" fill="#FEF3C7" fontSize={12} fontWeight={700}>
                    Trường Sa
                  </text>
                </g>
              </g>
            ) : (
              <g>
                {/* Topographic contour rings */}
                <path d="M 40 160 Q 220 110 420 180 T 860 150" fill="none" stroke="rgba(231,229,228,0.12)" strokeWidth={1.6} />
                <path d="M 40 460 Q 260 410 480 480 T 860 430" fill="none" stroke="rgba(231,229,228,0.12)" strokeWidth={1.6} />
                {/* Stylized Eurasia / Africa / Indo-Pacific landmasses */}
                <path
                  d="M 60 120 L 290 105 L 440 140 L 660 110 L 810 175 L 745 270 L 640 250 L 560 330 L 475 275 L 365 290 L 265 245 L 185 265 L 85 220 Z"
                  fill="#292524"
                  stroke="#A8A29E"
                  strokeWidth={2.2}
                />
                <path
                  d="M 110 285 L 250 278 L 295 390 L 235 535 L 145 505 L 95 385 Z"
                  fill="#292524"
                  stroke="#A8A29E"
                  strokeWidth={2.2}
                />
                <path
                  d="M 520 420 L 685 430 L 765 515 L 690 565 L 555 530 Z"
                  fill="#292524"
                  stroke="#A8A29E"
                  strokeWidth={2.2}
                />
                {/* Disputed border dash line */}
                <path
                  d="M 590 220 Q 655 245 715 295"
                  fill="none"
                  stroke={theme.danger}
                  strokeWidth={3}
                  strokeDasharray="8 6"
                  opacity={0.85}
                />
              </g>
            )}

            {/* Animated RouteArrows */}
            {resolvedRoutes.map((route, idx) => (
              <RouteArrow
                key={`route-${idx}`}
                route={route}
                progress={routeProgress}
                defaultColor={arrowColor}
                markerId={markerId}
                textColor={theme.text}
              />
            ))}

            {/* Pulsing Location Pins */}
            {resolvedPins.map((pin, idx) => {
              const pinSpring = spring({
                frame: Math.max(0, frame - idx * 6),
                fps,
                config: { damping: 14, stiffness: 120 },
              });
              const pinColor = pin.isDanger ? theme.danger : theme.accent;

              return (
                <g key={`${pin.label}-${idx}`} transform={`translate(${pin.x}, ${pin.y})`} opacity={pinSpring}>
                  {/* Pulsing radar ring */}
                  <circle
                    cx={0}
                    cy={0}
                    r={18 * pulse}
                    fill={pinColor}
                    fillOpacity={0.22}
                    stroke={pinColor}
                    strokeWidth={1.5}
                    strokeOpacity={0.55}
                  />
                  <circle cx={0} cy={0} r={7.5} fill={pinColor} stroke="#FFFFFF" strokeWidth={2.2} />
                  {/* Label tag */}
                  <g transform="translate(14, -18)">
                    <rect
                      x={0}
                      y={0}
                      width={Math.max(106, pin.label.length * 8.6 + 18)}
                      height={pin.year ? 38 : 24}
                      rx={6}
                      fill="rgba(20, 18, 17, 0.9)"
                      stroke={pinColor}
                      strokeWidth={1.4}
                    />
                    <text x={9} y={16} fill={theme.text} fontSize={13} fontWeight={800}>
                      {pin.label}
                    </text>
                    {pin.year && (
                      <text x={9} y={31} fill={pinColor} fontSize={11} fontWeight={700}>
                        {pin.year}
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};

export const VietnamMap: React.FC<Omit<TacticalMapProps, "variant">> = (props) => (
  <TacticalMap {...props} variant="vietnam" />
);
