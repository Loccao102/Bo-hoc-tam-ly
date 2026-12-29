import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { ChubbyStickRig } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { TOON_CHANNEL_THEMES } from "./channelThemes";
import {
  ToonGeoRealMapShot,
  ToonSportHeroStage,
  ToonSportPitchShot,
} from "./ToonGeoSportShots";
import { ToonEpisodeBundle, ToonEpisodePlayer } from "./ToonEpisodePlayer";
import { GeoBreakingNewsV6 } from "../v5/engines/geo/GeoBreakingNewsV6";
import { ShowrunnerBeat } from "../v4/channelThemes";

loadBeVietnam("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "vietnamese"] });
loadNotoSerif("normal", { weights: ["700", "900"], subsets: ["latin", "vietnamese"] });

/**
 * 16:9 Art Director Showcase for vn-sport (Sa Bàn 90') & vn-geo (Bò Học Địa Lý)
 * - Frames 0..24   (still f10): Iconic 6-Character Cast & Era Lineup (CR7 2008 / 2014 / 2017 Mì Tôm / Back #7 / Messi 2022 / Faker T1)
 * - Frames 25..49  (still f42): Floodlit Night Stadium Hero Stage (CR7 2017 SIUUU! + Bicycle Kick + Trophy Lift)
 * - Frames 50..74  (still f65): 2D Tactical Pitch + Bald Gleaming Pep Guardiola (4-3-3 -> 3-2-5 Inverted Fullback)
 * - Frames 75..99  (still f88): Bò Học Địa Lý Embedded Real GeoMapV5 (Vietnam + Hoàng Sa & Trường Sa)
 * - Frames 100..119 (still f112): Bò Học Địa Lý Embedded GeoCrossSectionV6 (Saigon Flood & Subsidence)
 */
export const GeoSportArtShowcase16x9: React.FC = () => {
  const frame = useCurrentFrame();
  const noopViseme = () => "X" as const;

  // SCENE 1: Cast Lineup & Era Evolution Sheet
  if (frame < 25) {
    const lineup = [
      {
        preset: "ronaldo_2008_mu",
        tag: "2008 · MU",
        label: "CR7 2008 (Tóc dựng)",
        x: 185,
        prop: "football" as const,
        mood: "smug" as const,
        action: "talk" as const,
        headView: "front" as const,
      },
      {
        preset: "ronaldo_2014_real",
        tag: "2014 · LA DÉCIMA",
        label: "CR7 2014 (Undercut)",
        x: 495,
        prop: "ucl_trophy" as const,
        mood: "happy" as const,
        action: "point_up" as const,
        headView: "front" as const,
      },
      {
        preset: "ronaldo_2017_noodle",
        tag: "2017 · CARDIFF",
        label: "CR7 2017 (Tóc Mì Tôm)",
        x: 805,
        prop: "golden_ball" as const,
        mood: "smug" as const,
        action: "talk" as const,
        headView: "front" as const,
      },
      {
        preset: "ronaldo_2017_noodle",
        tag: "360° BACK VIEW",
        label: "Áo lưng: RONALDO #7",
        x: 1115,
        prop: "none" as const,
        mood: "idle" as const,
        action: "idle" as const,
        headView: "back" as const,
      },
      {
        preset: "messi_2022_arg",
        tag: "2022 · QATAR",
        label: "Messi 2022 (Sọc #10)",
        x: 1425,
        prop: "football" as const,
        mood: "happy" as const,
        action: "nod" as const,
        headView: "front" as const,
      },
      {
        preset: "faker_t1",
        tag: "LMHT · 5★ T1",
        label: "Faker T1 (Headset)",
        x: 1735,
        prop: "none" as const,
        mood: "smug" as const,
        action: "talk" as const,
        headView: "front" as const,
      },
    ];

    return (
      <AbsoluteFill
        style={{
          background: "linear-gradient(175deg, #06131D 0%, #0D2231 58%, #071A15 100%)",
          fontFamily: "Be Vietnam Pro, sans-serif",
        }}
      >
        {/* Subtle studio stage floor & dividers */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={805} width={1920} height={275} fill="#052E24" />
          <line x1={0} y1={805} x2={1920} y2={805} stroke="#84CC16" strokeWidth={5} opacity={0.75} />
          {[340, 650, 960, 1270, 1580].map((dx) => (
            <line key={dx} x1={dx} y1={170} x2={dx} y2={980} stroke="rgba(255,255,255,0.08)" strokeWidth={2} strokeDasharray="10 10" />
          ))}
          {lineup.map((item, idx) => (
            <g key={idx}>
              <rect x={item.x - 108} y={196} width={216} height={36} rx={18} fill="rgba(2, 44, 34, 0.9)" stroke="#84CC16" strokeWidth={2.5} />
              <text
                x={item.x}
                y={220}
                textAnchor="middle"
                fill="#BEF264"
                fontFamily="Be Vietnam Pro, sans-serif"
                fontWeight={900}
                fontSize={16}
                letterSpacing="1.2"
              >
                {item.tag}
              </text>
              <ChubbyStickRig
                config={resolveToonCast(item.preset, { label: item.label })}
                x={item.x}
                y={822}
                scale={1.48}
                facing={1}
                headView={item.headView}
                mood={item.mood}
                action={item.action}
                prop={item.prop}
                viseme="X"
                frameOverride={10}
                showLabel
                seed={idx + 1}
              />
            </g>
          ))}
        </svg>

        {/* Crisp Art Sheet Header */}
        <div
          style={{
            position: "absolute",
            top: 34,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2.2, color: "#A3E635" }}>
              SA BÀN 90' · TOON ENGINE V6 ART DIRECTION SHEET
            </div>
            <div style={{ fontSize: 42, fontWeight: 900, color: "#F8FAFC", marginTop: 4 }}>
              Hệ Thống Nhân Vật Thể Thao & Tiến Hóa Thời Kỳ CR7
            </div>
          </div>
          <div
            style={{
              backgroundColor: "#022C22",
              border: "3px solid #84CC16",
              borderRadius: 16,
              padding: "12px 22px",
              color: "#BEF264",
              fontSize: 18,
              fontWeight: 900,
            }}
          >
            360° BACK VIEW · HAIR ERAS · TROPHIES
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // SCENE 2: Floodlit Night Stadium SIUUU! + Bicycle Kick + Trophy Lift
  if (frame < 50) {
    const localF = frame - 25;
    return (
      <ToonSportHeroStage
        spec={{
          heroText: "SIUUU!",
          eraTag: "CHUNG KẾT C1 CARDIFF 2017 · TÓC MÌ TÔM",
          subTag: "REAL MADRID 4–1 JUVENTUS · CÚ ĐÚP LỊCH SỬ CỦA CR7",
          accentColor: "#FDE047",
          secondaryColor: "#A855F7",
          actors: [
            {
              preset: "ronaldo_2014_real",
              label: "Xe đạp chổng ngược",
              x: 345,
              y: 815,
              scale: 1.38,
              facing: 1,
              mood: "happy",
              action: "bicycle_kick",
              showLabel: true,
              seed: 2,
            },
            {
              preset: "ronaldo_2017_noodle",
              label: "Ronaldo 2017 (SIUUU!)",
              x: 960,
              y: 830,
              scale: 1.98,
              facing: 1,
              mood: "happy",
              action: "siuuu",
              showLabel: true,
              seed: 1,
            },
            {
              preset: "ronaldo_2014_real",
              label: "Nâng Cúp Tai Voi",
              x: 1575,
              y: 830,
              scale: 1.42,
              facing: -1,
              mood: "happy",
              action: "trophy_lift",
              prop: "ucl_trophy",
              showLabel: true,
              seed: 3,
            },
          ],
        }}
        localFrame={localF}
        width={1920}
        height={1080}
        computeViseme={noopViseme}
      />
    );
  }

  // SCENE 3: Tactical Pitch + Bald Gleaming Pep Guardiola
  if (frame < 75) {
    return (
      <ToonSportPitchShot
        theme={TOON_CHANNEL_THEMES["vn-sport"]}
        spec={{
          title: "Inverted Fullback: Biến Hình 4-3-3 → 3-2-5",
          formation: "4-3-3 → 3-2-5",
          kicker: "SA BÀN CHIẾN THUẬT · MAN CITY",
          takeaway: "John Stones bó thẳng vào cặp tiền vệ trụ cùng Rodri tạo áp đảo 4v3 giữa sân.",
          statBig: "64,7% KIỂM SOÁT",
          homeColor: "#38BDF8",
          awayColor: "#EF4444",
          zones: [
            { x: 38, y: 25, w: 26, h: 52, label: "BOX MIDFIELD (3-2)", labelPos: "bottom", color: "#FDE047" },
            { x: 66, y: 10, w: 24, h: 24, label: "HALF-SPACE", color: "#A3E635" },
          ],
          players: [
            { number: 31, label: "Ederson", team: "home", from: [8, 50] },
            { number: 2, label: "Walker", team: "home", from: [26, 22] },
            { number: 3, label: "Dias", team: "home", from: [24, 50] },
            { number: 6, label: "Aké", team: "home", from: [26, 78] },
            { number: 5, label: "Stones", team: "home", from: [26, 14], to: [45, 36], highlight: true },
            { number: 16, label: "Rodri", team: "home", from: [45, 62], highlight: true },
            { number: 17, label: "De Bruyne", team: "home", from: [65, 30], to: [72, 24] },
            { number: 9, label: "Haaland", team: "home", from: [82, 50] },
            { number: 8, label: "Pressing", team: "away", from: [54, 46] },
            { number: 4, label: "CB", team: "away", from: [76, 46] },
          ],
          arrows: [
            { from: [26, 14], to: [42, 34], curve: -26, color: "#FDE047", label: "BÓ VÀO TRUNG LỘ" },
            { from: [48, 34], to: [69, 23], curve: -22, color: "#A3E635", label: "CHỌC KHE HALF-SPACE" },
          ],
          ball: { from: [28, 16], to: [51, 31] },
          coach: {
            preset: "pep_guardiola",
            label: "Pep Guardiola",
            mood: "smug",
            action: "coach_tactic",
            prop: "tactics_board",
            talk: false,
            seed: 5,
          },
        }}
        localFrame={frame - 50}
        width={1920}
        height={1080}
        computeViseme={noopViseme}
      />
    );
  }

  // SCENE 4: Bò Học Địa Lý Embedded Real GeoMapV5
  if (frame < 100) {
    return (
      <ToonGeoRealMapShot
        theme={TOON_CHANNEL_THEMES["vn-geo"]}
        spec={{
          mode: "map",
          badge: "BẢN ĐỒ ĐỊA HÌNH 3D · D3-GEO 50M",
          kicker: "ĐỊA LÝ & BIỂN ĐÔNG",
          title: "Vị Trí Cửa Ngõ Hàng Hải Của Việt Nam Trên Tuyến Biển Đông",
          statBig: "3.260 KM",
          statNote: "Đường bờ biển + Quần đảo Hoàng Sa, Trường Sa",
          mapProps: {
            projection: "mercator",
            center: [109.6, 14.8],
            fromCenter: [109.6, 14.8],
            scale: 2050,
            fromScale: 2050,
            staticSnapshot: true,
            highlightIsoCodes: ["704"],
            showVietnamIslands: true,
            showVietnamRivers: true,
            pins: [
              { label: "Hà Nội", lon: 105.85, lat: 21.03, tag: "Đồng bằng sông Hồng" },
              { label: "Đà Nẵng", lon: 108.22, lat: 16.05, tag: "Cửa ngõ miền Trung" },
              { label: "TP.HCM", lon: 106.7, lat: 10.77, tag: "Đầu tàu phía Nam", isDanger: true },
            ],
            routes: [
              { from: [106.7, 10.77], via: [110.5, 13.8], to: [114.2, 22.3], label: "Tuyến hàng hải quốc tế", color: "#FBBF24", dashed: true },
            ],
          },
          host: {
            preset: "bo_dia_ly",
            label: "Bò Địa Lý",
            mood: "happy",
            action: "talk",
            prop: "compass",
            talk: false,
            seed: 7,
          },
        }}
        localFrame={frame - 75}
        width={1920}
        height={1080}
        computeViseme={noopViseme}
      />
    );
  }

  // SCENE 5: Bò Học Địa Lý Embedded GeoCrossSectionV6
  return (
    <ToonGeoRealMapShot
      theme={TOON_CHANNEL_THEMES["vn-geo"]}
      spec={{
        mode: "cross_section",
        badge: "MẶT CẮT ĐỊA CHẤT 2D",
        kicker: "NGHỊCH LÝ NGẬP SÀI GÒN",
        title: "Mặt Đường Chỉ Cao +0,5m Đối Đầu Đỉnh Triều +1,7m",
        statBig: "2–5 CM",
        statNote: "Tốc độ lún nền đất mỗi năm tại vùng đất yếu",
        crossSectionProps: {
          preset: "flood_subsidence",
          title: "MẶT CẮT NGẬP & LÚN NỀN TP.HCM",
          subtitle: "MÔ HÌNH ĐỊA LÝ 2D · DỮ LIỆU JICA",
          leftElevationLabel: "MẶT ĐƯỜNG +0,5M",
          rightElevationLabel: "TRIỀU CƯỜNG +1,7M",
          sinkRateLabel: "LÚN 2–5 CM/NĂM",
        },
        host: {
          preset: "bo_dia_ly",
          label: "Bò Địa Lý",
          mood: "shocked",
          action: "point_up",
          prop: "magnifying_glass",
          talk: false,
          seed: 8,
        },
      }}
      localFrame={frame - 100}
      width={1920}
      height={1080}
      computeViseme={noopViseme}
    />
  );
};

/**
 * 9:16 Vertical Showcase:
 * - Frames 0..29  (still f20): GeoBreakingNewsV6 (Dark Radar Breaking News for vn-geo)
 * - Frames 30..59 (still f48): ToonEpisodePlayer 9:16 20/60/20 Editorial Short (vn-sport CR7 SIUUU!)
 */
export const GeoSportBreakingShowcase9x16: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame < 30) {
    const mockBeat: ShowrunnerBeat = {
      id: "geo-news-1",
      startFrame: 0,
      durationFrames: 180,
      visual_module: "GeoBreakingNews",
      kicker: "TIN NÓNG ĐỊA LÝ · RADAR 24/7",
      headline: "Triều Cường Sài Gòn Vượt 1,78m: Vì Sao Mưa 30 Phút Là Hóa Sông?",
      narration: "Triều cường vượt một phẩy bảy tám mét khiến hơn ba mươi tuyến đường ngập sâu.",
    };
    return (
      <GeoBreakingNewsV6
        beat={mockBeat}
        compact={true}
        vp={{
          badge: "TIN NÓNG ĐỊA LÝ",
          desk: "BÒ HỌC ĐỊA LÝ · RADAR 24/7",
          newsHeadline: "Triều Cường Sài Gòn Vượt 1,78m: Vì Sao Mưa 30 Phút Là Hóa Sông?",
          sublead: "Cao độ nền khu Nam chỉ +0,5m gặp lún địa chất 2–5cm/năm.",
          center: [108.2, 13.8],
          fromCenter: [108.2, 13.8],
          scale: 2950,
          fromScale: 2950,
          pins: [
            { label: "TP.HCM · Triều 1,78m", lon: 106.7, lat: 10.76, tag: "NGẬP SÂU", isDanger: true },
          ],
          facts: [
            { label: "ĐỈNH TRIỀU", value: "+1,78M" },
            { label: "LÚN NỀN", value: "4 CM/NĂM" },
            { label: "CAO ĐỘ", value: "+0,5M" },
          ],
          ticker: "TIN NÓNG BÒ HỌC ĐỊA LÝ  ◆  TRIỀU CƯỜNG SÀI GÒN VƯỢT 1,78M  ◆  DỮ LIỆU QUAN TRẮC BẢN ĐỒ 3D  ◆  ",
        }}
      />
    );
  }

  const shortBundle: ToonEpisodeBundle = {
    id: "SHOWCASE-CR7-9X16",
    channel: "vn-sport",
    format: "short",
    title: "Ronaldo 2017: Đêm Cardiff Tóc Mì Tôm & Cú Nhảy Siuuu",
    shortTopic: "Ronaldo 2017: Đêm Cardiff Tóc Mì Tôm & Cú Nhảy Siuuu",
    sourceCredit: "Dữ liệu UEFA Champions League · Sa Bàn 90'",
    fps: 30,
    totalFrames: 60,
    beats: [
      {
        id: "b01",
        startFrame: 0,
        durationFrames: 60,
        stage: "atlas_studio",
        shot: "sport_hero_stage",
        narration: "Cú đúp đêm chung kết Cardiff đưa mái tóc mì tôm của Ronaldo vào huyền thoại!",
        sportHero: {
          heroText: "SIUUU!",
          eraTag: "CARDIFF 2017 · TÓC MÌ TÔM",
          subTag: "REAL MADRID 4–1 JUVENTUS",
          accentColor: "#FDE047",
          secondaryColor: "#A855F7",
        },
        actors: [
          {
            preset: "ronaldo_2017_noodle",
            label: "Ronaldo 2017 (Tóc Mì Tôm)",
            x: 540,
            y: 1305,
            scale: 1.56,
            mood: "happy",
            action: "siuuu",
            showLabel: true,
            seed: 1,
          },
        ],
      },
    ],
  };

  return <ToonEpisodePlayer bundle={shortBundle} />;
};
