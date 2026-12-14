import React, { useState } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import { loadFont as loadNotoSerif } from "@remotion/google-fonts/NotoSerif";
import { V5_FONTS } from "../v5/fontsV5";

const notoSerifNormal = loadNotoSerif("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});
loadNotoSerif("italic", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
});

export const EDITORIAL_SERIF = notoSerifNormal.fontFamily;

export type ChannelPresetId =
  | "global-biz"
  | "global-geo"
  | "vn-geo"
  | "vn-history"
  | "global-history"
  | "vn-sport"
  | "vn-teardown";

export type ShotMode = "pure-photo" | "pure-diagram" | "hybrid-accent";

export interface DiagramSegment {
  label: string;
  sublabel: string;
  valueLabel: string;
  percent: number;
  color: string;
}

export interface MixedMediaStageProps {
  /** Selects one of the 7 channel editorial presets */
  channelPreset?: ChannelPresetId;
  /**
   * 3-Shot Clean Editorial Grammar:
   * - "pure-photo": Full-bleed archival documentary photography, zero HUD/clutter
   * - "pure-diagram": Tactile matte editorial paper/slate infographic, generous whitespace
   * - "hybrid-accent": Clean real photo + ONE surgical hand-drawn ink accent
   */
  shotMode?: ShotMode;
  /** Optional overrides (backward-compatible with earlier callers) */
  photoSrc?: string;
  photoFallbackUrl?: string;
  clippingSrc?: string;
  clippingFallbackUrl?: string;
  archiveCode?: string;
  eyebrow?: string;
  headline?: string;
  highlightWord?: string;
  clippingTag?: string;
  marginNote?: string;
  caption?: string;
  photoCredit?: string;
  accentInk?: string;
  showHostCameo?: boolean;
  diagramTheme?: "paper" | "slate";
}

interface PresetEditorialConfig {
  id: ChannelPresetId;
  defaultShotMode: ShotMode;
  brandLabel: string;
  eyebrow: string;
  sectionKicker: string;
  sectionRight: string;
  headline: string;
  highlightWord: string;
  caption: string;
  photoCredit: string;
  accentInk: string;
  highlightColor: string;
  photoSrc: string;
  photoObjectPosition: string;
  photoFilter: string;
  /** Single surgical hybrid-accent annotation */
  hybridCalloutFigure: string;
  hybridCalloutSub: string;
  hybridCirclePath: string;
  hybridPointerPath: string;
  hybridLabelPos: { left: number; top: number };
  /** Clean editorial breakdown for pure-diagram mode */
  diagramHeadlineLine1: string;
  diagramHeadlineHighlight: string;
  diagramHeadlineLine2: string;
  diagramDeck: string;
  diagramUnitNote: string;
  diagramScaleTicks: string[];
  diagramSegments: DiagramSegment[];
  diagramTakeawayStat: string;
  diagramTakeawayText: string;
  diagramSource: string;
}

const CHANNEL_PRESETS: Record<ChannelPresetId, PresetEditorialConfig> = {
  "vn-history": {
    id: "vn-history",
    defaultShotMode: "pure-photo",
    brandLabel: "BÒ HỌC LỊCH SỬ",
    eyebrow: "BẠCH ĐẰNG · NĂM 938",
    sectionKicker: "BIÊN NIÊN SỬ VIỆT",
    sectionRight: "BẠCH ĐẰNG · 938",
    headline: "Trận địa cọc gỗ và con nước rút nhấn chìm",
    highlightWord: "hạm đội Nam Hán",
    caption:
      "Ngô Quyền không đấu sức tàu lớn — ông biến nhịp thủy triều cửa sông thành bẫy diệt địch, mở ra kỷ nguyên độc lập.",
    photoCredit: "Nguồn: Di tích bãi cọc Bạch Đằng · Wikimedia Commons",
    accentInk: "#C83E2B",
    highlightColor: "#E8C98A",
    photoSrc: "art/vh-s01/bach_dang_stakes.jpg",
    photoObjectPosition: "50% 42%",
    photoFilter: "contrast(1.08) saturate(0.78) sepia(0.14) brightness(0.95)",
    hybridCalloutFigure: "3 mét",
    hybridCalloutSub: "Biên độ triều rút khóa chết thuyền chiến",
    hybridCirclePath:
      "M 310 660 C 480 618 672 668 676 774 C 680 878 518 938 344 920 C 178 902 126 822 158 732 C 186 654 272 634 405 642",
    hybridPointerPath: "M 642 686 C 696 620 742 582 786 556",
    hybridLabelPos: { left: 690, top: 432 },
    diagramHeadlineLine1: "Cấu trúc trận địa",
    diagramHeadlineHighlight: "Bạch Đằng 938",
    diagramHeadlineLine2: "vận hành theo con nước",
    diagramDeck:
      "Thay vì đối đầu trực diện hạm đội đông gấp nhiều lần, Ngô Quyền tính chuẩn từng giờ lên xuống của thủy triều.",
    diagramUnitNote: "NHỊP ĐIỀU TRẬN ĐÁNH · 4 GIAI ĐOẠN",
    diagramScaleTicks: ["Triều lên", "Nhử địch", "Triều rút", "Tổng công kích"],
    diagramSegments: [
      {
        label: "Đóng cọc gỗ bịt sắt",
        sublabel: "Cắm chìm dưới lòng cửa sông lúc nước cạn",
        valueLabel: "Bí mật",
        percent: 25,
        color: "#2C423F",
      },
      {
        label: "Thuyền nhẹ ra khiêu chiến",
        sublabel: "Dẫn dụ chiến thuyền Nam Hán vượt qua bãi cọc khi triều cao",
        valueLabel: "Nhử địch",
        percent: 25,
        color: "#C4462B",
      },
      {
        label: "Con nước rút mạnh",
        sublabel: "Mực nước hạ nhanh 2–3 mét, cọc nhọn nhô lên khóa đáy thuyền",
        valueLabel: "Triều rút",
        percent: 25,
        color: "#C78A2E",
      },
      {
        label: "Phản công từ hai bờ",
        sublabel: "Tiêu diệt hơn nửa quân Nam Hán, chấm dứt 1.000 năm Bắc thuộc",
        valueLabel: "Quyết định",
        percent: 25,
        color: "#6B655D",
      },
    ],
    diagramTakeawayStat: "938",
    diagramTakeawayText:
      "Chiến thắng Bạch Đằng mở ra kỷ nguyên độc lập tự chủ lâu dài của dân tộc Việt Nam.",
    diagramSource: "Nguồn: Đại Việt Sử Ký Toàn Thư · Bảo tàng Lịch sử Quốc gia",
  },

  "vn-teardown": {
    id: "vn-teardown",
    defaultShotMode: "pure-diagram",
    brandLabel: "BÒ BÓC GIÁ",
    eyebrow: "GIẢI PHẪU CHI PHÍ · F&B VIỆT NAM",
    sectionKicker: "GIẢI PHẪU CHI PHÍ",
    sectionRight: "F&B VIỆT NAM",
    headline: "Ly trà sữa 65.000đ: Tiền thật nằm ở",
    highlightWord: "nguyên liệu hay mặt bằng?",
    caption:
      "Giá vốn nguyên liệu chỉ khoảng 9.500đ — hơn 85% số tiền bạn trả nằm ở mặt bằng, chiết khấu sàn và vận hành.",
    photoCredit: "Nguồn: Khảo sát cấu trúc chi phí F&B Việt Nam",
    accentInk: "#B83823",
    highlightColor: "#F2C14E",
    photoSrc: "art/mixed-media/bubble_tea_real.jpg",
    photoObjectPosition: "50% 44%",
    photoFilter: "contrast(1.08) saturate(0.92) brightness(0.90)",
    hybridCalloutFigure: "9.500đ",
    hybridCalloutSub: "Tổng giá vốn trà, sữa, trân châu & ly nhựa",
    hybridCirclePath:
      "M 476 690 C 650 668 784 794 768 958 C 752 1126 604 1236 452 1214 C 304 1192 246 1054 276 896 C 304 752 388 682 544 688",
    hybridPointerPath: "M 738 762 C 788 680 818 626 838 584",
    hybridLabelPos: { left: 660, top: 446 },
    diagramHeadlineLine1: "Trong ly trà sữa",
    diagramHeadlineHighlight: "65.000đ,",
    diagramHeadlineLine2: "tiền của bạn thực sự đi đâu?",
    diagramDeck:
      "Nguyên liệu pha chế chỉ chiếm chưa tới một phần sáu hóa đơn — phần lớn nằm ở chi phí mặt bằng và hoa hồng sàn giao đồ ăn.",
    diagramUnitNote: "CƠ CẤU CHI PHÍ TRÊN MỖI LY BÁN LẺ · ĐƠN VỊ: VNĐ",
    diagramScaleTicks: ["0đ", "15k", "32,5k", "50k", "65.000đ"],
    diagramSegments: [
      {
        label: "Nguyên liệu cốt lõi (COGS)",
        sublabel: "Trà Ô Long, sữa tươi, trân châu, ly nhựa & nắp",
        valueLabel: "9.500đ",
        percent: 14.6,
        color: "#1F4E50",
      },
      {
        label: "Mặt bằng & điện nước",
        sublabel: "Thuê cửa hàng mặt phố, điều hòa, khấu hao nội thất",
        valueLabel: "16.500đ",
        percent: 25.4,
        color: "#C4462B",
      },
      {
        label: "Chiết khấu sàn & khuyến mãi",
        sublabel: "Hoa hồng app giao hàng, mã giảm giá đồng tài trợ",
        valueLabel: "15.500đ",
        percent: 23.8,
        color: "#D4892A",
      },
      {
        label: "Nhân sự & vận hành",
        sublabel: "Pha chế, quản lý ca, đào tạo & kiểm soát chất lượng",
        valueLabel: "13.000đ",
        percent: 20.0,
        color: "#6E6A63",
      },
      {
        label: "Lợi nhuận ròng & thương hiệu",
        sublabel: "Marketing, R&D công thức và biên lãi sau thuế",
        valueLabel: "10.500đ",
        percent: 16.2,
        color: "#B4ABA0",
      },
    ],
    diagramTakeawayStat: "14,6%",
    diagramTakeawayText:
      "là tỷ lệ tiền nguyên liệu thật trong ly 65.000đ. 85,4% còn lại trả cho vị trí cửa hàng, chiết khấu sàn và thương hiệu.",
    diagramSource: "Nguồn: Khảo sát ngành F&B Việt Nam · Ước tính trung vị chuỗi lớn",
  },

  "vn-geo": {
    id: "vn-geo",
    defaultShotMode: "hybrid-accent",
    brandLabel: "BÒ HỌC ĐỊA LÝ",
    eyebrow: "ĐỊA CHÍNH TRỊ · EO BIỂN MALACCA",
    sectionKicker: "ĐỊA CHÍNH TRỊ BIỂN",
    sectionRight: "EO BIỂN MALACCA",
    headline: "Vì sao 30% hàng hải thế giới dồn qua",
    highlightWord: "cổ chai 2,8 km?",
    caption:
      "Nếu eo biển Malacca bị nghẽn, mọi con tàu từ Ấn Độ Dương sang Biển Đông lập tức phải đi vòng thêm hơn 1.000 hải lý.",
    photoCredit: "Nguồn: Cảng Singapore · Wikimedia Commons",
    accentInk: "#D93829",
    highlightColor: "#F2C96B",
    photoSrc: "art/vg-s01/singapore_port.jpg",
    photoObjectPosition: "52% 48%",
    photoFilter: "contrast(1.08) saturate(0.84) brightness(0.88)",
    hybridCalloutFigure: "2,8 km",
    hybridCalloutSub: "Bề rộng hẹp nhất eo biển Malacca",
    hybridCirclePath:
      "M 520 676 C 682 652 802 720 790 818 C 778 914 636 962 490 946 C 350 930 278 858 302 770 C 324 686 438 648 584 666",
    hybridPointerPath: "M 678 672 C 714 598 734 532 746 474",
    hybridLabelPos: { left: 556, top: 318 },
    diagramHeadlineLine1: "Nút thắt hàng hải",
    diagramHeadlineHighlight: "Eo biển Malacca",
    diagramHeadlineLine2: "nắm giữ thương mại châu Á",
    diagramDeck:
      "Hơn 90.000 lượt tàu hàng mỗi năm phải chen qua hành lang hẹp bậc nhất hành tinh.",
    diagramUnitNote: "TỶ TRỌNG LƯU LƯỢNG HÀNG HẢI ĐI QUA MALACCA",
    diagramScaleTicks: ["0%", "25%", "50%", "75%", "100%"],
    diagramSegments: [
      {
        label: "Dầu thô nhập khẩu Đông Á",
        sublabel: "Tuyến cung ứng năng lượng sống còn của Trung Quốc, Nhật, Hàn",
        valueLabel: "80%",
        percent: 45,
        color: "#C4462B",
      },
      {
        label: "Container thương mại toàn cầu",
        sublabel: "Hàng hóa kết nối châu Âu, Trung Đông với Đông Á",
        valueLabel: "30%",
        percent: 32,
        color: "#1F4E50",
      },
      {
        label: "Khí hóa lỏng LNG & nguyên liệu",
        sublabel: "Vận tải biển từ Qatar, Úc tới các nền kinh tế công nghiệp",
        valueLabel: "23%",
        percent: 23,
        color: "#D4892A",
      },
    ],
    diagramTakeawayStat: "2,8 km",
    diagramTakeawayText:
      "Bề rộng hẹp nhất tại eo Phillips — nơi hơn 90.000 tàu viễn dương đi qua mỗi năm.",
    diagramSource: "Nguồn: UNCTAD · Cơ quan Hàng hải Singapore (MPA)",
  },

  "global-biz": {
    id: "global-biz",
    defaultShotMode: "hybrid-accent",
    brandLabel: "LEDGER & LORE",
    eyebrow: "SEC 10-K · COSTCO WHOLESALE",
    sectionKicker: "UNIT ECONOMICS",
    sectionRight: "COSTCO · FY2024",
    headline: "Why Costco refuses to raise its",
    highlightWord: "$1.50 hot dog",
    caption:
      "The $1.50 combo isn't food service — it's the cheapest customer-retention engine on Wall Street.",
    photoCredit: "Source: Wikimedia Commons · Bart Everson (CC BY 2.0)",
    accentInk: "#C83E2B",
    highlightColor: "#EBC351",
    photoSrc: "art/gb-s01/costco_interior.jpg",
    photoObjectPosition: "22% 62%",
    photoFilter: "contrast(1.10) saturate(0.84) brightness(0.86)",
    hybridCalloutFigure: "$4.83B",
    hybridCalloutSub: "Annual membership fees = 72% of EBIT",
    hybridCirclePath:
      "M 320 690 C 468 656 592 722 582 830 C 572 938 440 996 302 978 C 166 960 104 876 126 774 C 148 676 254 646 394 662",
    hybridPointerPath: "M 538 714 C 594 640 644 596 688 566",
    hybridLabelPos: { left: 576, top: 432 },
    diagramHeadlineLine1: "Where Costco's",
    diagramHeadlineHighlight: "real profit",
    diagramHeadlineLine2: "actually comes from",
    diagramDeck:
      "Retail merchandise is sold near cost — membership cards quietly generate the vast majority of operating income.",
    diagramUnitNote: "COSTCO OPERATING INCOME BREAKDOWN · FY 2024",
    diagramScaleTicks: ["0%", "25%", "50%", "75%", "100%"],
    diagramSegments: [
      {
        label: "Membership Fees",
        sublabel: "Recurring annual cards with 93% North America renewal rate",
        valueLabel: "$4.83B",
        percent: 72,
        color: "#1F4E50",
      },
      {
        label: "Merchandise Margin",
        sublabel: "Capped 14% retail markup covering warehouse overhead",
        valueLabel: "$1.88B",
        percent: 28,
        color: "#C4462B",
      },
    ],
    diagramTakeawayStat: "72%",
    diagramTakeawayText:
      "of Costco's operating profit comes straight from membership fees — the $1.50 hot dog simply keeps you renewing.",
    diagramSource: "Source: Costco Wholesale Corp. Form 10-K (FY2024)",
  },

  "global-geo": {
    id: "global-geo",
    defaultShotMode: "pure-photo",
    brandLabel: "ATLAS & ASH",
    eyebrow: "NUBIAN DESERT · 1899 BORDER",
    sectionKicker: "CARTOGRAPHIC ANOMALY",
    sectionRight: "BIR TAWIL",
    headline: "The 2,060 km² desert strip that",
    highlightWord: "neither nation wants",
    caption:
      "Two colonial maps drew two conflicting borders — leaving a trapezoid of desert unclaimed by any state on Earth.",
    photoCredit: "Source: Vyacheslav Argenberg · Wikimedia Commons (CC BY 4.0)",
    accentInk: "#C83E2B",
    highlightColor: "#F2C96B",
    photoSrc: "art/gg-s01/nubian_desert.jpg",
    photoObjectPosition: "50% 46%",
    photoFilter: "contrast(1.08) saturate(0.88) sepia(0.12) brightness(0.90)",
    hybridCalloutFigure: "2,060 km²",
    hybridCalloutSub: "Claiming Bir Tawil forfeits the Hala'ib Triangle",
    hybridCirclePath:
      "M 380 710 C 540 676 696 734 686 832 C 676 928 532 978 378 960 C 234 944 176 868 206 782 C 234 702 324 676 462 690",
    hybridPointerPath: "M 632 718 C 686 644 732 600 772 570",
    hybridLabelPos: { left: 590, top: 440 },
    diagramHeadlineLine1: "Why nobody claims",
    diagramHeadlineHighlight: "Bir Tawil",
    diagramHeadlineLine2: "on the Egypt–Sudan border",
    diagramDeck:
      "Each country recognizes the colonial treaty that grants it the fertile Hala'ib coast — leaving Bir Tawil stranded.",
    diagramUnitNote: "LAND AREA COMPARISON · KM²",
    diagramScaleTicks: ["0", "5,000", "10,000", "15,000", "22,640 km²"],
    diagramSegments: [
      {
        label: "Hala'ib Triangle (Disputed Prize)",
        sublabel: "Red Sea coastline, ports, and mineral deposits",
        valueLabel: "20,580 km²",
        percent: 91,
        color: "#1F4E50",
      },
      {
        label: "Bir Tawil (Terra Nullius)",
        sublabel: "Arid landlocked desert — zero permanent population",
        valueLabel: "2,060 km²",
        percent: 9,
        color: "#C4462B",
      },
    ],
    diagramTakeawayStat: "10×",
    diagramTakeawayText:
      "The Hala'ib Triangle is ten times larger and borders the Red Sea — so both nations reject Bir Tawil.",
    diagramSource: "Source: U.S. Army Map Service · Anglo-Egyptian Treaty Records",
  },

  "global-history": {
    id: "global-history",
    defaultShotMode: "pure-photo",
    brandLabel: "CHRONOS & CROWN",
    eyebrow: "BATTLE OF CANNAE · 216 BC",
    sectionKicker: "CLASSICAL STRATEGY",
    sectionRight: "CANNAE · 216 BC",
    headline: "How Hannibal trapped 86,000 Romans in a",
    highlightWord: "double envelopment",
    caption:
      "By letting his thin center bow inward, Hannibal turned Rome's greatest weapon — sheer infantry mass — into an inescapable trap.",
    photoCredit: "Source: Capua Marble Bust · National Archaeological Museum of Naples",
    accentInk: "#C83E2B",
    highlightColor: "#E5C068",
    photoSrc: "art/gh-s01/hannibal_bust.jpg",
    photoObjectPosition: "34% 24%",
    photoFilter: "contrast(1.14) saturate(0.32) sepia(0.22) brightness(0.86)",
    hybridCalloutFigure: "50,000+",
    hybridCalloutSub: "Roman soldiers lost in a single afternoon",
    hybridCirclePath:
      "M 560 660 C 710 628 846 694 834 800 C 822 904 686 958 548 940 C 414 922 362 842 390 746 C 416 658 504 632 634 646",
    hybridPointerPath: "M 756 668 C 792 612 818 576 846 548",
    hybridLabelPos: { left: 618, top: 432 },
    diagramHeadlineLine1: "The arithmetic of",
    diagramHeadlineHighlight: "Cannae 216 BC",
    diagramHeadlineLine2: "outnumbered yet victorious",
    diagramDeck:
      "Hannibal commanded nearly half as many troops as Rome — yet achieved history's textbook encirclement.",
    diagramUnitNote: "DEPLOYED FORCES · AUGUST 2, 216 BC",
    diagramScaleTicks: ["0", "35k", "70k", "105k", "136,000 men"],
    diagramSegments: [
      {
        label: "Roman Republic Army",
        sublabel: "86,000 infantry & cavalry under Varro and Paullus",
        valueLabel: "86,000",
        percent: 63,
        color: "#C4462B",
      },
      {
        label: "Carthaginian Coalition",
        sublabel: "50,000 African, Iberian, Gallic & Numidian troops",
        valueLabel: "50,000",
        percent: 37,
        color: "#1F4E50",
      },
    ],
    diagramTakeawayStat: "63%",
    diagramTakeawayText:
      "Rome outnumbered Carthage by 36,000 soldiers — yet lost more than half its force before sunset.",
    diagramSource: "Source: Polybius, Histories Book III · Livy, Ab Urbe Condita",
  },

  "vn-sport": {
    id: "vn-sport",
    defaultShotMode: "hybrid-accent",
    brandLabel: "SA BÀN 90'",
    eyebrow: "PHÂN TÍCH CHIẾN THUẬT · 3-2-5",
    sectionKicker: "SA BÀN CHIẾN THUẬT",
    sectionRight: "BOX MIDFIELD",
    headline: "Cú bẻ lái biến hậu vệ biên thành",
    highlightWord: "số 6 thứ hai",
    caption:
      "Khi hậu vệ biên bó vào giữa tạo sơ đồ 3-2-5, đội kiểm soát áp đảo trung lộ 4 đánh 3 và khóa chặt pha phản công.",
    photoCredit: "Nguồn: Wikimedia Commons · Austiñobobbiño (CC BY 4.0)",
    accentInk: "#65A30D",
    highlightColor: "#BEF264",
    photoSrc: "art/mixed-media/football_stadium_pitch.jpg",
    photoObjectPosition: "50% 82%",
    photoFilter: "contrast(1.10) saturate(0.88) brightness(0.84)",
    hybridCalloutFigure: "4 vs 3",
    hybridCalloutSub: "Quá tải trung lộ nhờ hậu vệ biên bó trong",
    hybridCirclePath:
      "M 430 750 C 594 720 732 778 724 872 C 716 966 576 1018 424 1002 C 282 986 226 914 256 826 C 284 744 374 724 510 736",
    hybridPointerPath: "M 678 764 C 728 696 768 654 806 624",
    hybridLabelPos: { left: 604, top: 492 },
    diagramHeadlineLine1: "Vì sao sơ đồ",
    diagramHeadlineHighlight: "3-2-5",
    diagramHeadlineLine2: "thống trị bóng đá hiện đại?",
    diagramDeck:
      "Bó một hậu vệ biên vào trung lộ biến hàng tiền vệ thành khối hộp 4 người, bóp nghẹt mọi tuyến chuyền đối thủ.",
    diagramUnitNote: "PHÂN BỔ 10 CẦU THỦ TRÊN SÂN KHI KIỂM SOÁT BÓNG",
    diagramScaleTicks: ["Hàng thủ", "Trung lộ", "Hàng công"],
    diagramSegments: [
      {
        label: "3 Trung vệ bọc lót",
        sublabel: "Chốt chặn chống phản công trực diện",
        valueLabel: "3 người",
        percent: 30,
        color: "#1F4E50",
      },
      {
        label: "2 Tiền vệ trụ (DM + IFB)",
        sublabel: "Hậu vệ biên bó trong giữ nhịp luân chuyển bóng",
        valueLabel: "2 người",
        percent: 20,
        color: "#65A30D",
      },
      {
        label: "5 Mũi nhọn áp sát",
        sublabel: "Chiếm trọn 5 hành lang tấn công chiều ngang sân",
        valueLabel: "5 người",
        percent: 50,
        color: "#C4462B",
      },
    ],
    diagramTakeawayStat: "+34%",
    diagramTakeawayText:
      "Tỷ lệ thu hồi bóng ngay ở 1/3 giữa sân tăng vọt khi đội bóng duy trì cấu trúc khối hộp 3-2-5.",
    diagramSource: "Nguồn: Phân tích dữ liệu chiến thuật Premier League",
  },
};

const resolveMediaUrl = (raw: string): string => {
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw;
  }
  return staticFile(raw.replace(/^\/+/, ""));
};

const computeGentleCamera = (frame: number, fps: number, durationInFrames: number) => {
  const t = frame / fps;
  const prog = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const easedPush = 1 - Math.pow(1 - prog, 2);
  const driftX = Math.sin(t * 0.45) * 4.5;
  const driftY = Math.cos(t * 0.38) * 3.2;
  const scale = 1.03 + easedPush * 0.035;
  return { driftX, driftY, scale };
};

/** Subtle 35mm documentary film grain — zero synthetic scratches or heavy vignettes */
const SubtleFilmGrain: React.FC<{ frame: number; opacity?: number }> = ({
  frame,
  opacity = 0.06,
}) => {
  const grainSeed = 1 + (Math.floor(frame / 3) % 12);
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <filter id={`clean-grain-${grainSeed}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.78"
          numOctaves={2}
          seed={grainSeed}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter={`url(#clean-grain-${grainSeed})`} />
    </svg>
  );
};

/** Subtle warm paper fiber texture for pure-diagram editorial canvas */
const MattePaperGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.04 }) => (
  <svg
    width="1080"
    height="1920"
    viewBox="0 0 1080 1920"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity,
      mixBlendMode: "multiply",
      pointerEvents: "none",
      zIndex: 2,
    }}
  >
    <filter id="editorial-paper-fiber">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.65"
        numOctaves={3}
        seed={7}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1080" height="1920" filter="url(#editorial-paper-fiber)" />
  </svg>
);

/**
 * Shared clean lower-third editorial typography for pure-photo & hybrid-accent shots.
 * Zero boxes, zero borders, zero HUD pills, zero highlight blocks.
 */
const EditorialLowerThird: React.FC<{
  eyebrow: string;
  headline: string;
  highlightWord: string;
  caption: string;
  photoCredit: string;
  accentInk: string;
  highlightColor: string;
  enterProgress: number;
}> = ({
  eyebrow,
  headline,
  highlightWord,
  caption,
  photoCredit,
  accentInk,
  highlightColor,
  enterProgress,
}) => (
  <div
    style={{
      position: "absolute",
      left: 76,
      right: 76,
      bottom: 102,
      zIndex: 25,
      opacity: enterProgress,
      transform: `translateY(${(1 - enterProgress) * 18}px)`,
    }}
  >
    {/* Quiet chapter eyebrow */}
    <div
      style={{
        fontFamily: V5_FONTS.sans,
        fontSize: 17,
        fontWeight: 600,
        letterSpacing: "0.20em",
        textTransform: "uppercase",
        color: "rgba(232, 214, 178, 0.88)",
        textShadow: "0 2px 12px rgba(0, 0, 0, 0.65)",
      }}
    >
      {eyebrow}
    </div>

    {/* Delicate editorial hair rule */}
    <div
      style={{
        width: 48,
        height: 2.5,
        backgroundColor: accentInk,
        marginTop: 18,
        marginBottom: 22,
      }}
    />

    {/* Magazine-grade Vietnamese serif headline (zero highlighter box!) */}
    <div
      style={{
        fontFamily: EDITORIAL_SERIF,
        fontSize: 60,
        fontWeight: 600,
        lineHeight: 1.18,
        letterSpacing: "-0.015em",
        color: "#FAF6EE",
        textShadow: "0 6px 28px rgba(0, 0, 0, 0.68)",
      }}
    >
      {headline}{" "}
      <span
        style={{
          fontStyle: "italic",
          fontWeight: 600,
          color: highlightColor,
        }}
      >
        {highlightWord}
      </span>
    </div>

    {/* Calm documentary caption */}
    <div
      style={{
        marginTop: 22,
        fontFamily: V5_FONTS.sans,
        fontSize: 27,
        fontWeight: 400,
        lineHeight: 1.5,
        color: "rgba(246, 241, 232, 0.88)",
        maxWidth: 880,
        textShadow: "0 3px 16px rgba(0, 0, 0, 0.72)",
      }}
    >
      {caption}
    </div>

    {/* Quiet archival credit */}
    <div
      style={{
        marginTop: 26,
        fontFamily: V5_FONTS.sans,
        fontSize: 15.5,
        fontWeight: 400,
        letterSpacing: "0.03em",
        color: "rgba(235, 226, 210, 0.56)",
      }}
    >
      {photoCredit}
    </div>
  </div>
);

/**
 * SHOT MODE 1: PURE PHOTO
 * Full-bleed crisp archival photography, generous open breathing space,
 * refined bottom editorial typography, zero HUD/boxes/drawn clutter.
 */
const PurePhotoShot: React.FC<{
  photoUrl: string;
  onPhotoError: () => void;
  preset: PresetEditorialConfig;
  eyebrow: string;
  headline: string;
  highlightWord: string;
  caption: string;
  photoCredit: string;
  accentInk: string;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({
  photoUrl,
  onPhotoError,
  preset,
  eyebrow,
  headline,
  highlightWord,
  caption,
  photoCredit,
  accentInk,
  frame,
  fps,
  durationInFrames,
}) => {
  const cam = computeGentleCamera(frame, fps, durationInFrames);
  const textEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { mass: 1.0, damping: 24, stiffness: 130 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C0B0A", overflow: "hidden" }}>
      {/* Full-bleed photograph filling 100% of canvas */}
      <div
        style={{
          position: "absolute",
          inset: -28,
          transform: `translate3d(${cam.driftX}px, ${cam.driftY}px, 0) scale(${cam.scale})`,
          transformOrigin: "50% 45%",
        }}
      >
        <Img
          src={photoUrl}
          onError={onPhotoError}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: preset.photoObjectPosition,
            filter: preset.photoFilter,
          }}
        />
      </div>

      {/* Feather-soft bottom gradient only — leaves top 58%+ completely open & breathable */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(10,9,8,0.06) 0%, rgba(10,9,8,0) 20%, rgba(10,9,8,0) 52%, rgba(10,9,8,0.56) 72%, rgba(9,8,7,0.88) 88%, rgba(8,7,6,0.96) 100%)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />

      <EditorialLowerThird
        eyebrow={eyebrow}
        headline={headline}
        highlightWord={highlightWord}
        caption={caption}
        photoCredit={photoCredit}
        accentInk={accentInk}
        highlightColor={preset.highlightColor}
        enterProgress={textEnter}
      />

      <SubtleFilmGrain frame={frame} opacity={0.055} />
    </AbsoluteFill>
  );
};

/**
 * SHOT MODE 2: PURE DIAGRAM
 * Tactile matte warm paper (or deep editorial slate) — NO background photo.
 * High-craft print magazine infographic with generous whitespace & crisp Vietnamese typography.
 */
const PureDiagramShot: React.FC<{
  preset: PresetEditorialConfig;
  theme: "paper" | "slate";
  frame: number;
  fps: number;
}> = ({ preset, theme, frame, fps }) => {
  const isDark = theme === "slate";
  const bg = isDark ? "#141618" : "#F4EFE6";
  const ink = isDark ? "#F5F2EB" : "#181614";
  const muted = isDark ? "#A6A199" : "#666057";
  const subtle = isDark ? "#7F7A72" : "#80796E";
  const rule = isDark ? "rgba(245, 242, 235, 0.16)" : "#D8D0C2";
  const strongRule = isDark ? "rgba(245, 242, 235, 0.72)" : "#1C1917";
  const calloutBg = isDark ? "rgba(255, 255, 255, 0.04)" : "#EBE4D6";
  const accent = isDark ? "#E05A42" : preset.accentInk;

  const headerEnter = spring({
    frame,
    fps,
    config: { mass: 0.9, damping: 24, stiffness: 140 },
  });

  const barReveal = interpolate(frame, [10, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const takeawayEnter = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { mass: 1.0, damping: 24, stiffness: 130 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: ink,
        overflow: "hidden",
        padding: "106px 78px 92px 78px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
      }}
    >
      {!isDark && <MattePaperGrain opacity={0.04} />}

      {/* TOP SECTION: MASTHEAD + EDITORIAL HEADLINE */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          opacity: headerEnter,
          transform: `translateY(${(1 - headerEnter) * 14}px)`,
        }}
      >
        {/* Economist / NYT-style crisp top double-rule masthead */}
        <div
          style={{
            borderTop: `2.5px solid ${strongRule}`,
            borderBottom: `1px solid ${rule}`,
            padding: "16px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: V5_FONTS.sans,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: muted,
          }}
        >
          <span>{preset.sectionKicker}</span>
          <span style={{ color: accent }}>{preset.sectionRight}</span>
        </div>

        {/* Display Headline */}
        <div
          style={{
            marginTop: 46,
            fontFamily: EDITORIAL_SERIF,
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.18,
            letterSpacing: "-0.018em",
            color: ink,
          }}
        >
          {preset.diagramHeadlineLine1}{" "}
          <span style={{ color: accent, fontStyle: "italic" }}>
            {preset.diagramHeadlineHighlight}
          </span>
          <br />
          {preset.diagramHeadlineLine2}
        </div>

        {/* Editorial Deck */}
        <div
          style={{
            marginTop: 24,
            fontFamily: V5_FONTS.sans,
            fontSize: 25,
            fontWeight: 400,
            lineHeight: 1.52,
            color: muted,
            maxWidth: 860,
          }}
        >
          {preset.diagramDeck}
        </div>
      </div>

      {/* MIDDLE SECTION: MINIMALIST PROPORTIONAL DIAGRAM + LEDGER TABLE */}
      <div style={{ position: "relative", zIndex: 5, marginTop: 24 }}>
        {/* Micro unit note */}
        <div
          style={{
            fontFamily: V5_FONTS.sans,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: subtle,
            marginBottom: 18,
          }}
        >
          {preset.diagramUnitNote}
        </div>

        {/* Crisp Proportional Horizontal Stacked Bar */}
        <div
          style={{
            width: "100%",
            height: 62,
            display: "flex",
            gap: 3,
            overflow: "hidden",
            borderRadius: 3,
            backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#E4DDD0",
          }}
        >
          {preset.diagramSegments.map((seg, idx) => (
            <div
              key={idx}
              style={{
                width: `${seg.percent * barReveal}%`,
                height: "100%",
                backgroundColor: seg.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {seg.percent >= 14 && barReveal > 0.7 && (
                <span
                  style={{
                    fontFamily: V5_FONTS.sans,
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#FAF6EE",
                    letterSpacing: "0.02em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {Math.round(seg.percent)}%
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Quiet Axis Scale Ticks */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
            marginBottom: 42,
            fontFamily: V5_FONTS.sans,
            fontSize: 15,
            fontWeight: 500,
            color: subtle,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {preset.diagramScaleTicks.map((tick, idx) => (
            <span key={idx}>{tick}</span>
          ))}
        </div>

        {/* Clean Hairline Editorial Ledger Rows */}
        <div style={{ borderTop: `1px solid ${rule}` }}>
          {preset.diagramSegments.map((seg, idx) => {
            const rowEnter = spring({
              frame: Math.max(0, frame - (14 + idx * 5)),
              fps,
              config: { mass: 0.9, damping: 24, stiffness: 145 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "22px 0",
                  borderBottom: `1px solid ${rule}`,
                  opacity: rowEnter,
                  transform: `translateY(${(1 - rowEnter) * 10}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 18, maxWidth: 660 }}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      backgroundColor: seg.color,
                      marginTop: 8,
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: V5_FONTS.sans,
                        fontSize: 25,
                        fontWeight: 600,
                        lineHeight: 1.28,
                        color: ink,
                      }}
                    >
                      {seg.label}
                    </div>
                    <div
                      style={{
                        marginTop: 5,
                        fontFamily: V5_FONTS.sans,
                        fontSize: 18,
                        fontWeight: 400,
                        lineHeight: 1.4,
                        color: muted,
                      }}
                    >
                      {seg.sublabel}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    textAlign: "right",
                    flexShrink: 0,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <div
                    style={{
                      fontFamily: V5_FONTS.sans,
                      fontSize: 28,
                      fontWeight: 700,
                      color: idx === 0 ? accent : ink,
                      lineHeight: 1.15,
                    }}
                  >
                    {seg.valueLabel}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: V5_FONTS.sans,
                      fontSize: 17,
                      fontWeight: 500,
                      color: subtle,
                    }}
                  >
                    {seg.percent.toFixed(1).replace(".", ",")}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Restrained Editorial Pull-Stat Callout (Zero drop shadow, zero neon!) */}
        <div
          style={{
            marginTop: 44,
            backgroundColor: calloutBg,
            borderLeft: `4px solid ${accent}`,
            padding: "30px 34px",
            display: "flex",
            alignItems: "center",
            gap: 34,
            opacity: takeawayEnter,
            transform: `translateY(${(1 - takeawayEnter) * 14}px)`,
          }}
        >
          <div
            style={{
              fontFamily: EDITORIAL_SERIF,
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1,
              color: accent,
              flexShrink: 0,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {preset.diagramTakeawayStat}
          </div>
          <div
            style={{
              fontFamily: V5_FONTS.sans,
              fontSize: 22.5,
              fontWeight: 400,
              lineHeight: 1.48,
              color: ink,
            }}
          >
            {preset.diagramTakeawayText}
          </div>
        </div>
      </div>

      {/* QUIET EDITORIAL FOOTER */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          borderTop: `1px solid ${rule}`,
          paddingTop: 22,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: V5_FONTS.sans,
        }}
      >
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: ink,
          }}
        >
          {preset.brandLabel}
        </span>
        <span
          style={{
            fontSize: 15.5,
            fontWeight: 400,
            color: subtle,
          }}
        >
          {preset.diagramSource}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * SHOT MODE 3: HYBRID ACCENT
 * Clean real photograph + ONLY ONE surgical hand-drawn vermilion ink accent + quiet label.
 * Zero HUD bars, zero tape/cutout clutter, zero mascot polaroid, zero floating boxes!
 */
const HybridAccentShot: React.FC<{
  photoUrl: string;
  onPhotoError: () => void;
  preset: PresetEditorialConfig;
  eyebrow: string;
  headline: string;
  highlightWord: string;
  caption: string;
  photoCredit: string;
  accentInk: string;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({
  photoUrl,
  onPhotoError,
  preset,
  eyebrow,
  headline,
  highlightWord,
  caption,
  photoCredit,
  accentInk,
  frame,
  fps,
  durationInFrames,
}) => {
  const cam = computeGentleCamera(frame, fps, durationInFrames);

  const textEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { mass: 1.0, damping: 24, stiffness: 130 },
  });

  // Single surgical ink loop + gentle pointer stroke (fully settled by frame 72)
  const circleProg = interpolate(frame, [16, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const pointerProg = interpolate(frame, [44, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const labelOpacity = interpolate(frame, [54, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const evCircle = evolvePath(circleProg, preset.hybridCirclePath);
  const evPointer = evolvePath(pointerProg, preset.hybridPointerPath);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0D10", overflow: "hidden" }}>
      {/* Full-bleed crisp real photograph */}
      <div
        style={{
          position: "absolute",
          inset: -28,
          transform: `translate3d(${cam.driftX}px, ${cam.driftY}px, 0) scale(${cam.scale})`,
          transformOrigin: "50% 48%",
        }}
      >
        <Img
          src={photoUrl}
          onError={onPhotoError}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: preset.photoObjectPosition,
            filter: preset.photoFilter,
          }}
        />
      </div>

      {/* Natural directional scrim — keeps mid-frame photo luminous, grounds top-right callout & bottom title */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,11,14,0.34) 0%, rgba(8,11,14,0.14) 28%, rgba(8,11,14,0.04) 50%, rgba(8,11,14,0.52) 72%, rgba(7,9,12,0.90) 89%, rgba(6,8,10,0.97) 100%)",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />

      {/* ONE surgical hand-drawn ink annotation (circle + delicate leader stroke) */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 20,
        }}
      >
        <path
          d={preset.hybridCirclePath}
          fill="none"
          stroke={accentInk}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={evCircle.strokeDasharray}
          strokeDashoffset={evCircle.strokeDashoffset}
          opacity={circleProg > 0.01 ? 0.94 : 0}
          style={{ filter: "drop-shadow(0 3px 10px rgba(0, 0, 0, 0.65))" }}
        />
        <path
          d={preset.hybridPointerPath}
          fill="none"
          stroke={accentInk}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={evPointer.strokeDasharray}
          strokeDashoffset={evPointer.strokeDashoffset}
          opacity={pointerProg > 0.01 ? 0.92 : 0}
          style={{ filter: "drop-shadow(0 2px 8px rgba(0, 0, 0, 0.7))" }}
        />
      </svg>

      {/* Quiet, unboxed editorial ink callout label */}
      <div
        style={{
          position: "absolute",
          left: preset.hybridLabelPos.left,
          top: preset.hybridLabelPos.top,
          maxWidth: 410,
          zIndex: 22,
          opacity: labelOpacity,
          transform: `translateY(${(1 - labelOpacity) * 10}px)`,
        }}
      >
        <div
          style={{
            fontFamily: EDITORIAL_SERIF,
            fontStyle: "italic",
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.05,
            color: "#FAF6EE",
            textShadow: "0 4px 20px rgba(0, 0, 0, 0.85)",
          }}
        >
          {preset.hybridCalloutFigure}
        </div>
        <div
          style={{
            width: 56,
            height: 2.5,
            backgroundColor: accentInk,
            marginTop: 10,
            marginBottom: 10,
          }}
        />
        <div
          style={{
            fontFamily: V5_FONTS.sans,
            fontSize: 21,
            fontWeight: 500,
            lineHeight: 1.38,
            color: "rgba(250, 246, 238, 0.92)",
            textShadow: "0 3px 14px rgba(0, 0, 0, 0.9)",
          }}
        >
          {preset.hybridCalloutSub}
        </div>
      </div>

      {/* Unified lower-third documentary typography */}
      <EditorialLowerThird
        eyebrow={eyebrow}
        headline={headline}
        highlightWord={highlightWord}
        caption={caption}
        photoCredit={photoCredit}
        accentInk={accentInk}
        highlightColor={preset.highlightColor}
        enterProgress={textEnter}
      />

      <SubtleFilmGrain frame={frame} opacity={0.055} />
    </AbsoluteFill>
  );
};

/**
 * 3-Shot Clean Editorial Stage (`pure-photo` | `pure-diagram` | `hybrid-accent`)
 * Eliminates synthetic AI HUD clutter in favor of real documentary & magazine visual rhythm.
 */
export const MixedMediaStage: React.FC<MixedMediaStageProps> = (props) => {
  const preset = CHANNEL_PRESETS[props.channelPreset ?? "vn-history"];
  const shotMode: ShotMode = props.shotMode ?? preset.defaultShotMode;

  const photoSrc = props.photoSrc ?? preset.photoSrc;
  const eyebrow = props.eyebrow ?? props.archiveCode ?? preset.eyebrow;
  const headline = props.headline ?? preset.headline;
  const highlightWord = props.highlightWord ?? preset.highlightWord;
  const caption = props.caption ?? preset.caption;
  const photoCredit = props.photoCredit ?? preset.photoCredit;
  const accentInk = props.accentInk ?? preset.accentInk;

  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const [usePhotoFallback, setUsePhotoFallback] = useState(false);
  const photoUrl =
    usePhotoFallback && props.photoFallbackUrl
      ? props.photoFallbackUrl
      : resolveMediaUrl(photoSrc);

  if (shotMode === "pure-diagram") {
    return (
      <PureDiagramShot
        preset={preset}
        theme={props.diagramTheme ?? "paper"}
        frame={frame}
        fps={fps}
      />
    );
  }

  if (shotMode === "hybrid-accent") {
    return (
      <HybridAccentShot
        photoUrl={photoUrl}
        onPhotoError={() => {
          if (!usePhotoFallback && props.photoFallbackUrl) setUsePhotoFallback(true);
        }}
        preset={preset}
        eyebrow={eyebrow}
        headline={headline}
        highlightWord={highlightWord}
        caption={caption}
        photoCredit={photoCredit}
        accentInk={accentInk}
        frame={frame}
        fps={fps}
        durationInFrames={durationInFrames}
      />
    );
  }

  return (
    <PurePhotoShot
      photoUrl={photoUrl}
      onPhotoError={() => {
        if (!usePhotoFallback && props.photoFallbackUrl) setUsePhotoFallback(true);
      }}
      preset={preset}
      eyebrow={eyebrow}
      headline={headline}
      highlightWord={highlightWord}
      caption={caption}
      photoCredit={photoCredit}
      accentInk={accentInk}
      frame={frame}
      fps={fps}
      durationInFrames={durationInFrames}
    />
  );
};
