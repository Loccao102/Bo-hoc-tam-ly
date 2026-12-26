import React from "react";
import { AbsoluteFill } from "remotion";
import { TOON_CHANNEL_THEMES } from "./channelThemes";
import {
  AnimatedChartHostShot,
  ArchiveDeskShot,
  ChalkboardSketchShot,
  ChapterCardShot,
  CourtTribunalShot,
  FlashbackOverlay,
  MetaphorScaleShot,
  PeepholePovOverlay,
  RelationGraphShot,
  RetroTvNewsShot,
  SideScrollChaseShot,
  ThoughtBubbleShot,
  TimelineScrollShot,
} from "./ToonEdutainmentShots";
import { ChubbyStickRig } from "./ChubbyStickRig";
import { resolveToonCast } from "./castPresets";
import { CartoonStageBackdrop } from "./CartoonStage";

const MiniCell: React.FC<{
  label: string;
  tag: string;
  tagColor: string;
  children: React.ReactNode;
}> = ({ label, tag, tagColor, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <div style={{ position: "relative", width: 444, height: 250, borderRadius: 14, overflow: "hidden", border: "4px solid #1A1411", backgroundColor: "#111" }}>
      <div style={{ width: 1920, height: 1080, transform: "scale(0.23125)", transformOrigin: "top left", position: "absolute", top: 0, left: 0 }}>
        {children}
      </div>
      <div style={{ position: "absolute", top: 8, left: 8, backgroundColor: tagColor, color: "#FFFDF7", padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 900, letterSpacing: 1 }}>
        {tag}
      </div>
    </div>
    <div style={{ fontSize: 15, fontWeight: 900, color: "#FEF3C7", textAlign: "center" }}>{label}</div>
  </div>
);

const dummyViseme = () => "X" as const;

export const ToonShotCatalog16x9: React.FC = () => {
  const hist = TOON_CHANNEL_THEMES["vn-history"];
  const lit = TOON_CHANNEL_THEMES["vn-lit"];
  const geo = TOON_CHANNEL_THEMES["vn-geo"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100D", fontFamily: "Be Vietnam Pro, sans-serif", padding: "26px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 900, color: "#F59E0B", letterSpacing: 2.5 }}>TOON ENGINE V3 · KỂ CHUYỆN &amp; HỌC TẬP (22+ KIỂU KHUNG HÌNH)</div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#FFFDF7" }}>Catalog 12 Khung Hình Mới × 3 Chất Liệu Kênh Độc Quyền</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[
            { t: "SỬ: Cuộn giấy cổ & Mực tàu", c: "#991B1B" },
            { t: "VĂN: Vở ô ly & Bút đỏ", c: "#1E3A8A" },
            { t: "ĐỊA: Bàn kính & Radar", c: "#0284C7" },
          ].map((b) => (
            <div key={b.t} style={{ backgroundColor: b.c, color: "#FFFDF7", padding: "7px 14px", borderRadius: 99, fontSize: 13, fontWeight: 800 }}>
              {b.t}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "18px 20px" }}>
        {/* ROW 1: Học tập trực quan */}
        <MiniCell label="1. chalkboard_sketch (Vở ô ly)" tag="HỌC TẬP · VĂN" tagColor="#1E3A8A">
          <ChalkboardSketchShot
            theme={lit}
            title="Hồ Sơ Chí Phèo (1941)"
            bullets={["Tuổi 20 hiền như đất", "Tù thực dân 7–8 năm", "Mưu thâm của Bá Kiến"]}
            host={{ preset: "bo_van_host", mood: "happy", action: "point_up", prop: "pointer" }}
            localFrame={90}
            durationFrames={120}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="2. timeline_scroll (Cuộn giấy cổ)" tag="HỌC TẬP · SỬ" tagColor="#991B1B">
          <TimelineScrollShot
            theme={hist}
            title="3 Lần Kháng Chiến Nguyên Mông"
            nodes={[
              { year: "1258", label: "Đông Bộ Đầu" },
              { year: "1285", label: "Chương Dương", isHighlight: true },
              { year: "1288", label: "Bạch Đằng", isHighlight: true },
            ]}
            localFrame={85}
            durationFrames={120}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="3. relation_graph (Sơ đồ nhân vật)" tag="HỌC TẬP · VĂN" tagColor="#1E3A8A">
          <RelationGraphShot
            theme={lit}
            title="Mạng Lưới Quyền Lực Làng Vũ Đại"
            nodes={[
              { id: "bk", label: "Bá Kiến", role: "Cường hào", x: 0.2, y: 0.35, color: "#FEE2E2", preset: "ba_kien" },
              { id: "cp", label: "Chí Phèo", role: "Nạn nhân", x: 0.52, y: 0.65, color: "#FEF3C7", preset: "chi_pheo" },
              { id: "tn", label: "Thị Nở", role: "Cháo hành", x: 0.82, y: 0.35, color: "#DCFCE7", preset: "thi_no" },
            ]}
            edges={[
              { from: "bk", to: "cp", label: "Đẩy đi tù" },
              { from: "tn", to: "cp", label: "Tỉnh ngộ", color: "#15803D" },
            ]}
            localFrame={80}
            width={1920}
            height={1080}
          />
        </MiniCell>

        <MiniCell label="4. animated_chart_host (Radar Địa)" tag="HỌC TẬP · ĐỊA" tagColor="#0284C7">
          <AnimatedChartHostShot
            theme={geo}
            title="Chi Phí Đi Vòng Quá Cảnh"
            bars={[
              { label: "Eo Malacca", value: 100, display: "Chuẩn ngắn nhất", highlight: true },
              { label: "Eo Sunda", value: 65, display: "+900 km" },
              { label: "Eo Lombok", value: 92, display: "+1.600 km", color: "#DC2626" },
            ]}
            host={{ preset: "bo_dia_ly", mood: "shocked", action: "point_up", prop: "pointer" }}
            localFrame={75}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        {/* ROW 2: Kể chuyện điện ảnh */}
        <MiniCell label="5. flashback_sepia (Hồi ức phim cổ)" tag="KỂ CHUYỆN · ĐIỆN ẢNH" tagColor="#7C2D12">
          <AbsoluteFill>
            <CartoonStageBackdrop preset="vu_dai_village" width={1920} height={1080} floorY={890} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <ChubbyStickRig config={resolveToonCast("chi_pheo_young")} x={960} y={890} scale={1.9} mood="happy" action="idle" showLabel seed={2} viseme="X" />
            </svg>
            <FlashbackOverlay yearTag="1925" width={1920} height={1080} />
          </AbsoluteFill>
        </MiniCell>

        <MiniCell label="6. side_scroll_chase (Rượt đuổi)" tag="KỂ CHUYỆN · HÀNH ĐỘNG" tagColor="#991B1B">
          <SideScrollChaseShot
            theme={hist}
            chaser={{ preset: "yuan_soldier", prop: "spear" }}
            runner={{ preset: "tran_quoc_toan" }}
            bannerText="RÚT LUI CHIẾN THUẬT!"
            localFrame={40}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="7. court_tribunal (Xử án / Triều đình)" tag="KỂ CHUYỆN · CAO TRÀO" tagColor="#991B1B">
          <CourtTribunalShot
            theme={hist}
            judge={{ preset: "ba_kien", mood: "smug", prop: "fan" }}
            accused={{ preset: "chi_pheo_young", mood: "shocked" }}
            headline="Phiên Xử Không Bản Án"
            verdictBadge="TÙ 7–8 NĂM!"
            localFrame={50}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="8. peephole_pov (Góc nhìn bí mật)" tag="KỂ CHUYỆN · POV" tagColor="#52525B">
          <AbsoluteFill>
            <CartoonStageBackdrop preset="vu_dai_village" width={1920} height={1080} floorY={890} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <ChubbyStickRig config={resolveToonCast("ba_kien")} x={960} y={880} scale={2.05} mood="smug" prop="fan" seed={1} viseme="X" />
            </svg>
            <PeepholePovOverlay label="SAU RÈM TRE NHÀ BÁ KIẾN" width={1920} height={1080} />
          </AbsoluteFill>
        </MiniCell>

        {/* ROW 3: Tư liệu thật × Hoạt hình + Ẩn dụ + Chuyển chương */}
        <MiniCell label="9. archive_desk (Tư liệu thật + dấu)" tag="TƯ LIỆU × TOON" tagColor="#B45309">
          <ArchiveDeskShot
            theme={lit}
            imageSrc="art/vl-s01-chi-pheo-nam-cao-ho-so-nan-nhan/nam_cao_portrait.jpg"
            photoTitle="Nhà văn Nam Cao (1917–1951)"
            sourceLabel="Wikimedia Commons"
            stampText="NGUYÊN TÁC"
            noteText="Đôi lứa xứng đôi (1941) → Chí Phèo (1946)"
            host={{ preset: "bo_van_host", mood: "smug", action: "point_up", prop: "pointer" }}
            localFrame={60}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="10. thought_bubble (Mơ ước/Suy nghĩ)" tag="ẨN DỤ · HÀI" tagColor="#7E22CE">
          <ThoughtBubbleShot
            theme={lit}
            thinker={{ preset: "chi_pheo_young", mood: "thinking" }}
            dreamActor={{ preset: "thi_no", mood: "happy", prop: "bowl" }}
            bubbleText="Chồng cuốc mướn, vợ dệt vải..."
            bubbleStyle="dream"
            localFrame={50}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>

        <MiniCell label="11. metaphor_scale (Cân công lý)" tag="ẨN DỤ · SO SÁNH" tagColor="#B91C1C">
          <MetaphorScaleShot
            theme={hist}
            title="Cán Cân Định Kiến Làng Vũ Đại"
            leftLabel="Quyền làm người"
            rightLabel="Định kiến ngàn đời"
            tilt={0.78}
            localFrame={70}
            width={1920}
            height={1080}
          />
        </MiniCell>

        <MiniCell label="12. retro_tv_news / chapter_card" tag="BẢN TIN · CHƯƠNG" tagColor="#0F172A">
          <RetroTvNewsShot
            theme={geo}
            anchor={{ preset: "bo_dia_ly", mood: "shocked" }}
            headline="CHẤN ĐỘNG: 1 Con Tàu Chặn Đứng Châu Á!"
            ticker="EO BIỂN MALACCA CHỈ RỘNG 2,8 KM • 90.000 TÀU/NĂM"
            localFrame={40}
            width={1920}
            height={1080}
            computeViseme={dummyViseme}
          />
        </MiniCell>
      </div>
      <div style={{ display: "none" }}>
        <ChapterCardShot title="x" localFrame={10} width={1920} height={1080} />
      </div>
    </AbsoluteFill>
  );
};
