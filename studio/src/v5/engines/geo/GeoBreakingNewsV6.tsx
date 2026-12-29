import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ShowrunnerBeat } from "../../../v4/channelThemes";
import { V5_FONTS } from "../../fontsV5";
import { GeoMapV5 } from "./GeoMapV5";

const resolveImg = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) return raw;
  return staticFile(raw.replace(/^\/+/, ""));
};

export interface GeoBreakingNewsV6Props {
  vp: Record<string, any>;
  beat: ShowrunnerBeat;
  compact: boolean;
}

/**
 * Sky-Sports-meets-Vox Dark Radar Breaking News Frame for Bò Học Địa Lý (vn-geo).
 * Embeds either live Esri/d3-geo GeoMapV5 (with Hoàng Sa & Trường Sa) or a verified archival photo,
 * paired with a pulsing TIN NÓNG ĐỊA LÝ badge, radar telemetry, fact chips, and scrolling ticker.
 */
export const GeoBreakingNewsV6: React.FC<GeoBreakingNewsV6Props> = ({ vp, beat, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const pulse = 0.42 + 0.58 * Math.abs(Math.sin(frame * 0.22));
  const radarAngle = (frame * 2.4) % 360;
  const tickerX = -(frame * 2.7) % 1100;

  const photoUrl = resolveImg(beat.asset_path || (typeof vp.src === "string" ? vp.src : undefined));
  const bgScale = interpolate(frame, [0, 180], [1.03, 1.12], { extrapolateRight: "clamp" });

  const badge = String(vp.badge || "TIN NÓNG ĐỊA LÝ");
  const desk = String(vp.desk || "BÒ HỌC ĐỊA LÝ · RADAR 24/7");
  const newsHeadline = String(vp.newsHeadline || beat.headline);
  const sublead = String(vp.sublead || "");
  const center: [number, number] =
    Array.isArray(vp.center) && vp.center.length === 2
      ? [Number(vp.center[0]), Number(vp.center[1])]
      : [106.7, 10.76];
  const latStr = `${Math.abs(center[1]).toFixed(2)}°${center[1] >= 0 ? "N" : "S"}`;
  const lonStr = `${Math.abs(center[0]).toFixed(2)}°${center[0] >= 0 ? "E" : "W"}`;

  const tickerText = String(
    vp.ticker ||
      "TIN NÓNG BÒ HỌC ĐỊA LÝ  ◆  DỮ LIỆU QUAN TRẮC BẢN ĐỒ 3D  ◆  HOÀNG SA · TRƯỜNG SA · VIỆT NAM  ◆  "
  );
  const facts: Array<{ label: string; value: string }> = Array.isArray(vp.facts) ? vp.facts.slice(0, 3) : [];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#06101A",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Background: Real GeoMapV5 (with Vietnam archipelagos) OR verified news photo */}
      {photoUrl ? (
        <Img
          src={photoUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale})`,
            filter: "brightness(0.72) contrast(1.08) saturate(0.92)",
          }}
        />
      ) : (
        <GeoMapV5
          stylePreset="ocean_vn"
          projection={vp.projection || "mercator"}
          center={center}
          fromCenter={vp.fromCenter}
          scale={vp.scale || (compact ? 3600 : 2800)}
          fromScale={vp.fromScale}
          highlightIsoCodes={vp.highlightIsoCodes || ["704"]}
          dangerIsoCodes={vp.dangerIsoCodes}
          pins={vp.pins}
          routes={vp.routes}
          reliefMap={vp.reliefMap}
          showVietnamIslands={true}
          showVietnamRivers={true}
          compact={compact}
          enable3DTilt={true}
        />
      )}

      {/* Atmospheric Radar Contrast Scrim */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(4,12,22,0.82) 0%, rgba(4,12,22,0.16) 28%, rgba(4,12,22,0.22) 52%, rgba(4,10,18,0.92) 78%, rgba(4,8,14,0.98) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Subtle Animated Radar Sweep Reticle Overlay */}
      <svg
        width="100%"
        height="100%"
        viewBox={compact ? "0 0 1080 1920" : "0 0 1920 1080"}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3, opacity: 0.36 }}
      >
        <g transform={compact ? "translate(540, 620)" : "translate(960, 440)"}>
          {[140, 260, 380].map((r) => (
            <circle key={r} cx={0} cy={0} r={r} fill="none" stroke="#38BDF8" strokeWidth={1.6} strokeDasharray="8 10" />
          ))}
          <line x1={-400} y1={0} x2={400} y2={0} stroke="#38BDF8" strokeWidth={1.2} opacity={0.45} />
          <line x1={0} y1={-400} x2={0} y2={400} stroke="#38BDF8" strokeWidth={1.2} opacity={0.45} />
          <g transform={`rotate(${radarAngle})`}>
            <path d="M 0 0 L 0 -380 A 380 380 0 0 1 160 -344 Z" fill="#38BDF8" fillOpacity={0.14} />
            <line x1={0} y1={0} x2={0} y2={-380} stroke="#7DD3FC" strokeWidth={2.5} />
          </g>
        </g>
      </svg>

      {/* Top Radar Telemetry Strip */}
      <div
        style={{
          position: "absolute",
          top: compact ? 64 : 28,
          left: compact ? 34 : 44,
          right: compact ? 34 : 44,
          zIndex: 5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: V5_FONTS.mono,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(6, 18, 30, 0.86)",
            border: "1.5px solid rgba(56, 189, 248, 0.55)",
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
              boxShadow: "0 0 10px #EF4444",
              opacity: pulse,
            }}
          />
          <span style={{ fontSize: compact ? 18 : 16, fontWeight: 900, color: "#E0F2FE", letterSpacing: 1.4 }}>
            BÒ HỌC ĐỊA LÝ · LIVE RADAR
          </span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(6, 18, 30, 0.86)",
            border: "1.5px solid rgba(56, 189, 248, 0.35)",
            fontSize: compact ? 17 : 15,
            fontWeight: 800,
            color: "#7DD3FC",
            letterSpacing: 1.0,
          }}
        >
          {latStr} · {lonStr}
        </div>
      </div>

      {/* High-Contrast Breaking News Lower-Third Card (clears KineticCaptionV5 cleanly!) */}
      <div
        style={{
          position: "absolute",
          left: compact ? 30 : 48,
          right: compact ? 30 : 250,
          bottom: compact ? 350 : 156,
          zIndex: 6,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          padding: compact ? "22px 24px" : "20px 26px",
          borderRadius: 18,
          backgroundColor: "rgba(6, 16, 28, 0.92)",
          border: "1.5px solid rgba(56, 189, 248, 0.42)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.78)",
          opacity: slam,
          transform: `translateY(${interpolate(slam, [0, 1], [18, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              backgroundColor: "#DC2626",
              color: "#FFFFFF",
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 19 : 16,
              fontWeight: 900,
              letterSpacing: 1.4,
              borderRadius: 6,
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: pulse }} />
            {badge}
          </div>
          <span
            style={{
              fontFamily: V5_FONTS.mono,
              fontSize: compact ? 17 : 15,
              fontWeight: 800,
              color: "#7DD3FC",
              letterSpacing: 1.0,
            }}
          >
            {desk}
          </span>
        </div>

        <div style={{ borderLeft: "6px solid #38BDF8", paddingLeft: 18 }}>
          <div
            style={{
              fontFamily: V5_FONTS.serifEditorial,
              fontSize: compact ? 44 : 38,
              fontWeight: 800,
              lineHeight: 1.14,
              color: "#F8FAFC",
              textShadow: "0 4px 16px rgba(0,0,0,0.85)",
            }}
          >
            {newsHeadline}
          </div>
          {sublead && (
            <div style={{ fontSize: compact ? 22 : 19, fontWeight: 600, color: "#CBD5E1", marginTop: 8, lineHeight: 1.32 }}>
              {sublead}
            </div>
          )}
        </div>

        {/* Compact Data Fact Chips */}
        {facts.length > 0 && (
          <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
            {facts.map((f, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: "rgba(14, 165, 233, 0.14)",
                  border: "1.5px solid rgba(56, 189, 248, 0.35)",
                  borderRadius: 12,
                  padding: compact ? "10px 14px" : "8px 12px",
                }}
              >
                <div
                  style={{
                    fontFamily: V5_FONTS.mono,
                    fontSize: compact ? 13 : 12,
                    fontWeight: 800,
                    color: "#7DD3FC",
                    letterSpacing: 0.9,
                    textTransform: "uppercase",
                  }}
                >
                  {f.label}
                </div>
                <div
                  style={{
                    fontSize: compact ? 24 : 21,
                    fontWeight: 900,
                    color: "#FBBF24",
                    marginTop: 3,
                  }}
                >
                  {f.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Live News Ticker Ribbon */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: compact ? 52 : 44,
          backgroundColor: "#0B1929",
          borderTop: "3px solid #DC2626",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          zIndex: 8,
        }}
      >
        <div
          style={{
            backgroundColor: "#DC2626",
            color: "#FFFFFF",
            fontFamily: V5_FONTS.mono,
            fontSize: compact ? 16 : 14,
            fontWeight: 900,
            padding: "0 18px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            letterSpacing: 1.2,
            flexShrink: 0,
            zIndex: 2,
          }}
        >
          RADAR
        </div>
        <div
          style={{
            whiteSpace: "nowrap",
            transform: `translateX(${tickerX}px)`,
            fontFamily: V5_FONTS.mono,
            fontSize: compact ? 18 : 16,
            fontWeight: 800,
            color: "#E0F2FE",
            letterSpacing: 0.8,
          }}
        >
          {tickerText.repeat(4)}
        </div>
      </div>
    </div>
  );
};
