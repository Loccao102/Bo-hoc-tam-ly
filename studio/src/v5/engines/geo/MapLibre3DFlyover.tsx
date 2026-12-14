import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GeoMapV5, GeoMapV5Props } from "./GeoMapV5";
import { V5_FONTS } from "../../fontsV5";

export interface MapLibre3DFlyoverProps extends GeoMapV5Props {
  /** Start [lon, lat] */
  fromCenter?: [number, number];
  /** End [lon, lat] */
  center: [number, number];
  fromZoom?: number;
  zoom?: number;
  fromPitch?: number;
  pitch?: number;
  fromBearing?: number;
  bearing?: number;
  /** OpenFreeMap Liberty / Positron / Esri style URL (defaults to OpenFreeMap Positron) */
  styleUrl?: string;
  /** If true or if WebGL fails during headless render, seamlessly falls back to GeoMapV5 */
  forceOfflineFallback?: boolean;
}

const DEFAULT_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/**
 * Heavyweight 3D Tilted Map Flyover (Johnny Harris / RealLifeLore style).
 * Uses maplibre-gl with frame-accurate Remotion delayRender synchronization.
 * Automatically falls back to GeoMapV5 when offline or when headless GPU is unavailable.
 */
export const MapLibre3DFlyover: React.FC<MapLibre3DFlyoverProps> = (props) => {
  const {
    fromCenter,
    center,
    fromZoom = 3.2,
    zoom = 6.4,
    fromPitch = 20,
    pitch = 55,
    fromBearing = -12,
    bearing = 18,
    styleUrl = DEFAULT_STYLE_URL,
    regionTitle = "3D SATELLITE & TERRAIN FLYOVER",
    subtitle = "MAPLIBRE GL 3D CAMERA",
    forceOfflineFallback = false,
    reliefMap,
  } = props;

  // Prefer pre-stitched offline Esri 3D Shaded Relief + Satellite map when cached:
  // 100% immune to headless WebGL / tile-server timeouts and matches v6 tactile visual identity.
  if (forceOfflineFallback || reliefMap?.src) {
    const inferredScale = props.scale || Math.round(Math.pow(2, zoom) * 42);
    const inferredFromScale = props.fromScale || Math.round(Math.pow(2, fromZoom) * 42);
    return (
      <GeoMapV5
        {...props}
        scale={inferredScale}
        fromScale={inferredFromScale}
        enable3DTilt={true}
      />
    );
  }

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const [failed, setFailed] = useState<boolean>(forceOfflineFallback);
  const [ready, setReady] = useState<boolean>(false);

  const startCoord: [number, number] = fromCenter || [center[0] - 4.5, center[1] + 2.5];
  const camProgress = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 26, stiffness: 36 },
  });

  const curLon = interpolate(camProgress, [0, 1], [startCoord[0], center[0]]);
  const curLat = interpolate(camProgress, [0, 1], [startCoord[1], center[1]]);
  const curZoom = interpolate(camProgress, [0, 1], [fromZoom, zoom]);
  const curPitch = interpolate(camProgress, [0, 1], [fromPitch, pitch]);
  const curBearing = interpolate(camProgress, [0, 1], [fromBearing, bearing]);

  useEffect(() => {
    if (forceOfflineFallback || failed || !containerRef.current) return;
    let cancelled = false;
    const handle = delayRender("MapLibre3DFlyover:init", { timeoutInMilliseconds: 12000 });

    (async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !containerRef.current) {
          continueRender(handle);
          return;
        }
        const map = new maplibregl.Map({
          container: containerRef.current,
          style: styleUrl,
          center: [curLon, curLat],
          zoom: curZoom,
          pitch: curPitch,
          bearing: curBearing,
          interactive: false,
          attributionControl: false,
          canvasContextAttributes: { preserveDrawingBuffer: true },
        });
        mapRef.current = map;

        let initResolved = false;
        const finishInit = (isErr: boolean) => {
          if (initResolved) return;
          initResolved = true;
          window.clearTimeout(initGuard);
          if (!cancelled) {
            if (isErr) setFailed(true);
            else setReady(true);
          }
          continueRender(handle);
        };
        const initGuard = window.setTimeout(() => finishInit(true), 7000);

        map.on("load", () => finishInit(false));
        map.on("error", () => finishInit(true));
      } catch {
        if (!cancelled) setFailed(true);
        continueRender(handle);
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [forceOfflineFallback, styleUrl]);

  useEffect(() => {
    if (!ready || !mapRef.current || failed) return;
    const map = mapRef.current;
    let settled = false;
    const frameHandle = delayRender(`MapLibre3DFlyover:frame-${frame}`, { timeoutInMilliseconds: 3500 });

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallbackTimer);
      continueRender(frameHandle);
    };

    const fallbackTimer = window.setTimeout(finish, 2200);
    map.once("idle", finish);
    map.jumpTo({
      center: [curLon, curLat],
      zoom: curZoom,
      pitch: curPitch,
      bearing: curBearing,
    });

    // If map is already idle with cached tiles, trigger one repaint and resolve cleanly
    if (map.loaded() && !map.isMoving()) {
      map.triggerRepaint();
      window.setTimeout(() => {
        if (map.loaded()) finish();
      }, 60);
    }

    return () => {
      map.off?.("idle", finish);
      finish();
    };
  }, [ready, failed, frame, curLon, curLat, curZoom, curPitch, curBearing]);

  if (failed) {
    return <GeoMapV5 {...props} />;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        borderRadius: 14,
        overflow: "hidden",
        border: "2px solid rgba(232, 225, 213, 0.25)",
        backgroundColor: "#141210",
        fontFamily: V5_FONTS.sans,
      }}
    >
      <div ref={containerRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />

      {/* Top HUD Overlay */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          right: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 14px",
          borderRadius: 10,
          backgroundColor: "rgba(15, 16, 20, 0.82)",
          border: "1px solid rgba(232, 225, 213, 0.24)",
          backdropFilter: "blur(6px)",
          zIndex: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: "#DC2626" }}>{subtitle}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#F5EFE6" }}>{regionTitle}</div>
        </div>
        <div style={{ fontFamily: V5_FONTS.mono, fontSize: 11.5, fontWeight: 700, color: "#E8E1D5" }}>
          {curLat.toFixed(2)}°N · {curLon.toFixed(2)}°E · PITCH {Math.round(curPitch)}°
        </div>
      </div>
    </div>
  );
};
