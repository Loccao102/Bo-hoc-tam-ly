import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { V5_FONTS } from "../../fontsV5";

const resolveSrc = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

const C = {
  obsidian: "#0B0F17",
  ink: "#0F172A",
  white: "#FFFFFF",
  muted: "#CBD5E1",
  coral: "#F43F5E",
  emerald: "#10B981",
  amber: "#F59E0B",
  sky: "#38BDF8",
};

/* -------------------------------------------------------------------------- */
/* 1. Full-Bleed Real Photo + Kinetic Magazine Slam (Hook / Reality Scene)    */
/* -------------------------------------------------------------------------- */

export const CinemaPhotoHookV11: React.FC<{
  src?: string;
  eyebrow?: string;
  headline: string;
  strikePrice?: string;
  revealPrice?: string;
  revealSub?: string;
  calloutBadge?: string;
  compact?: boolean;
}> = ({
  src,
  eyebrow = "BÓC TRẦN SỰ THẬT",
  headline,
  strikePrice,
  revealPrice,
  revealSub,
  calloutBadge,
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const url = resolveSrc(src);

  const zoom = interpolate(frame, [0, 180], [1.04, 1.15], { extrapolateRight: "clamp" });
  const panY = interpolate(frame, [0, 180], [0, -18], { extrapolateRight: "clamp" });
  const titlePop = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const slamPop = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 10, stiffness: 210 } });
  const slashProgress = interpolate(frame, [10, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {/* Full-bleed authentic real photography */}
      {url && (
        <Img
          src={url}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom}) translateY(${panY}px)`,
            filter: "contrast(1.08) saturate(1.12) brightness(0.76)",
          }}
        />
      )}

      {/* Rich Editorial Top + Bottom Cinema Gradients */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,12,20,0.88) 0%, rgba(8,12,20,0.22) 36%, rgba(8,12,20,0.25) 56%, rgba(8,12,20,0.92) 86%, rgba(8,12,20,0.98) 100%)",
        }}
      />

      {/* Top Editorial Magazine Headline */}
      <div
        style={{
          position: "absolute",
          top: compact ? 116 : 92,
          left: compact ? 40 : 68,
          right: compact ? 40 : 68,
          opacity: titlePop,
          transform: `translateY(${interpolate(titlePop, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 16px",
            borderRadius: 999,
            backgroundColor: C.coral,
            color: C.white,
            fontSize: compact ? 18 : 16,
            fontWeight: 900,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            boxShadow: "0 10px 24px rgba(244, 63, 94, 0.45)",
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: compact ? 58 : 52,
            fontWeight: 900,
            color: C.white,
            lineHeight: 1.1,
            letterSpacing: -1.3,
            textShadow: "0 8px 30px rgba(0,0,0,0.75)",
          }}
        >
          {headline}
        </div>
      </div>

      {/* Center-Lower Explosive Price Slash & Reveal Sticker */}
      {(strikePrice || revealPrice || calloutBadge) && (
        <div
          style={{
            position: "absolute",
            left: compact ? 40 : 68,
            right: compact ? 40 : 68,
            bottom: compact ? 370 : 210,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          {strikePrice && (
            <div style={{ position: "relative", display: "inline-block" }}>
              <span
                style={{
                  fontSize: compact ? 54 : 44,
                  fontWeight: 900,
                  color: "rgba(255,255,255,0.78)",
                  fontVariantNumeric: "tabular-nums",
                  textShadow: "0 4px 16px rgba(0,0,0,0.8)",
                }}
              >
                {strikePrice}
              </span>
              <div
                style={{
                  position: "absolute",
                  left: -8,
                  right: -8,
                  top: "50%",
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: C.coral,
                  transform: `rotate(-5deg) scaleX(${slashProgress})`,
                  transformOrigin: "left center",
                  boxShadow: "0 4px 14px rgba(244,63,94,0.65)",
                }}
              />
            </div>
          )}

          {revealPrice && (
            <div
              style={{
                padding: compact ? "16px 28px" : "14px 24px",
                borderRadius: 22,
                backgroundColor: "rgba(11, 15, 23, 0.88)",
                border: `2.5px solid ${C.amber}`,
                boxShadow: "0 20px 44px rgba(0,0,0,0.65)",
                backdropFilter: "blur(10px)",
                transform: `scale(${interpolate(slamPop, [0, 1], [1.35, 1])})`,
                opacity: slamPop,
              }}
            >
              <div
                style={{
                  fontSize: compact ? 72 : 56,
                  fontWeight: 900,
                  color: C.amber,
                  lineHeight: 1.0,
                  letterSpacing: -1.5,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {revealPrice}
              </div>
              {revealSub && (
                <div style={{ marginTop: 6, fontSize: compact ? 24 : 20, fontWeight: 800, color: C.white }}>
                  {revealSub}
                </div>
              )}
            </div>
          )}

          {calloutBadge && !revealPrice && (
            <div
              style={{
                padding: "14px 24px",
                borderRadius: 18,
                backgroundColor: "rgba(16, 185, 129, 0.94)",
                color: C.white,
                fontSize: compact ? 28 : 22,
                fontWeight: 900,
                boxShadow: "0 16px 36px rgba(0,0,0,0.5)",
                transform: `scale(${slamPop})`,
              }}
            >
              {calloutBadge}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Real-vs-Fake Split Screen Photo Reveal (Animated Glowing Divider!)      */
/* -------------------------------------------------------------------------- */

export const SplitTruthWipeV11: React.FC<{
  topSrc?: string;
  bottomSrc?: string;
  topTag?: string;
  topTitle?: string;
  topPrice?: string;
  bottomTag?: string;
  bottomTitle?: string;
  bottomPrice?: string;
  compact?: boolean;
}> = ({
  topSrc,
  bottomSrc,
  topTag = "HÀNG THẬT · CEREMONIAL UJI",
  topTitle = "Bột Matcha Nhật chuẩn",
  topPrice = "8–15 TRIỆU / KG",
  bottomTag = "THỰC TẾ ĐA SỐ QUÁN",
  bottomTitle = "Bột vụ 2–3 / Pha hương",
  bottomPrice = "CHỈ 3.000Đ / LY",
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uTop = resolveSrc(topSrc);
  const uBot = resolveSrc(bottomSrc);

  const wipe = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 85 } });
  const zoom = interpolate(frame, [0, 180], [1.03, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {/* Top Half: Authentic High-Grade Reality */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "50%", overflow: "hidden" }}>
        {uTop && (
          <Img
            src={uTop}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoom})`,
              filter: "brightness(0.68) contrast(1.08) saturate(1.15)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(8,12,20,0.82) 0%, rgba(8,12,20,0.35) 55%, rgba(8,12,20,0.82) 100%)",
          }}
        />
        <div style={{ position: "absolute", top: compact ? 130 : 88, left: 40, right: 40 }}>
          <span
            style={{
              padding: "7px 16px",
              borderRadius: 999,
              backgroundColor: C.emerald,
              color: C.white,
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {topTag}
          </span>
          <div style={{ fontSize: compact ? 42 : 36, fontWeight: 900, color: C.white, marginTop: 12, textShadow: "0 6px 22px rgba(0,0,0,0.75)" }}>
            {topTitle}
          </div>
          <div style={{ fontSize: compact ? 64 : 50, fontWeight: 900, color: "#6EE7B7", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {topPrice}
          </div>
        </div>
      </div>

      {/* Bottom Half: Commercial Trick Reveal (slides up with crisp divider!) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "50%",
          overflow: "hidden",
          transform: `translateY(${interpolate(wipe, [0, 1], [120, 0])}px)`,
          opacity: wipe,
        }}
      >
        {uBot && (
          <Img
            src={uBot}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoom})`,
              filter: "brightness(0.60) contrast(1.12) saturate(0.95)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(15,8,14,0.82) 0%, rgba(15,8,14,0.42) 45%, rgba(8,12,20,0.96) 100%)",
          }}
        />
        <div style={{ position: "absolute", top: 44, left: 40, right: 40 }}>
          <span
            style={{
              padding: "7px 16px",
              borderRadius: 999,
              backgroundColor: C.coral,
              color: C.white,
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {bottomTag}
          </span>
          <div style={{ fontSize: compact ? 42 : 36, fontWeight: 900, color: C.white, marginTop: 12, textShadow: "0 6px 22px rgba(0,0,0,0.75)" }}>
            {bottomTitle}
          </div>
          <div style={{ fontSize: compact ? 66 : 52, fontWeight: 900, color: C.amber, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {bottomPrice}
          </div>
        </div>
      </div>

      {/* Glowing Horizontal Split Razor Line + VS Pill */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          height: 5,
          backgroundColor: C.white,
          boxShadow: "0 0 24px rgba(255,255,255,0.85)",
          transform: "translateY(-50%)",
          zIndex: 8,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "50%",
          right: 44,
          transform: `translateY(-50%) scale(${wipe})`,
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: C.obsidian,
          border: `3px solid ${C.white}`,
          color: C.amber,
          fontSize: 24,
          fontWeight: 900,
          zIndex: 9,
          boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
        }}
      >
        VS
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. High-Drama Ticking Odometer Shock Number (Zero Boring Progress Bars!)   */
/* -------------------------------------------------------------------------- */

export const OdometerShockV11: React.FC<{
  bgSrc?: string;
  kicker?: string;
  headline: string;
  fromValue?: number;
  toValue?: number;
  suffix?: string;
  shockTag?: string;
  subline?: string;
  compact?: boolean;
}> = ({
  bgSrc,
  kicker = "SỰ THẬT CHẤN ĐỘNG",
  headline,
  fromValue = 75000,
  toValue = 3000,
  suffix = "đ",
  shockTag = "CHỈ BẰNG 4% GIÁ BÁN!",
  subline = "Rẻ hơn cả cái ly nhựa và cục đá bên trong",
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const url = resolveSrc(bgSrc);

  const countProgress = interpolate(frame, [8, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - countProgress, 3);
  const currentNum = Math.round(fromValue + (toValue - fromValue) * eased);
  const formatted = `${currentNum.toLocaleString("de-DE")}${suffix}`;

  const slam = spring({ frame: Math.max(0, frame - 44), fps, config: { damping: 10, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#090D16", fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {url && (
        <Img
          src={url}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.24) blur(14px) saturate(1.1)",
            transform: "scale(1.12)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(244,63,94,0.18) 0%, rgba(9,13,22,0.92) 72%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: compact ? "160px 44px 360px 44px" : "110px 80px 180px 80px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(244,63,94,0.18)",
            border: `1.5px solid ${C.coral}`,
            color: "#FDA4AF",
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          {kicker}
        </div>

        <div style={{ fontSize: compact ? 42 : 36, fontWeight: 800, color: C.muted, lineHeight: 1.2, maxWidth: 860 }}>
          {headline}
        </div>

        {/* GIANT Ticking Odometer Number */}
        <div
          style={{
            fontSize: compact ? 136 : 122,
            fontWeight: 900,
            color: countProgress > 0.85 ? C.amber : C.white,
            lineHeight: 0.98,
            letterSpacing: -3,
            fontVariantNumeric: "tabular-nums",
            textShadow: "0 16px 48px rgba(245, 158, 11, 0.35)",
          }}
        >
          {formatted}
        </div>

        {/* Slammed Verdict Badge */}
        <div
          style={{
            padding: "14px 28px",
            borderRadius: 16,
            backgroundColor: C.coral,
            color: C.white,
            fontSize: compact ? 30 : 26,
            fontWeight: 900,
            letterSpacing: 0.6,
            boxShadow: "0 18px 40px rgba(244,63,94,0.45)",
            transform: `scale(${interpolate(slam, [0, 1], [1.6, 1])}) rotate(-2deg)`,
            opacity: frame >= 44 ? slam : 0,
          }}
        >
          {shockTag}
        </div>

        {subline && (
          <div style={{ fontSize: compact ? 28 : 24, fontWeight: 700, color: C.white, maxWidth: 800, lineHeight: 1.35 }}>
            {subline}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. 3-Second Consumer Cheat Code (Saveable / Shareable Viral Value!)        */
/* -------------------------------------------------------------------------- */

export const CheatCodeCardV11: React.FC<{
  bgSrc?: string;
  badge?: string;
  title?: string;
  tips?: Array<{ num: string; title: string; detail: string }>;
  compact?: boolean;
}> = ({
  bgSrc,
  badge = "MẸO 3 GIÂY TRƯỚC KHI QUẸT TIỀN",
  title = "Cách Phân Biệt Matcha Thật Hay Bột Pha",
  tips = [
    { num: "01", title: "Màu xanh ngọc dịu", detail: "Xanh neon chói lòa 99% là pha phẩm màu" },
    { num: "02", title: "Khuấy mịn không vón cặn", detail: "Bột xịn tan êm, không đóng bột lợn cợn dưới đáy" },
    { num: "03", title: "Hậu ngọt thanh, không gắt cổ", detail: "Đắng chát + ngọt khé là dấu hiệu trộn đường che mùi" },
  ],
  compact = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const url = resolveSrc(bgSrc);

  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian, fontFamily: V5_FONTS.sans, overflow: "hidden" }}>
      {url && (
        <Img
          src={url}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.32) blur(10px)",
            transform: "scale(1.08)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(9,13,22,0.88) 0%, rgba(9,13,22,0.72) 50%, rgba(9,13,22,0.96) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: compact ? "128px 38px 340px 38px" : "96px 80px 160px 80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <div>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: C.emerald,
              color: C.white,
              fontSize: 17,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {badge}
          </span>
          <div style={{ fontSize: compact ? 48 : 42, fontWeight: 900, color: C.white, lineHeight: 1.12, marginTop: 14, letterSpacing: -1 }}>
            {title}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {tips.slice(0, 3).map((t, idx) => {
            const sp = spring({
              frame: Math.max(0, frame - 8 - idx * 14),
              fps,
              config: { damping: 14, stiffness: 130 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: compact ? "22px 24px" : "18px 24px",
                  borderRadius: 22,
                  backgroundColor: "rgba(255, 255, 255, 0.96)",
                  boxShadow: "0 18px 40px rgba(0,0,0,0.42)",
                  opacity: sp,
                  transform: `translateX(${interpolate(sp, [0, 1], [-42, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    backgroundColor: C.emerald,
                    color: C.white,
                    fontSize: 24,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {t.num}
                </div>
                <div>
                  <div style={{ fontSize: compact ? 28 : 24, fontWeight: 900, color: C.ink, lineHeight: 1.15 }}>
                    {t.title}
                  </div>
                  <div style={{ fontSize: compact ? 21 : 18, fontWeight: 600, color: "#475569", marginTop: 4, lineHeight: 1.3 }}>
                    {t.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
