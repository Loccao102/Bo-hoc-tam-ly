import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { BullHost } from "../components/BullHost";
import { FontStyles } from "../components/PaperElements";
import { FONT_FAMILY } from "../theme";
import { COW_MOOD_MAP, ShowrunnerBundle, getChannelTheme } from "./channelThemes";

export type ShowrunnerCoverV4Props = {
  bundle: ShowrunnerBundle;
  kickerOverride?: string;
  headlineOverride?: string;
  statBadge?: string;
};

const MONO = "'JetBrains Mono', 'Consolas', 'Courier New', monospace";

const resolveAsset = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

/**
 * High-CTR Auto Thumbnail Composition (16:9 & 9:16) for Engine E (v4) Channels:
 *  - global-biz  (Ledger & Lore)  -> Bloomberg Noir Obsidian & Gold + Comparison Spotlight + Archival Photo
 *  - vn-sport    (Sa Bàn 90')     -> Floodlight Stadium Turf + Tactical Pitch Arrows Overlay + Skewed Broadcast Type
 *  - vn-teardown (Bò Bóc Giá)     -> Ice-White CAD Blueprint + Price Split Callout + Tech BullHost Badge
 */
export const ShowrunnerCoverV4: React.FC<ShowrunnerCoverV4Props> = ({
  bundle,
  kickerOverride,
  headlineOverride,
  statBadge,
}) => {
  const { width, height } = useVideoConfig();
  const isLong = width > height;
  const theme = getChannelTheme(bundle.channel);
  const firstBeat = bundle.beats[0];
  const splitBeat = bundle.beats.find((b) => b.visual_module === "SplitCompare");
  const pitchBeat = bundle.beats.find((b) => b.visual_module === "TacticalPitch");
  const photoBeat = bundle.beats.find((b) => Boolean(b.asset_path));
  const photoUrl = resolveAsset(photoBeat?.asset_path);
  const cutoutBeat = bundle.beats.find((b: any) => Boolean(b.cutout_path));
  const cutoutUrl = resolveAsset((cutoutBeat as any)?.cutout_path);

  const titleText = headlineOverride || firstBeat?.headline || bundle.title;
  const kickerText = kickerOverride || firstBeat?.kicker || theme.name.toUpperCase();
  const badgeText = statBadge || firstBeat?.statCallout || theme.name.toUpperCase();

  /* ------------------------------------------------------------------------ */
  /* 0. BÒ HỌC VĂN (vn-lit) — Aged Cream Literary Editorial Cover             */
  /* ------------------------------------------------------------------------ */
  if (bundle.channel === "vn-lit") {
    const moodKey = bundle.beats.find((b) => b.cow_mood)?.cow_mood || "solemn";
    const mapping = COW_MOOD_MAP[moodKey] || COW_MOOD_MAP.solemn;
    const coverPhotoBeat = bundle.beats.find((b) => Boolean(b.asset_path));
    const bgLitUrl = resolveAsset(coverPhotoBeat?.asset_path);

    return (
      <AbsoluteFill style={{ backgroundColor: "#F5EFE2", color: "#172554", fontFamily: "'Noto Serif', Georgia, serif", overflow: "hidden" }}>
        <FontStyles />
        {bgLitUrl && (
          <Img
            src={bgLitUrl}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.24,
              filter: "grayscale(0.55) sepia(0.42) contrast(1.12)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(245,239,226,0.92) 0%, rgba(234,224,204,0.68) 48%, rgba(245,239,226,0.96) 100%)",
          }}
        />
        <AbsoluteFill style={{ padding: isLong ? "72px 84px" : "130px 56px 140px 56px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ padding: "8px 18px", borderRadius: 6, backgroundColor: "#881337", color: "#FAF6EE", fontFamily: MONO, fontSize: 20, fontWeight: 900, letterSpacing: 1.4 }}>
              BÒ HỌC VĂN
            </span>
            <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: "#B45309", letterSpacing: 1.2 }}>
              HỒ SƠ ĐỌC LẠI 22+
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ fontSize: isLong ? 74 : 78, fontWeight: 900, lineHeight: 1.08, color: "#172554" }}>
              {titleText}
            </div>
            <div style={{ width: 120, height: 6, backgroundColor: "#881337", borderRadius: 4 }} />
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ padding: "12px 22px", borderRadius: 10, border: "2.5px solid #881337", backgroundColor: "rgba(136,19,55,0.08)", fontFamily: MONO, fontSize: 24, fontWeight: 900, color: "#881337" }}>
              {badgeText}
            </div>
            <div style={{ transform: "scale(0.88)", transformOrigin: "bottom right" }}>
              <BullHost mood={mapping.mood} pose={mapping.pose} prop={mapping.prop} outfit="mind" lookAt={mapping.lookAt} mouthOpen={0.2} scale={1.15} />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* 1. BÒ BÓC GIÁ (vn-teardown) — CAD Blueprint + Price Split + BullHost     */
  /* ------------------------------------------------------------------------ */
  if (bundle.channel === "vn-teardown") {
    const splitVp = (splitBeat?.visualProps || {}) as Record<string, any>;
    const costBeat = bundle.beats.find((b) => b.visual_module === "CostBreakdown");
    const costVp = (costBeat?.visualProps || {}) as Record<string, any>;
    const statParts = (firstBeat?.statCallout || "").split(/\s+vs\s+/i).map((s) => s.trim()).filter(Boolean);
    const slices = Array.isArray(costVp.slices) ? costVp.slices : [];
    const firstSliceAmt = slices.length > 0 ? Number(slices[0]?.amount || 0) : 0;
    const retailNum = Number(costVp.retailPrice || 0);
    const fmt = (n: number) => `${Math.round(n).toLocaleString("de-DE")}đ`;
    const leftVal = splitVp.left?.value || (retailNum > 0 ? fmt(retailNum) : undefined) || statParts[0] || "65.000đ";
    const rightVal = splitVp.right?.value || (firstSliceAmt > 0 ? fmt(firstSliceAmt) : undefined) || statParts[1] || "11.800đ";
    const moodKey = firstBeat?.cow_mood || "detective";
    const mapping = COW_MOOD_MAP[moodKey] || COW_MOOD_MAP.detective;

    return (
      <AbsoluteFill style={{ backgroundColor: "#101216", color: "#FAF6EE", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <FontStyles />
        {photoUrl && (
          <Img
            src={photoUrl}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: photoUrl?.includes("boba_shop") ? "brightness(0.62) contrast(1.1) saturate(0.95)" : "brightness(0.45) contrast(1.12) saturate(0.85)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: isLong
              ? "linear-gradient(95deg, rgba(16,18,22,0.95) 0%, rgba(16,18,22,0.75) 55%, rgba(16,18,22,0.35) 100%)"
              : "linear-gradient(180deg, rgba(16,18,22,0.94) 0%, rgba(16,18,22,0.42) 48%, rgba(16,18,22,0.96) 100%)",
          }}
        />

        <AbsoluteFill
          style={{
            padding: isLong ? "72px 84px" : "140px 52px 150px 52px",
            display: "flex",
            flexDirection: isLong ? "row" : "column",
            justifyContent: "space-between",
            alignItems: isLong ? "center" : "stretch",
            gap: 28,
          }}
        >
          <div style={{ flex: isLong ? "0 0 60%" : undefined, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  padding: "7px 16px",
                  borderRadius: 6,
                  backgroundColor: "#F59E0B",
                  color: "#0B0D11",
                  fontFamily: MONO,
                  fontSize: isLong ? 19 : 21,
                  fontWeight: 900,
                  letterSpacing: 1.5,
                }}
              >
                {kickerText}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 900, color: "#94A3B8" }}>UNIT ECONOMICS</span>
            </div>

            <div
              style={{
                fontSize: isLong ? 76 : 74,
                fontWeight: 900,
                lineHeight: 1.06,
                letterSpacing: -0.8,
                color: "#FAF6EE",
                textShadow: "0 8px 28px rgba(0,0,0,0.85)",
              }}
            >
              {titleText}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: isLong ? "20px 26px" : "22px 26px",
                borderRadius: 14,
                backgroundColor: "#F6F1E5",
                color: "#171412",
                borderLeft: "7px solid #F59E0B",
                boxShadow: "0 24px 54px rgba(0,0,0,0.65)",
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 900, color: "#DC2626", letterSpacing: 1.4 }}>
                  GIÁ BÁN LẺ
                </div>
                <div style={{ fontSize: isLong ? 52 : 56, fontWeight: 900, color: "#DC2626", fontFamily: MONO, lineHeight: 1.05 }}>
                  {leftVal}
                </div>
              </div>
              <div style={{ width: 50, height: 50, borderRadius: "50%", backgroundColor: "#101216", color: "#FAF6EE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900 }}>
                →
              </div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 900, color: "#047857", letterSpacing: 1.4 }}>
                  GIÁ VỐN BOM
                </div>
                <div style={{ fontSize: isLong ? 52 : 56, fontWeight: 900, color: "#047857", fontFamily: MONO, lineHeight: 1.05 }}>
                  {rightVal}
                </div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: cutoutUrl && !photoUrl?.includes("boba_shop") ? "space-between" : "flex-end", minHeight: 0, gap: 18 }}>
            {cutoutUrl && !photoUrl?.includes("boba_shop") && (
              <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
                <Img
                  src={cutoutUrl}
                  style={{
                    maxWidth: "85%",
                    maxHeight: isLong ? 420 : 520,
                    objectFit: "contain",
                    filter: "drop-shadow(0 0 3px rgba(255,255,255,0.4)) drop-shadow(0 28px 46px rgba(0,0,0,0.9))",
                  }}
                />
              </div>
            )}
            <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div
                style={{
                  padding: "14px 24px",
                  borderRadius: 10,
                  backgroundColor: "#EF4444",
                  color: "#FFFFFF",
                  fontFamily: MONO,
                  fontSize: isLong ? 22 : 24,
                  fontWeight: 900,
                }}
              >
                {badgeText}
              </div>
              <div
                style={{
                  width: 170,
                  height: 170,
                  borderRadius: "50%",
                  backgroundColor: "#171B22",
                  border: "4px solid #F59E0B",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.65)",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <BullHost
                  mood={mapping.mood}
                  pose={mapping.pose}
                  prop={mapping.prop}
                  outfit="tech"
                  lookAt={mapping.lookAt}
                  mouthOpen={0.45}
                  chalkMode={false}
                  scale={0.62}
                />
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* 2. SA BÀN 90' (vn-sport) — Floodlight Turf + Tactical Pitch Overlay      */
  /* ------------------------------------------------------------------------ */
  if (bundle.channel === "vn-sport") {
    const pVp = (pitchBeat?.visualProps || {}) as Record<string, any>;
    const players: Array<{ number: number; label?: string; team: "home" | "away"; x: number; y: number }> =
      Array.isArray(pVp.players) ? pVp.players : [];
    const arrows: Array<{ from: [number, number]; to: [number, number]; dashed?: boolean; label?: string }> =
      Array.isArray(pVp.arrows) ? pVp.arrows : [];

    return (
      <AbsoluteFill style={{ backgroundColor: "#022C22", color: "#F8FAFC", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
        <FontStyles />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(175deg, #042F2E 0%, #064E3B 52%, #022C22 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(180deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 90px, transparent 90px, transparent 180px)",
          }}
        />
        {/* Stadium Floodlight Glows */}
        <div
          style={{
            position: "absolute",
            top: -220,
            left: -160,
            width: 780,
            height: 780,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(240,253,244,0.25) 0%, rgba(132,204,22,0.16) 36%, transparent 72%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -220,
            right: -160,
            width: 780,
            height: 780,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(240,253,244,0.22) 0%, rgba(132,204,22,0.14) 36%, transparent 72%)",
          }}
        />

        {/* Dynamic Tactical Pitch SVG Showcase */}
        <div
          style={{
            position: "absolute",
            ...(isLong
              ? { right: 56, top: 150, bottom: 130, width: 760 }
              : { left: 48, right: 48, top: 690, height: 760 }),
            borderRadius: 22,
            backgroundColor: "rgba(2, 34, 26, 0.92)",
            border: "3px solid rgba(132, 204, 22, 0.55)",
            boxShadow: "0 26px 64px rgba(0, 0, 0, 0.65)",
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 900, fontStyle: "italic", color: "#A3E635", letterSpacing: 1.5 }}>
              {pVp.formation || "3-2-5 TACTICAL BOARD"}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 800, color: "#A7F3D0" }}>
              {pVp.statNote || "LIVE TELEMETRY"}
            </span>
          </div>
          <svg viewBox="0 0 100 72" style={{ width: "100%", flex: 1, overflow: "visible" }}>
            <rect x="2" y="2" width="96" height="68" rx="2" fill="#065F46" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
            <line x1="50" y1="2" x2="50" y2="70" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" />
            <circle cx="50" cy="36" r="10" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" />
            <rect x="2" y="18" width="14" height="36" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" />
            <rect x="84" y="18" width="14" height="36" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" />
            {/* Half-space vertical guides */}
            <line x1="2" y1="22" x2="98" y2="22" stroke="rgba(163,230,53,0.22)" strokeDasharray="2 2" strokeWidth="0.5" />
            <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(163,230,53,0.22)" strokeDasharray="2 2" strokeWidth="0.5" />

            {arrows.map((a, idx) => {
              const x1 = 2 + (a.from[0] / 100) * 96;
              const y1 = 2 + (a.from[1] / 100) * 68;
              const x2 = 2 + (a.to[0] / 100) * 96;
              const y2 = 2 + (a.to[1] / 100) * 68;
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#A3E635"
                  strokeWidth="1.5"
                  strokeDasharray={a.dashed ? "2.4 1.8" : undefined}
                  strokeLinecap="round"
                />
              );
            })}
            {players.map((pl, idx) => {
              const rawX = typeof (pl as any).x === "number" ? (pl as any).x : ((pl as any).keyframes?.[0]?.x ?? 50);
              const rawY = typeof (pl as any).y === "number" ? (pl as any).y : ((pl as any).keyframes?.[0]?.y ?? 50);
              const px = 2 + (rawX / 100) * 96;
              const py = 2 + (rawY / 100) * 68;
              const isHome = pl.team === "home";
              return (
                <g key={idx} transform={`translate(${px}, ${py})`}>
                  <circle r="3.2" fill={isHome ? "#84CC16" : "#EF4444"} stroke="#FFFFFF" strokeWidth="0.7" />
                  <text y="1.1" textAnchor="middle" fill={isHome ? "#022C22" : "#FFFFFF"} fontSize="2.7" fontWeight="900">
                    {pl.number}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Editorial Sports Overlay */}
        <AbsoluteFill
          style={{
            padding: isLong ? "80px 84px" : "150px 56px 170px 56px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            maxWidth: isLong ? "56%" : "100%",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "10px 22px",
                backgroundColor: "#A3E635",
                color: "#022C22",
                fontSize: isLong ? 22 : 24,
                fontWeight: 900,
                fontStyle: "italic",
                letterSpacing: 1.8,
                transform: "skewX(-10deg)",
                borderRadius: 6,
                boxShadow: "0 10px 28px rgba(132,204,22,0.4)",
              }}
            >
              <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>{kickerText}</span>
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: isLong ? 82 : 80,
                fontWeight: 900,
                fontStyle: "italic",
                textTransform: "uppercase",
                lineHeight: 1.06,
                color: "#FFFFFF",
                textShadow: "0 8px 30px rgba(0,0,0,0.75)",
              }}
            >
              {titleText}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div
              style={{
                padding: "14px 24px",
                borderRadius: 12,
                backgroundColor: "rgba(2, 26, 20, 0.94)",
                border: "2.5px solid #A3E635",
                color: "#BEF264",
                fontSize: isLong ? 24 : 26,
                fontWeight: 900,
                fontStyle: "italic",
              }}
            >
              {badgeText}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, fontStyle: "italic", color: "#A3E635", letterSpacing: 1.6 }}>
              SA BÀN 90&apos;
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* 3. LEDGER & LORE (global-biz) — Bloomberg Noir Obsidian + Gold Spotlight */
  /* ------------------------------------------------------------------------ */
  const splitVp = (splitBeat?.visualProps || {}) as Record<string, any>;
  const leftVal = splitVp.left?.value;
  const rightVal = splitVp.right?.value;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080C12", color: "#F8FAFC", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <FontStyles />
      {/* Background Archival Photo with Dark Bloomberg Grade */}
      {photoUrl && (
        <Img
          src={photoUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "saturate(0.58) contrast(1.12) brightness(0.5)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(245,158,11,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isLong
            ? "linear-gradient(95deg, rgba(8,12,18,0.96) 0%, rgba(8,12,18,0.82) 55%, rgba(8,12,18,0.45) 100%)"
            : "linear-gradient(180deg, rgba(8,12,18,0.94) 0%, rgba(8,12,18,0.58) 46%, rgba(8,12,18,0.96) 100%)",
        }}
      />

      {/* Top Gold Terminal Ribbon */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          background: "linear-gradient(90deg, #F59E0B 0%, #EF4444 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          padding: isLong ? "76px 84px" : "170px 56px 180px 56px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 6,
                backgroundColor: "#F59E0B",
                color: "#080C12",
                fontFamily: MONO,
                fontSize: isLong ? 20 : 22,
                fontWeight: 900,
                letterSpacing: 1.8,
              }}
            >
              {kickerText}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: "#94A3B8", letterSpacing: 1.5 }}>
              FORENSIC AUDIT
            </span>
          </div>

          <div
            style={{
              marginTop: 24,
              maxWidth: isLong ? "70%" : "100%",
              fontSize: isLong ? 88 : 84,
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: -1,
              color: "#FFFFFF",
              textShadow: "0 10px 34px rgba(0,0,0,0.85)",
            }}
          >
            {titleText}
          </div>
        </div>

        {/* Centered 2.5D Hero Cutout (if available) */}
        {cutoutUrl && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
              minHeight: 0,
            }}
          >
            <Img
              src={cutoutUrl}
              style={{
                maxWidth: "88%",
                maxHeight: isLong ? 240 : 400,
                objectFit: "contain",
                filter: "drop-shadow(0 24px 44px rgba(0,0,0,0.75))",
              }}
            />
          </div>
        )}

        {/* Dramatic Price/Scale Comparison Card (if SplitCompare data exists) */}
        {leftVal && rightVal && (
          <div
            style={{
              alignSelf: isLong ? "flex-start" : "stretch",
              minWidth: isLong ? 640 : undefined,
              padding: "26px 32px",
              borderRadius: 16,
              backgroundColor: "rgba(15, 21, 32, 0.92)",
              border: "2px solid rgba(245, 158, 11, 0.55)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div>
              <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 900, color: "#EF4444", letterSpacing: 1.6 }}>
                {splitVp.left?.badge || "MARKET"}
              </div>
              <div style={{ fontSize: isLong ? 72 : 76, fontWeight: 900, color: "#EF4444", fontFamily: MONO, lineHeight: 1.05 }}>
                {leftVal}
              </div>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 900, color: "#94A3B8" }}>VS</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 900, color: "#F59E0B", letterSpacing: 1.6 }}>
                {splitVp.right?.badge || "ACTUAL"}
              </div>
              <div style={{ fontSize: isLong ? 72 : 76, fontWeight: 900, color: "#FCD34D", fontFamily: MONO, lineHeight: 1.05 }}>
                {rightVal}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div
            style={{
              padding: "14px 24px",
              borderRadius: 10,
              backgroundColor: "rgba(15, 21, 32, 0.94)",
              border: "2.5px solid #F59E0B",
              color: "#FCD34D",
              fontFamily: MONO,
              fontSize: isLong ? 24 : 26,
              fontWeight: 900,
            }}
          >
            {badgeText}
          </div>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.6, color: "#F8FAFC" }}>LEDGER &amp; LORE</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
