import { ChubbyStickConfig, ToonProp } from "./ChubbyStickRig";

export type ToonEraId =
  | "tran_dynasty"
  | "le_so_dynasty"
  | "tay_son"
  | "vu_dai_1940"
  | "vo_nhat_1945"
  | "modern_geo"
  | "modern_sport";

export interface EraWardrobeMeta {
  id: ToonEraId;
  label: string;
  periodTag: string;
  defaultProp: ToonProp;
  description: string;
  config: ChubbyStickConfig;
}

/**
 * SIGNATURE BRAND SYSTEM: "Con Bò Xuyên Không Nhòm Chuyện"
 * Every single era keeps the Cow's unmistakable spotted ears, golden curved horns,
 * dark forehead patch, and round glasses — while changing outfit, hat, colors,
 * and prop to match the exact Vietnamese historical / literary period!
 */
export const BO_ERA_WARDROBES: Record<ToonEraId, EraWardrobeMeta> = {
  tran_dynasty: {
    id: "tran_dynasty",
    label: "Bò Thời Trần",
    periodTag: "1225 – 1400",
    defaultProp: "fan",
    description: "Áo giao lĩnh cổ chéo đỏ son, khăn đóng đen viền vàng, cầm quạt xếp",
    config: {
      label: "Bò (Thời Trần)",
      skinColor: "#FFF4E3",
      bodyColor: "#991B1B",
      accentColor: "#FBBF24",
      limbColor: "#1C1917",
      shoeColor: "#451A03",
      hat: "khan_dong",
      hatColor: "#1C1917",
      hatAccent: "#FBBF24",
      glasses: true,
      isCowMascot: true,
      chubbiness: 1.2,
      heightScale: 0.98,
      outfitStyle: "ao_giao_linh",
      blush: true,
    },
  },
  le_so_dynasty: {
    id: "le_so_dynasty",
    label: "Bò Thời Lê Sơ",
    periodTag: "1428 – 1527",
    defaultProp: "imperial_seal",
    description: "Áo giao lĩnh xanh chàm trầm, mũ cánh chuồn gọn, cầm cuộn chiếu chỉ",
    config: {
      label: "Bò (Thời Lê)",
      skinColor: "#FFF4E3",
      bodyColor: "#1E3A8A",
      accentColor: "#FDE047",
      limbColor: "#1E293B",
      shoeColor: "#0F172A",
      hat: "mu_canh_chuon",
      hatColor: "#0F172A",
      hatAccent: "#F59E0B",
      glasses: true,
      isCowMascot: true,
      chubbiness: 1.2,
      heightScale: 0.98,
      outfitStyle: "royal_robe",
      blush: true,
    },
  },
  tay_son: {
    id: "tay_son",
    label: "Bò Nghĩa Quân Tây Sơn",
    periodTag: "1771 – 1802",
    defaultProp: "flag",
    description: "Áo ngắn nâu đỏ chiến trận, giáp đai lưng, nón lính, cờ lệnh",
    config: {
      label: "Bò (Tây Sơn)",
      skinColor: "#FFF4E3",
      bodyColor: "#B91C1C",
      accentColor: "#FACC15",
      limbColor: "#292524",
      shoeColor: "#451A03",
      hat: "mu_linh",
      hatAccent: "#FACC15",
      glasses: true,
      isCowMascot: true,
      scarfColor: "#FACC15",
      flagText: "THẦN TỐC 1789",
      chubbiness: 1.18,
      heightScale: 0.98,
      outfitStyle: "soldier_armor",
      blush: true,
    },
  },
  vu_dai_1940: {
    id: "vu_dai_1940",
    label: "Bò Làng Vũ Đại",
    periodTag: "1941 · Chí Phèo",
    defaultProp: "book",
    description: "Áo bà ba nâu đất, nón lá, khăn vắt vai nông thôn Bắc Bộ, cầm sổ ghi chép",
    config: {
      label: "Bò (Vũ Đại 1941)",
      skinColor: "#FFF4E3",
      bodyColor: "#7C4F2C",
      accentColor: "#FEF3C7",
      limbColor: "#3F3731",
      shoeColor: "#451A03",
      hat: "non_la",
      shoulderTowel: true,
      glasses: true,
      isCowMascot: true,
      chubbiness: 1.2,
      heightScale: 0.98,
      outfitStyle: "ao_ba_ba",
      blush: true,
    },
  },
  vo_nhat_1945: {
    id: "vo_nhat_1945",
    label: "Bò Vợ Nhặt 1945",
    periodTag: "1945 · Kim Lân",
    defaultProp: "bowl",
    description: "Áo bà ba bạc màu chàm/xám, khăn cổ cũ, cầm bát bánh đúc / cháo nóng",
    config: {
      label: "Bò (Vợ Nhặt 1945)",
      skinColor: "#FFF4E3",
      bodyColor: "#57534E",
      accentColor: "#D6D3D1",
      limbColor: "#292524",
      shoeColor: "#1C1917",
      hat: "non_la",
      shoulderTowel: true,
      glasses: true,
      isCowMascot: true,
      chubbiness: 1.12,
      heightScale: 0.96,
      outfitStyle: "ao_ba_ba",
      blush: true,
    },
  },
  modern_geo: {
    id: "modern_geo",
    label: "Bò Thám Hiểm",
    periodTag: "Địa Lý · Hiện Đại",
    defaultProp: "globe",
    description: "Áo khoác thám hiểm túi hộp, mũ safari, khăn đỏ, quả địa cầu",
    config: {
      label: "Bò Địa Lý",
      skinColor: "#FFF4E3",
      bodyColor: "#0284C7",
      accentColor: "#FBBF24",
      limbColor: "#1E293B",
      shoeColor: "#78350F",
      hat: "mu_tham_hiem",
      hatAccent: "#B45309",
      glasses: true,
      isCowMascot: true,
      scarfColor: "#EF4444",
      chubbiness: 1.2,
      heightScale: 0.98,
      outfitStyle: "explorer_vest",
      blush: true,
    },
  },
  modern_sport: {
    id: "modern_sport",
    label: "Bò Sa Bàn",
    periodTag: "Thể Thao · Chiến Thuật",
    defaultProp: "whistle",
    description: "Áo khoác HLV xanh ngọc, mũ lưỡi trai neon, còi & sa bàn chiến thuật",
    config: {
      label: "Bò Sa Bàn",
      skinColor: "#FFF4E3",
      bodyColor: "#047857",
      accentColor: "#A3E635",
      limbColor: "#0F172A",
      shoeColor: "#1E293B",
      hat: "mu_luoi_trai",
      hatColor: "#022C22",
      hatAccent: "#A3E635",
      glasses: true,
      isCowMascot: true,
      chubbiness: 1.18,
      heightScale: 0.98,
      outfitStyle: "coach_suit",
      blush: true,
    },
  },
};

export function resolveCowForEra(era: ToonEraId, customLabel?: string): ChubbyStickConfig {
  const base = BO_ERA_WARDROBES[era]?.config || BO_ERA_WARDROBES.modern_geo.config;
  return customLabel ? { ...base, label: customLabel } : base;
}
