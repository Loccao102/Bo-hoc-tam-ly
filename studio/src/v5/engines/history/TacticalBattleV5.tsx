import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GeoMapV5, GeoPinV5, GeoRouteV5 } from "../geo/GeoMapV5";
import { V5_FONTS } from "../../fontsV5";

export interface BattleUnit {
  name: string;
  faction: "ally" | "enemy";
  strength?: string;
  lon: number;
  lat: number;
}

export interface BattlePhase {
  label: string;
  timeTag: string;
  active?: boolean;
}

export interface TacticalBattleV5Props {
  styleMode?: "vietnam_lacquer" | "global_obsidian";
  regionTitle?: string;
  subtitle?: string;
  projection?: "vietnam" | "mercator" | "orthographic";
  fromCenter?: [number, number];
  center?: [number, number];
  fromScale?: number;
  scale?: number;
  highlightIsoCodes?: string[];
  dangerIsoCodes?: string[];
  pins?: GeoPinV5[];
  routes?: GeoRouteV5[];
  units?: BattleUnit[];
  phases?: BattlePhase[];
  legendLeft?: string;
  legendRight?: string;
  compact?: boolean;
}

/**
 * Isolated Historical War Room Engine (ENGINE_D_HISTORY_WAR_ROOM).
 * Data-driven tactical map + unit force bar + campaign phase strip.
 * Zero hardcoded battles — works for Bạch Đằng, Như Nguyệt, Chi Lăng, Cannae, Stalingrad, etc.
 */
export const TacticalBattleV5: React.FC<TacticalBattleV5Props> = ({
  styleMode = "vietnam_lacquer",
  regionTitle = "SA BÀN CHIẾN DỊCH LỊCH SỬ",
  subtitle = "PHÂN TÍCH TÁC CHIẾN",
  projection = "vietnam",
  fromCenter,
  center,
  fromScale,
  scale,
  highlightIsoCodes = ["704"],
  dangerIsoCodes = [],
  pins = [],
  routes = [],
  units = [],
  phases = [],
  legendLeft,
  legendRight,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVn = styleMode === "vietnam_lacquer";

  const allyUnits = units.filter((u) => u.faction === "ally");
  const enemyUnits = units.filter((u) => u.faction === "enemy");
  const mergedPins: GeoPinV5[] = [
    ...pins,
    ...units.map((u) => ({
      label: u.name,
      lon: u.lon,
      lat: u.lat,
      tag: u.strength,
      isDanger: u.faction === "enemy",
    })),
  ];

  const barEnter = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 18, stiffness: 80 } });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        position: "relative",
        fontFamily: V5_FONTS.sans,
      }}
    >
      {/* Main Geographic War Map */}
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        <GeoMapV5
          stylePreset={isVn ? "lacquer_history" : "dark_intel"}
          projection={projection}
          regionTitle={regionTitle}
          subtitle={subtitle}
          fromCenter={fromCenter}
          center={center}
          fromScale={fromScale}
          scale={scale}
          highlightIsoCodes={highlightIsoCodes}
          dangerIsoCodes={dangerIsoCodes}
          pins={mergedPins}
          routes={routes}
          showVietnamIslands={isVn}
          compact={compact}
        />

        {/* Force Roster Pill Strip (only shown when units are provided) */}
        {(allyUnits.length > 0 || enemyUnits.length > 0) && (
          <div
            style={{
              position: "absolute",
              left: 24,
              right: 24,
              bottom: 24,
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              opacity: barEnter,
              transform: `translateY(${interpolate(barEnter, [0, 1], [14, 0])}px)`,
            }}
          >
            {allyUnits.length > 0 && (
              <div
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(23, 18, 14, 0.92)",
                  border: "1.5px solid #D97706",
                  color: "#FEF3C7",
                  fontSize: 12.5,
                  fontWeight: 800,
                }}
              >
                ◆ {allyUnits.map((u) => `${u.name}${u.strength ? ` (${u.strength})` : ""}`).join(" · ")}
              </div>
            )}
            {enemyUnits.length > 0 && (
              <div
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(23, 18, 14, 0.92)",
                  border: "1.5px solid #DC2626",
                  color: "#FCA5A5",
                  fontSize: 12.5,
                  fontWeight: 800,
                }}
              >
                ▲ {enemyUnits.map((u) => `${u.name}${u.strength ? ` (${u.strength})` : ""}`).join(" · ")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Campaign Phase Timeline Strip (data-driven) */}
      {phases.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "10px 12px",
            borderRadius: 12,
            backgroundColor: isVn ? "#201812" : "#151821",
            border: `1.5px solid ${isVn ? "rgba(217, 119, 6, 0.42)" : "rgba(212, 175, 55, 0.32)"}`,
          }}
        >
          {phases.map((ph, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: 8,
                backgroundColor: ph.active ? (isVn ? "#991B1B" : "#B91C1C") : "rgba(255,255,255,0.04)",
                border: `1px solid ${ph.active ? "#F59E0B" : "rgba(255,255,255,0.08)"}`,
              }}
            >
              <div style={{ fontFamily: V5_FONTS.mono, fontSize: 11, fontWeight: 800, color: ph.active ? "#FDE68A" : "#A8A29E" }}>
                {ph.timeTag}
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: "#FEF3C7", marginTop: 2 }}>{ph.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Optional Data-Driven Footer Legend (zero hardcoding) */}
      {(legendLeft || legendRight) && (
        <div
          style={{
            padding: "7px 14px",
            borderRadius: 8,
            backgroundColor: "rgba(18, 15, 13, 0.9)",
            border: "1px solid rgba(217, 119, 6, 0.3)",
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            fontWeight: 700,
            color: "#D6C5A3",
          }}
        >
          <span>{legendLeft || ""}</span>
          <span style={{ color: "#F59E0B" }}>{legendRight || ""}</span>
        </div>
      )}
    </div>
  );
};
