import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ShowrunnerBeat } from "./channelThemes";
import { V5_FONTS } from "../v5/fontsV5";
import { MarkerAnnotation } from "../v5/engines/history/ParallaxArchive25D";

/* -------------------------------------------------------------------------- */
/* Hybrid Sky Sports MNF × The Athletic Visual Suite for Sa Bàn 90' (v7)      */
/* ZERO Empty CSS Slop Boxes: 100% Real Verified Footballer & Stadium Photos  */
/* + 2.5D Depth Subject Cutouts + Torn-Paper Clippings + Opta Glass Telemetry  */
/* -------------------------------------------------------------------------- */

const SPORT = {
  obsidian: "#070B0E",
  crimson: "#DC2626",
  crimsonBright: "#EF4444",
  amber: "#F59E0B",
  gold: "#FBBF24",
  neon: "#A3E635",
  cyan: "#38BDF8",
  white: "#F8FAFC",
  muted: "#CBD5E1",
};

const resolveImg = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

/* ========================================================================== */
/* 1. BREAKING NEWS FRAME (Sky Sports MNF × Real Matchday Photo + 2.5D Depth) */
/* ========================================================================== */

export const BroadcastBreakingNews: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const pulse = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.22));
  const tickerX = -(frame * 2.8) % 900;

  const bgUrl = resolveImg(beat.asset_path || (typeof vp.src === "string" ? vp.src : "art/vs-s01/pep_guardiola.jpg"));
  const fgUrl = resolveImg(beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined));

  const bgScale = interpolate(frame, [0, 180], [1.03, 1.13], { extrapolateRight: "clamp" });
  const fgScale = interpolate(frame, [0, 180], [1.01, 1.16], { extrapolateRight: "clamp" });

  const badge = String(vp.badge || "BREAKING ANALYSIS");
  const desk = String(vp.desk || "SA BÀN 90' · PHÒNG TIN NGOẠI HẠNG ANH");
  const newsHeadline = String(vp.newsHeadline || beat.headline);
  const sublead = String(vp.sublead || "");
  const depthText = typeof vp.depthText === "string" ? vp.depthText : "";
  const tickerText = String(
    vp.ticker ||
      "TIN NÓNG SA BÀN 90'  ◆  INVERTED FULLBACK ĐỔI CẢ NGOẠI HẠNG ANH  ◆  MAN CITY 64.7% KIỂM SOÁT  ◆  "
  );
  const metaFacts: Array<{ label: string; value: string }> =
    Array.isArray(vp.facts) && vp.facts.length > 0 ? vp.facts : [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0A090C",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Full-Bleed Real Matchday Photograph */}
      {bgUrl && (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 25%",
            transform: `scale(${bgScale})`,
            filter: fgUrl ? "brightness(0.34) contrast(1.12) saturate(0.45) blur(4px)" : "brightness(0.82) contrast(1.08)",
          }}
        />
      )}

      {/* Deep Contrast Top Scrim so Depth Text & Cutout NEVER clash */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: fgUrl
            ? "linear-gradient(180deg, rgba(4,10,14,0.88) 0%, rgba(4,10,14,0.42) 34%, rgba(4,10,14,0.35) 56%, rgba(4,8,12,0.94) 84%, rgba(4,6,10,0.98) 100%)"
            : "linear-gradient(180deg, rgba(4,10,14,0.72) 0%, rgba(4,10,14,0.18) 32%, rgba(4,10,14,0.30) 56%, rgba(4,8,12,0.94) 84%, rgba(4,6,10,0.98) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Optional 2.5D Giant Depth Headline Clearly Above Subject Cutout */}
      {depthText && (
        <div
          style={{
            position: "absolute",
            top: isLong ? "5%" : "6%",
            left: 24,
            right: 24,
            textAlign: "center",
            fontFamily: V5_FONTS.serifEditorial,
            fontSize: isLong ? 108 : 104,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 0.94,
            color: "#F8FAFC",
            WebkitTextStroke: "2px rgba(4, 10, 14, 0.72)",
            textShadow: "0 10px 30px rgba(0,0,0,0.98), 0 2px 10px rgba(0,0,0,0.95)",
            zIndex: 2,
          }}
        >
          {depthText}
        </div>
      )}

      {/* Foreground Subject Cutout (Positioned Below Depth Text for Clean Readability) */}
      {fgUrl && (
        <Img
          src={fgUrl}
          style={{
            position: "absolute",
            left: "50%",
            bottom: isLong ? 120 : 185,
            width: isLong ? "58%" : "88%",
            height: isLong ? "72%" : "58%",
            objectFit: "contain",
            transform: `translateX(-50%) scale(${fgScale})`,
            filter: "contrast(1.06) brightness(1.05) drop-shadow(0 0 2px rgba(255,255,255,0.55)) drop-shadow(0 24px 44px rgba(0,0,0,0.94))",
            zIndex: 3,
          }}
        />
      )}

      {/* Lower-Third High-Contrast Broadcast Desk Card */}
      <div
        style={{
          position: "absolute",
          left: isLong ? 42 : 28,
          right: isLong ? 42 : 28,
          bottom: 54,
          zIndex: 6,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: isLong ? "18px 24px" : "18px 22px",
          borderRadius: 14,
          backgroundColor: "rgba(6, 12, 18, 0.88)",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.78)",
          opacity: slam,
          transform: `translateY(${interpolate(slam, [0, 1], [16, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              backgroundColor: SPORT.crimson,
              color: "#FFFFFF",
              fontFamily: V5_FONTS.mono,
              fontSize: isLong ? 16 : 20,
              fontWeight: 900,
              letterSpacing: 1.4,
              borderRadius: 4,
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: pulse }} />
            {badge}
          </div>
          <span style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 15 : 18, fontWeight: 800, color: "#FEF08A", letterSpacing: 1.0 }}>
            {desk}
          </span>
        </div>

        <div style={{ borderLeft: `6px solid ${SPORT.crimsonBright}`, paddingLeft: 18 }}>
          <div
            style={{
              fontFamily: V5_FONTS.serifEditorial,
              fontSize: isLong ? 38 : 44,
              fontWeight: 800,
              lineHeight: 1.12,
              color: SPORT.white,
              textShadow: "0 4px 20px rgba(0,0,0,0.95)",
            }}
          >
            {newsHeadline}
          </div>
          {sublead && (
            <div style={{ marginTop: 8, fontSize: isLong ? 20 : 24, fontWeight: 600, color: "#E2E8F0", lineHeight: 1.35 }}>
              {sublead}
            </div>
          )}
        </div>

        {metaFacts.length > 0 && (
          <div style={{ display: "flex", gap: 20, borderTop: "1px solid rgba(255,255,255,0.22)", paddingTop: 12 }}>
            {metaFacts.slice(0, 3).map((f, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 14 : 16, fontWeight: 800, color: "#FCA5A5", letterSpacing: 0.8 }}>
                  {f.label}
                </div>
                <div style={{ fontSize: isLong ? 20 : 23, fontWeight: 900, color: SPORT.white, marginTop: 3 }}>{f.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Live Red Broadcast Ticker */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isLong ? 38 : 44,
          backgroundColor: SPORT.crimson,
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          fontFamily: V5_FONTS.mono,
          fontSize: isLong ? 15 : 18,
          fontWeight: 900,
          letterSpacing: 1.1,
          zIndex: 8,
        }}
      >
        <div style={{ whiteSpace: "nowrap", transform: `translateX(${tickerX}px)` }}>{tickerText.repeat(4)}</div>
      </div>

      {beat.source_credit && (
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 18,
            zIndex: 8,
            fontFamily: V5_FONTS.mono,
            fontSize: 11,
            color: "rgba(255,255,255,0.68)",
            textShadow: "0 1px 6px rgba(0,0,0,0.95)",
          }}
        >
          {beat.source_credit}
        </div>
      )}
    </div>
  );
};

/* ========================================================================== */
/* 2. DRAMA QUOTE FRAME (Full-Bleed Portrait × Torn Press Clipping)           */
/* ========================================================================== */

export const BroadcastDramaQuote: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 78 } });
  const highlightSweep = interpolate(frame, [12, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgScale = interpolate(frame, [0, 180], [1.02, 1.12], { extrapolateRight: "clamp" });

  const bgUrl = resolveImg(beat.asset_path || (typeof vp.src === "string" ? vp.src : "art/vs-s01/joao_cancelo.jpg"));
  const fgUrl = resolveImg(beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined));

  const quoteBefore = String(vp.quoteBefore || "");
  const quoteHighlight = String(vp.quoteHighlight || beat.headline);
  const quoteAfter = String(vp.quoteAfter || "");
  const speaker = String(vp.speaker || "JOÃO CANCELO × PEP GUARDIOLA");
  const context = String(vp.context || "ETIHAD STADIUM · THÁNG 1/2023");
  const consequence = String(vp.consequence || "");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#110B09",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Full-Bleed High-Contrast Portrait Background */}
      {bgUrl && (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 20%",
            transform: `scale(${bgScale})`,
            filter: fgUrl ? "grayscale(0.35) brightness(0.36) contrast(1.14) blur(3.2px)" : "grayscale(0.35) sepia(0.22) contrast(1.18) brightness(0.62)",
          }}
        />
      )}

      {fgUrl && (
        <Img
          src={fgUrl}
          style={{
            position: "absolute",
            right: isLong ? 20 : -30,
            top: 20,
            width: isLong ? "52%" : "82%",
            height: "75%",
            objectFit: "contain",
            transform: `scale(${bgScale})`,
            filter: "contrast(1.06) brightness(1.06) drop-shadow(0 0 3px rgba(255,255,255,0.42)) drop-shadow(-14px 20px 36px rgba(0,0,0,0.9))",
            zIndex: 2,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(14,10,8,0.72) 0%, rgba(14,10,8,0.18) 34%, rgba(14,10,8,0.88) 72%, rgba(10,8,6,0.97) 100%)",
          zIndex: 3,
          pointerEvents: "none",
        }}
      />

      {/* Tactile Torn Archival Newsprint Clipping Over Real Portrait */}
      <div
        style={{
          position: "absolute",
          left: isLong ? 42 : 34,
          right: isLong ? 42 : 34,
          bottom: 24,
          zIndex: 6,
          backgroundColor: "#F2E9D8",
          color: "#1B1712",
          padding: isLong ? "24px 28px" : "24px 26px",
          clipPath:
            "polygon(0% 1%, 6% 0%, 13% 2%, 22% 0%, 34% 2%, 48% 0%, 62% 2%, 77% 0%, 89% 2%, 100% 0%, 99% 98%, 88% 100%, 72% 98%, 55% 100%, 38% 98%, 20% 100%, 6% 98%, 0% 100%)",
          boxShadow: "0 24px 55px rgba(0,0,0,0.85)",
          transform: `rotate(-0.6deg) translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: V5_FONTS.mono,
            fontSize: isLong ? 14 : 17,
            fontWeight: 800,
            color: "#991B1B",
            letterSpacing: 1.2,
            borderBottom: "2px solid rgba(27,23,18,0.25)",
            paddingBottom: 8,
            marginBottom: 14,
          }}
        >
          <span>{speaker}</span>
          <span>{context}</span>
        </div>

        <div
          style={{
            fontFamily: V5_FONTS.serifEditorial,
            fontSize: isLong ? 30 : 35,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 1.32,
            color: "#1B1712",
          }}
        >
          <span>“{quoteBefore}</span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(245, 158, 11, 0.85) ${Math.round(highlightSweep * 100)}%, rgba(245, 158, 11, 0.14) ${Math.round(highlightSweep * 100)}%)`,
              fontWeight: 900,
              padding: "1px 6px",
              boxDecorationBreak: "clone",
            }}
          >
            {quoteHighlight}
          </span>
          <span>{quoteAfter}”</span>
        </div>

        {consequence && (
          <div style={{ marginTop: 14, fontSize: isLong ? 19 : 22, fontWeight: 800, color: "#44403C", lineHeight: 1.36 }}>
            {consequence}
          </div>
        )}
      </div>

      {beat.source_credit && (
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 18,
            zIndex: 8,
            fontFamily: V5_FONTS.mono,
            fontSize: 11,
            color: "rgba(255,255,255,0.68)",
            textShadow: "0 1px 6px rgba(0,0,0,0.95)",
          }}
        >
          {beat.source_credit}
        </div>
      )}
    </div>
  );
};

/* ========================================================================== */
/* 3. PLAYER STAT CARD (Real 2.5D Player Portrait + Minimal Opta Radar)       */
/* ========================================================================== */

interface RadarAxis {
  label: string;
  value: number;
}

const DEFAULT_AXES: RadarAxis[] = [
  { label: "Chuyền tịnh tiến", value: 94 },
  { label: "Chính xác", value: 93 },
  { label: "Thoát pressing", value: 91 },
  { label: "Đọc vị trí", value: 96 },
  { label: "Thu hồi bóng", value: 87 },
  { label: "Tranh chấp", value: 84 },
];

export const BroadcastPlayerStatCard: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const grow = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 18, stiffness: 70 } });
  const bgUrl = resolveImg(beat.asset_path || (typeof vp.src === "string" ? vp.src : "art/vs-s01/john_stones.jpg"));
  const fgUrl = resolveImg(beat.cutout_path || (typeof vp.cutoutSrc === "string" ? vp.cutoutSrc : undefined));
  const bgScale = interpolate(frame, [0, 180], [1.02, 1.1], { extrapolateRight: "clamp" });

  const playerName = String(vp.playerName || "JOHN STONES");
  const jerseyNumber = String(vp.jerseyNumber || "05");
  const clubSeason = String(vp.clubSeason || "MANCHESTER CITY · TREBLE 2022–23");
  const rating = String(vp.rating || "9.1");
  const axes: RadarAxis[] = Array.isArray(vp.axes) && vp.axes.length >= 5 ? vp.axes.slice(0, 6) : DEFAULT_AXES;
  const kpis: Array<{ label: string; value: string; accent?: boolean }> =
    Array.isArray(vp.kpis) && vp.kpis.length > 0
      ? vp.kpis
      : [
          { label: "CHUYỀN CHÍNH XÁC", value: "93.4%", accent: true },
          { label: "xGA ĐỘI NHÀ", value: "32.1" },
          { label: "BÀN THUA / MÙA", value: "33" },
        ];

  const cx = 230;
  const cy = 190;
  const maxR = 112;
  const count = axes.length;
  const vertexAt = (i: number, frac: number): [number, number] => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * maxR * frac, cy + Math.sin(angle) * maxR * frac];
  };
  const dataPoints = axes
    .map((a, i) => vertexAt(i, Math.max(0.15, Math.min(1, a.value / 100)) * grow).map((v) => v.toFixed(1)).join(","))
    .join(" ");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#041216",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Full-Bleed Real Player Stadium/Portrait Backdrop */}
      {bgUrl && (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 18%",
            transform: `scale(${bgScale})`,
            filter: fgUrl ? "brightness(0.34) contrast(1.12) saturate(0.5) blur(3.6px)" : "brightness(0.68) contrast(1.1)",
          }}
        />
      )}

      {/* 2.5D Giant Jersey Number Sitting BEHIND Player Cutout */}
      <div
        style={{
          position: "absolute",
          right: isLong ? 40 : 28,
          top: isLong ? 14 : 6,
          fontFamily: V5_FONTS.mono,
          fontSize: isLong ? 210 : 230,
          fontWeight: 800,
          lineHeight: 0.9,
          color: "rgba(56, 189, 248, 0.72)",
          textShadow: "0 10px 32px rgba(0,0,0,0.9)",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        #{jerseyNumber}
      </div>

      {/* Real Player Subject Cutout */}
      {fgUrl && (
        <Img
          src={fgUrl}
          style={{
            position: "absolute",
            right: isLong ? "4%" : "-6%",
            top: 8,
            width: isLong ? "54%" : "78%",
            height: "62%",
            objectFit: "contain",
            transform: `scale(${bgScale})`,
            filter: "contrast(1.06) brightness(1.06) drop-shadow(0 0 3px rgba(255,255,255,0.44)) drop-shadow(0 24px 40px rgba(0,0,0,0.92))",
            zIndex: 3,
          }}
        />
      )}

      {/* Clean Gradient Scrim Transitioning Into Telemetry Sheet */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(4,18,22,0.58) 0%, rgba(4,18,22,0.12) 28%, rgba(4,14,18,0.86) 52%, rgba(3,10,14,0.97) 100%)",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />

      {/* Top Left Player Identity Over Backdrop */}
      <div style={{ position: "absolute", top: 24, left: 34, zIndex: 6, maxWidth: "66%" }}>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 15 : 18, fontWeight: 800, letterSpacing: 1.2, color: SPORT.cyan }}>
          {clubSeason}
        </div>
        <div
          style={{
            fontFamily: V5_FONTS.serifEditorial,
            fontSize: isLong ? 46 : 52,
            fontWeight: 800,
            color: SPORT.white,
            lineHeight: 1.06,
            textShadow: "0 4px 18px rgba(0,0,0,0.95)",
            marginTop: 4,
          }}
        >
          {playerName}
        </div>
        <div
          style={{
            marginTop: 10,
            display: "inline-flex",
            alignItems: "baseline",
            gap: 10,
            borderLeft: `4px solid ${SPORT.neon}`,
            paddingLeft: 12,
          }}
        >
          <span style={{ fontFamily: V5_FONTS.mono, fontSize: 36, fontWeight: 900, color: SPORT.neon }}>{rating}</span>
          <span style={{ fontFamily: V5_FONTS.mono, fontSize: 16, fontWeight: 800, color: SPORT.muted }}>OPTA INDEX</span>
        </div>
      </div>

      {/* Lower Translucent Opta Radar + 3 KPI Strip */}
      <div
        style={{
          position: "absolute",
          left: 28,
          right: 28,
          bottom: 18,
          height: isLong ? "54%" : "52%",
          zIndex: 6,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg viewBox="0 0 460 380" style={{ width: "100%", height: "100%" }}>
            {[0.33, 0.66, 1.0].map((r, ri) => (
              <polygon
                key={ri}
                points={axes.map((_, i) => vertexAt(i, r).map((v) => v.toFixed(1)).join(",")).join(" ")}
                fill={ri === 2 ? "rgba(56, 189, 248, 0.06)" : "none"}
                stroke="rgba(226, 232, 240, 0.22)"
                strokeWidth={1.2}
              />
            ))}
            {axes.map((a, i) => {
              const [ex, ey] = vertexAt(i, 1.0);
              const [lx, ly] = vertexAt(i, 1.26);
              const [dx, dy] = vertexAt(i, Math.max(0.15, Math.min(1, a.value / 100)) * grow);
              return (
                <g key={i}>
                  <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(226, 232, 240, 0.2)" strokeWidth={1} />
                  <circle cx={dx} cy={dy} r={6} fill={SPORT.neon} stroke="#030A0E" strokeWidth={2.2} />
                  <text x={lx} y={ly - 4} textAnchor="middle" fill={SPORT.white} fontSize={16} fontWeight={800} fontFamily={V5_FONTS.sans}>
                    {a.label}
                  </text>
                  <text x={lx} y={ly + 16} textAnchor="middle" fill={SPORT.cyan} fontSize={16} fontWeight={900} fontFamily={V5_FONTS.mono}>
                    {Math.round(a.value * grow)}
                  </text>
                </g>
              );
            })}
            <polygon points={dataPoints} fill="rgba(163, 230, 53, 0.28)" stroke={SPORT.neon} strokeWidth={3} strokeLinejoin="round" />
          </svg>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(3, kpis.length)}, 1fr)`,
            gap: 12,
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: 12,
          }}
        >
          {kpis.slice(0, 3).map((k, idx) => (
            <div key={idx} style={{ borderLeft: `4px solid ${k.accent ? SPORT.neon : SPORT.cyan}`, paddingLeft: 12 }}>
              <div style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 13 : 15, fontWeight: 800, color: SPORT.muted, letterSpacing: 0.8 }}>
                {k.label}
              </div>
              <div style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 26 : 30, fontWeight: 900, color: k.accent ? SPORT.neon : SPORT.white }}>
                {k.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {beat.source_credit && (
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 18,
            zIndex: 8,
            fontFamily: V5_FONTS.mono,
            fontSize: 11,
            color: "rgba(255,255,255,0.68)",
          }}
        >
          {beat.source_credit}
        </div>
      )}
    </div>
  );
};

/* ========================================================================== */
/* 4. SOCIAL BUZZ / FAN DEBATE POLL (Over Real Etihad Stadium Atmosphere)     */
/* ========================================================================== */

interface DebatePost {
  author: string;
  handle: string;
  stance: string;
  text: string;
  isPro?: boolean;
}

export const BroadcastSocialBuzz: React.FC<{
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  isLong: boolean;
}> = ({ vp, beat, isLong }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 88 } });
  const barAnim = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 20, stiffness: 65 } });
  const bgUrl = resolveImg(beat.asset_path || (typeof vp.src === "string" ? vp.src : "art/vs-s01/etihad_stadium.jpg"));

  const question = String(vp.question || beat.headline);
  const proLabel = String(vp.proLabel || "ỦNG HỘ BÓ TRONG");
  const conLabel = String(vp.conLabel || "CHỌN CHỒNG CÁNH");
  const proPct = typeof vp.proPct === "number" ? vp.proPct : 64;
  const conPct = 100 - proPct;
  const votesLabel = String(vp.votesLabel || "18.420 LƯỢT BÌNH CHỌN · SA BÀN 90'");
  const posts: DebatePost[] = Array.isArray(vp.posts) ? vp.posts.slice(0, 2) : [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#080D14",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {bgUrl && (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.32) contrast(1.12) blur(2px)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(6,10,16,0.75) 0%, rgba(6,10,16,0.52) 50%, rgba(6,10,16,0.92) 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 3,
          height: "100%",
          padding: isLong ? "26px 36px" : "30px 30px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 15 : 18, fontWeight: 800, letterSpacing: 1.4, color: SPORT.neon }}>
            ◆ TRANH LUẬN CỘNG ĐỒNG · POLL TRỰC TIẾP
          </div>
          <div style={{ marginTop: 8, fontFamily: V5_FONTS.serifEditorial, fontSize: isLong ? 34 : 40, fontWeight: 800, color: SPORT.white, lineHeight: 1.18 }}>
            {question}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, justifyContent: "center" }}>
          {posts.map((p, idx) => {
            const cardAnim = spring({ frame: Math.max(0, frame - idx * 7), fps, config: { damping: 18, stiffness: 90 } });
            const accent = p.isPro ? SPORT.neon : SPORT.crimsonBright;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: "rgba(10, 15, 24, 0.86)",
                  backdropFilter: "blur(8px)",
                  borderLeft: `6px solid ${accent}`,
                  padding: "20px 24px",
                  opacity: cardAnim,
                  transform: `translateX(${interpolate(cardAnim, [0, 1], [idx === 0 ? -20 : 20, 0])}px)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <span style={{ fontSize: isLong ? 20 : 23, fontWeight: 900, color: SPORT.white }}>{p.author}</span>
                    <span style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 14 : 16, color: SPORT.muted }}>{p.handle}</span>
                  </div>
                  <span style={{ fontFamily: V5_FONTS.mono, fontSize: isLong ? 13 : 16, fontWeight: 900, color: accent }}>{p.stance}</span>
                </div>
                <div style={{ fontSize: isLong ? 22 : 25, fontWeight: 600, color: "#F1F5F9", lineHeight: 1.38 }}>“{p.text}”</div>
              </div>
            );
          })}
        </div>

        <div style={{ opacity: enter }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: V5_FONTS.mono, fontSize: isLong ? 18 : 21, fontWeight: 900, marginBottom: 10 }}>
            <span style={{ color: SPORT.neon }}>{proLabel} · {Math.round(proPct * barAnim)}%</span>
            <span style={{ color: "#FCA5A5" }}>{Math.round(conPct * barAnim)}% · {conLabel}</span>
          </div>
          <div style={{ height: 18, backgroundColor: "rgba(255,255,255,0.16)", display: "flex", overflow: "hidden", borderRadius: 4 }}>
            <div style={{ width: `${proPct * barAnim}%`, backgroundColor: SPORT.neon, height: "100%" }} />
            <div style={{ width: `${conPct * barAnim}%`, backgroundColor: SPORT.crimsonBright, height: "100%" }} />
          </div>
          <div style={{ marginTop: 10, fontFamily: V5_FONTS.mono, fontSize: isLong ? 14 : 16, fontWeight: 700, color: SPORT.muted, textAlign: "right" }}>
            {votesLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
