import React from "react";

const INK = "#1A1411";

type LightingMood =
  | "dawn_mist"
  | "morning_gold"
  | "noon_warm"
  | "noon_scorching"
  | "afternoon_amber"
  | "sunset_crimson"
  | "dusk_indigo"
  | "moonlit_night"
  | "lantern_night"
  | "storm_rain"
  | "candle_interior"
  | "study_parchment"
  | "cave_fire"
  | "spring_blossom"
  | "stadium_floodlight"
  | "spotlight_gold";

type ArchKind =
  | "none"
  | "kiln_empty"
  | "thatch_hut"
  | "village_gate"
  | "pagoda_pavilion"
  | "citadel_wall"
  | "throne_pillars"
  | "prison_bars"
  | "wood_hall"
  | "bamboo_camp"
  | "market_stalls"
  | "stele_courtyard"
  | "library_shelves"
  | "printing_desk"
  | "altar_terrace"
  | "fortress_tower"
  | "watchtower"
  | "bridge_arch"
  | "cave_mouth"
  | "forge_shed"
  | "granary"
  | "communal_dinh"
  | "scholar_pavilion"
  | "stadium_stands"
  | "goalpost_net"
  | "trophy_podium"
  | "locker_room";

type HorizonKind =
  | "karst"
  | "river_estuary"
  | "ocean_waves"
  | "paddy_fields"
  | "mountain_gorge"
  | "pine_ridge"
  | "marsh_reeds"
  | "city_roofs"
  | "banana_bank"
  | "flat_courtyard"
  | "interior_wall"
  | "stadium_bowl";

type AmbientKind =
  | "rain"
  | "fireflies"
  | "embers"
  | "smoke"
  | "lanterns"
  | "petals"
  | "stars"
  | "mist"
  | "ripples"
  | "leaves"
  | "birds"
  | "waves";

type PropCluster =
  | "stakes_low"
  | "stakes_submerged"
  | "war_junk"
  | "dragon_boats"
  | "bamboo_grove"
  | "banyan_tree"
  | "banana_trees"
  | "peach_trees"
  | "pine_trees"
  | "clay_jars"
  | "wine_stalls"
  | "torches"
  | "brazier_smoke"
  | "wooden_banners"
  | "palisade"
  | "rice_straw_shields"
  | "bronze_drum"
  | "abacus_books"
  | "hearth_pot"
  | "well_stone"
  | "dock_posts"
  | "lotus_pads"
  | "camp_tents"
  | "stone_turtle"
  | "hanging_scrolls"
  | "sand_table"
  | "baskets_gossip"
  | "weapon_rack"
  | "wooden_desk"
  | "floodlights"
  | "football_pitch_lines"
  | "confetti_burst"
  | "score_board"
  | "press_backdrop"
  | "gym_weights"
  | "cafe_table"
  | "museum_pedestals"
  | "none";

export interface WorldStageRecipe {
  mood: LightingMood;
  horizon: HorizonKind;
  arch: ArchKind;
  props: PropCluster;
  ambient: AmbientKind;
  floorColor: string;
  floorTrim: string;
  accentHex?: string;
  /** Slight horizontal layout shift (-1..1) so even related periods look framed differently */
  archOffset?: number;
  /** Hue/tint variation seed for unique deterministic geometry */
  seed: number;
}

const SKY_GRADIENTS: Record<LightingMood, [string, string, string]> = {
  dawn_mist: ["#1E293B", "#64748B", "#CBD5E1"],
  morning_gold: ["#FEF3C7", "#FDE68A", "#F59E0B"],
  noon_warm: ["#BAE6FD", "#E0F2FE", "#FEF9C3"],
  noon_scorching: ["#FDE047", "#FB923C", "#FDE68A"],
  afternoon_amber: ["#FDE68A", "#F5C38A", "#D98A54"],
  sunset_crimson: ["#450A0A", "#9A3412", "#F59E0B"],
  dusk_indigo: ["#0F172A", "#312E81", "#B45309"],
  moonlit_night: ["#090D1A", "#1E293B", "#334155"],
  lantern_night: ["#180E0A", "#3B1A12", "#7C2D12"],
  storm_rain: ["#111827", "#374151", "#4B5563"],
  candle_interior: ["#1C120B", "#3B2214", "#5C351E"],
  study_parchment: ["#F7F1E3", "#EDE0C4", "#DFCEAA"],
  cave_fire: ["#140C09", "#2D1810", "#6B2D14"],
  spring_blossom: ["#FCE7F3", "#FDE68A", "#DBEAFE"],
  stadium_floodlight: ["#090F1E", "#13293D", "#1E3A5F"],
  spotlight_gold: ["#0F0D0A", "#292014", "#78350F"],
};

const M = (
  mood: LightingMood,
  horizon: HorizonKind,
  arch: ArchKind,
  props: PropCluster,
  ambient: AmbientKind,
  floorColor: string,
  floorTrim: string,
  seed: number,
  archOffset = 0,
  accentHex?: string
): WorldStageRecipe => ({
  mood,
  horizon,
  arch,
  props,
  ambient,
  floorColor,
  floorTrim,
  seed,
  archOffset,
  accentHex,
});

/**
 * 104+ genuinely distinct illustrated Vietnamese Historical & Literary World Stages.
 * Every beat in a 55-beat Long episode receives its own 1-of-1 worldStage!
 */
export const WORLD_STAGE_RECIPES: Record<string, WorldStageRecipe> = {
  // === LITERATURE (Bò Học Văn — Vũ Đại 1940s & Literary World) ===
  lit_kiln_dawn_mist: M("dawn_mist", "paddy_fields", "kiln_empty", "bamboo_grove", "mist", "#3B3126", "#5C4D3C", 1, 0),
  lit_widow_hut_bamboo: M("morning_gold", "banana_bank", "thatch_hut", "bamboo_grove", "birds", "#B69165", "#D1AE82", 2, -0.35),
  lit_stone_mill_yard: M("noon_warm", "paddy_fields", "thatch_hut", "clay_jars", "leaves", "#C2A174", "#DEC096", 3, 0.35),
  lit_sunrise_paddy_plough: M("morning_gold", "paddy_fields", "none", "baskets_gossip", "mist", "#6D8C48", "#8EAD63", 4, 0),
  lit_baba_silk_veranda: M("afternoon_amber", "interior_wall", "wood_hall", "hanging_scrolls", "lanterns", "#6D3A21", "#8C5234", 5, -0.25, "#DC2626"),
  lit_bakien_mahogany_hall: M("candle_interior", "interior_wall", "wood_hall", "wooden_desk", "embers", "#3B1D0F", "#5C2E19", 6, 0, "#F59E0B"),
  lit_village_banyan_drum: M("noon_warm", "flat_courtyard", "communal_dinh", "banyan_tree", "leaves", "#B8976D", "#D1B38A", 7, 0.25),
  lit_colonial_prison_cell: M("storm_rain", "interior_wall", "prison_bars", "clay_jars", "rain", "#292524", "#44403C", 8, 0),
  lit_scorching_village_lane: M("noon_scorching", "banana_bank", "village_gate", "bamboo_grove", "mist", "#C49A68", "#DFBC8E", 9, -0.3),
  lit_market_wine_stall: M("afternoon_amber", "city_roofs", "market_stalls", "wine_stalls", "smoke", "#9E7A54", "#C29F78", 10, 0.2),
  lit_burning_thatch_night: M("sunset_crimson", "city_roofs", "thatch_hut", "torches", "embers", "#2A1610", "#452319", 11, 0.1),
  lit_bakien_stone_gate: M("dusk_indigo", "flat_courtyard", "village_gate", "banyan_tree", "fireflies", "#4A3B30", "#6B5647", 12, -0.15),
  lit_doitao_brick_courtyard: M("afternoon_amber", "city_roofs", "citadel_wall", "weapon_rack", "leaves", "#7E5B45", "#A07960", 13, 0.3),
  lit_tax_ledger_abacus_room: M("candle_interior", "interior_wall", "library_shelves", "abacus_books", "mist", "#422719", "#613C29", 14, 0.2),
  lit_moonlit_banana_river: M("moonlit_night", "river_estuary", "none", "banana_trees", "fireflies", "#1E2924", "#31423A", 15, 0),
  lit_thino_kitchen_hearth: M("cave_fire", "interior_wall", "thatch_hut", "hearth_pot", "smoke", "#3B281E", "#593E30", 16, -0.2),
  lit_morning_sun_thatch_hut: M("morning_gold", "banana_bank", "thatch_hut", "banana_trees", "birds", "#B99364", "#D9B689", 17, 0.3),
  lit_market_gossip_baskets: M("noon_warm", "city_roofs", "market_stalls", "baskets_gossip", "birds", "#B89B74", "#D4BB96", 18, -0.2),
  lit_aunt_betel_doorway: M("dusk_indigo", "flat_courtyard", "village_gate", "clay_jars", "leaves", "#574337", "#785D4D", 19, 0.25),
  lit_empty_dusk_ferry: M("sunset_crimson", "river_estuary", "none", "dock_posts", "ripples", "#4A2C22", "#6E4334", 20, 0),
  lit_midnight_alley_lantern: M("lantern_night", "city_roofs", "village_gate", "torches", "lanterns", "#1F1410", "#38241C", 21, -0.3),
  lit_bakien_spilled_tea_climax: M("sunset_crimson", "interior_wall", "wood_hall", "brazier_smoke", "embers", "#2B140E", "#4A241A", 22, 0),
  lit_foggy_empty_kiln_epilogue: M("dawn_mist", "marsh_reeds", "kiln_empty", "bamboo_grove", "mist", "#2D2926", "#4A4440", 23, 0.15),
  lit_namcao_writer_desk_1941: M("study_parchment", "interior_wall", "printing_desk", "abacus_books", "mist", "#C4B18D", "#DCCBAC", 24, 0),
  lit_woodblock_print_table: M("candle_interior", "interior_wall", "printing_desk", "hanging_scrolls", "embers", "#4D3524", "#6B4C35", 25, -0.2),
  lit_1941_newspaper_press: M("study_parchment", "interior_wall", "library_shelves", "wooden_desk", "leaves", "#B8A582", "#D6C4A1", 26, 0.25),
  lit_school_blackboard_1940: M("study_parchment", "interior_wall", "scholar_pavilion", "wooden_desk", "mist", "#C8B89A", "#E0D2B8", 27, -0.15),
  lit_bamboo_scroll_study: M("morning_gold", "pine_ridge", "scholar_pavilion", "bamboo_grove", "petals", "#9E8460", "#BFA37E", 28, 0.2),
  lit_candle_library_night: M("moonlit_night", "interior_wall", "library_shelves", "abacus_books", "lanterns", "#1F1918", "#382E2C", 29, -0.25),
  lit_village_well_banyan: M("noon_warm", "paddy_fields", "none", "well_stone", "ripples", "#A68A64", "#C7AC86", 30, 0),
  lit_lotus_pond_pavilion: M("spring_blossom", "river_estuary", "pagoda_pavilion", "lotus_pads", "petals", "#5B7859", "#7C9C79", 31, 0.2),
  lit_rainy_veranda_eaves: M("storm_rain", "banana_bank", "thatch_hut", "clay_jars", "rain", "#3B3732", "#59534C", 32, -0.2),
  lit_rice_field_dike_sunset: M("sunset_crimson", "paddy_fields", "none", "bamboo_grove", "birds", "#59412D", "#7A5B40", 33, 0),
  lit_bamboo_bridge_creek: M("afternoon_amber", "river_estuary", "bridge_arch", "banana_trees", "ripples", "#6E5538", "#8F704C", 34, 0.1),
  lit_old_banyan_shrine: M("dusk_indigo", "flat_courtyard", "altar_terrace", "banyan_tree", "fireflies", "#4A3C32", "#695648", 35, -0.1),
  lit_colonial_courthouse: M("storm_rain", "city_roofs", "throne_pillars", "wooden_desk", "rain", "#3D3935", "#57524D", 36, 0),
  lit_peasant_debt_hut: M("cave_fire", "interior_wall", "thatch_hut", "baskets_gossip", "smoke", "#3D2B1F", "#59402F", 37, 0.25),
  lit_moonlit_well_courtyard: M("moonlit_night", "flat_courtyard", "village_gate", "well_stone", "stars", "#1E222B", "#323847", 38, -0.15),
  lit_autumn_bamboo_alley: M("afternoon_amber", "pine_ridge", "none", "bamboo_grove", "leaves", "#8C6F4C", "#AD8C65", 39, 0),
  lit_dusty_district_road: M("noon_scorching", "paddy_fields", "watchtower", "wooden_banners", "mist", "#C4A172", "#DEC096", 40, 0.35),
  lit_temple_bell_dusk: M("sunset_crimson", "karst", "pagoda_pavilion", "brazier_smoke", "lanterns", "#4A2E20", "#6B4430", 41, -0.2),
  lit_red_seal_archive_room: M("candle_interior", "interior_wall", "stele_courtyard", "hanging_scrolls", "embers", "#382118", "#543427", 42, 0),
  lit_quiet_tea_veranda: M("morning_gold", "river_estuary", "scholar_pavilion", "lotus_pads", "mist", "#8A7355", "#AA9170", 43, -0.3),
  lit_night_watch_drum: M("lantern_night", "flat_courtyard", "communal_dinh", "torches", "embers", "#241812", "#3D2A20", 44, 0.2),
  lit_rain_soaked_rice_barn: M("storm_rain", "paddy_fields", "granary", "baskets_gossip", "rain", "#3D332B", "#594B40", 45, -0.2),
  lit_crimson_horizon_walk: M("sunset_crimson", "marsh_reeds", "none", "pine_trees", "birds", "#3B2219", "#5C3729", 46, 0),
  lit_indigo_starfield_contemplation: M("moonlit_night", "karst", "none", "bamboo_grove", "stars", "#141A29", "#252F47", 47, 0),
  lit_paper_notebook_desk: M("study_parchment", "interior_wall", "printing_desk", "abacus_books", "petals", "#D6C5A3", "#E8DAC0", 48, 0.15),
  lit_golden_harvest_edge: M("morning_gold", "paddy_fields", "granary", "clay_jars", "leaves", "#B08D4F", "#CCA766", 49, -0.25),
  lit_courtyard_shadow_wall: M("dusk_indigo", "city_roofs", "citadel_wall", "brazier_smoke", "mist", "#3D3338", "#574950", 50, 0.2),
  lit_riverbank_reed_dawn: M("dawn_mist", "marsh_reeds", "none", "dock_posts", "ripples", "#323D3E", "#4B5B5C", 51, 0),
  lit_warm_congee_dawn: M("morning_gold", "interior_wall", "thatch_hut", "hearth_pot", "smoke", "#6E5238", "#8F6D4D", 52, 0.1),
  lit_faded_ink_library: M("study_parchment", "interior_wall", "library_shelves", "hanging_scrolls", "leaves", "#C2AE88", "#DBC8A5", 53, -0.2),
  lit_quiet_village_crossroad: M("afternoon_amber", "paddy_fields", "village_gate", "well_stone", "birds", "#A88860", "#C4A47A", 54, 0),
  lit_golden_memorial_sunset: M("sunset_crimson", "river_estuary", "pagoda_pavilion", "lotus_pads", "lanterns", "#45281C", "#663D2B", 55, 0),

  // === HISTORY (Bò Học Lịch Sử — 938, 1258–1288, 1418–1428, 1789) ===
  hist_bach_dang_low_tide_stakes: M("sunset_crimson", "river_estuary", "none", "stakes_low", "ripples", "#3B2820", "#593E32", 101, 0),
  hist_bach_dang_high_tide_mist: M("dawn_mist", "river_estuary", "none", "stakes_submerged", "mist", "#2D3B3F", "#465B61", 102, 0),
  hist_nam_han_warship_deck: M("storm_rain", "ocean_waves", "none", "war_junk", "waves", "#3E2A1E", "#5C402F", 103, -0.2),
  hist_ai_chau_training_camp: M("morning_gold", "mountain_gorge", "bamboo_camp", "weapon_rack", "smoke", "#8F6B46", "#AD845A", 104, 0.25),
  hist_co_loa_coronation_altar: M("spring_blossom", "city_roofs", "altar_terrace", "bronze_drum", "petals", "#7D5942", "#9C7156", 105, 0),
  hist_dai_la_citadel_gate: M("afternoon_amber", "city_roofs", "citadel_wall", "wooden_banners", "birds", "#785D4A", "#96765F", 106, -0.15),
  hist_thang_long_throne_hall: M("candle_interior", "interior_wall", "throne_pillars", "bronze_drum", "embers", "#4D2214", "#703420", 107, 0, "#F59E0B"),
  hist_dien_hong_elder_hall: M("afternoon_amber", "interior_wall", "communal_dinh", "brazier_smoke", "smoke", "#5C3824", "#7D4E34", 108, 0.1),
  hist_binh_than_royal_junk: M("morning_gold", "karst", "pagoda_pavilion", "dragon_boats", "ripples", "#6E4A30", "#8F6342", 109, -0.25),
  hist_dong_bo_dau_night_wharf: M("lantern_night", "river_estuary", "none", "dock_posts", "lanterns", "#241914", "#3B2A22", 110, 0),
  hist_thang_long_empty_streets: M("dawn_mist", "city_roofs", "village_gate", "brazier_smoke", "mist", "#4A433D", "#696058", 111, 0.2),
  hist_van_don_sea_ambush: M("storm_rain", "ocean_waves", "none", "war_junk", "rain", "#1F2E36", "#314854", 112, 0.25),
  hist_tay_ket_river_camp: M("dusk_indigo", "river_estuary", "bamboo_camp", "camp_tents", "fireflies", "#38322E", "#524943", 113, -0.2),
  hist_ham_tu_chuong_duong_fire: M("sunset_crimson", "river_estuary", "watchtower", "torches", "embers", "#381B12", "#592B1D", 114, 0.15),
  hist_truc_lam_yen_tu_pagoda: M("dawn_mist", "pine_ridge", "pagoda_pavilion", "pine_trees", "mist", "#4D524A", "#6B7367", 115, 0.2),
  hist_lam_son_winter_cave: M("cave_fire", "mountain_gorge", "cave_mouth", "brazier_smoke", "embers", "#2B221D", "#453730", 116, -0.2),
  hist_chi_linh_mountain_siege: M("storm_rain", "karst", "bamboo_camp", "torches", "rain", "#332E29", "#4D463F", 117, 0.1),
  hist_nghe_an_citadel_march: M("morning_gold", "mountain_gorge", "citadel_wall", "wooden_banners", "birds", "#8A6D4D", "#AA8863", 118, -0.25),
  hist_tot_dong_rain_mud_trap: M("storm_rain", "marsh_reeds", "palisade" as ArchKind, "weapon_rack", "rain", "#2F2B23", "#474136", 119, 0.15),
  hist_chi_lang_limestone_gorge: M("dusk_indigo", "karst", "none", "pine_trees", "mist", "#4A3F32", "#695A48", 120, 0),
  hist_ma_yen_marsh_ambush: M("sunset_crimson", "marsh_reeds", "none", "torches", "embers", "#382820", "#543D31", 121, 0),
  hist_xuong_giang_fortress_wall: M("afternoon_amber", "paddy_fields", "fortress_tower", "wooden_banners", "smoke", "#6E523F", "#8F6C54", 122, 0.25),
  hist_dong_quan_oath_pavilion: M("morning_gold", "river_estuary", "altar_terrace", "brazier_smoke", "petals", "#7D6248", "#9E7D5D", 123, 0),
  hist_binh_ngo_proclamation_platform: M("spring_blossom", "city_roofs", "altar_terrace", "hanging_scrolls", "petals", "#8A5E3E", "#AD7851", 124, -0.15),
  hist_nui_ban_stone_altar_hue: M("sunset_crimson", "pine_ridge", "altar_terrace", "wooden_banners", "embers", "#543326", "#754837", 125, 0),
  hist_tam_diep_mountain_pass: M("dusk_indigo", "mountain_gorge", "watchtower", "camp_tents", "mist", "#3D3835", "#59524E", 126, 0.25),
  hist_night_torch_hammock_march: M("lantern_night", "pine_ridge", "none", "torches", "embers", "#241914", "#3B2921", 127, 0),
  hist_gianh_river_crossing: M("moonlit_night", "river_estuary", "bridge_arch", "dragon_boats", "ripples", "#1F2933", "#324152", 128, -0.1),
  hist_ha_hoi_midnight_palisade: M("moonlit_night", "paddy_fields", "fortress_tower", "torches", "stars", "#242220", "#3B3835", 129, 0.2),
  hist_ngoc_hoi_wet_straw_shields: M("sunset_crimson", "paddy_fields", "fortress_tower", "rice_straw_shields", "smoke", "#4A2E22", "#6B4433", 130, -0.2),
  hist_ngoc_hoi_fire_elephants: M("sunset_crimson", "mountain_gorge", "citadel_wall", "torches", "embers", "#381B12", "#5C2C1E", 131, 0.15),
  hist_dong_da_banyan_mound: M("dawn_mist", "karst", "altar_terrace", "banyan_tree", "smoke", "#4A3A2E", "#695343", 132, 0.1),
  hist_thang_long_spring_peach_blossom: M("spring_blossom", "city_roofs", "village_gate", "peach_trees", "petals", "#9E7A64", "#BF977F", 133, 0),
  hist_imperial_archive_pavilion: M("study_parchment", "interior_wall", "library_shelves", "hanging_scrolls", "mist", "#C4B18E", "#DECCAA", 134, -0.2),
  hist_stone_stele_turtle_courtyard: M("morning_gold", "pine_ridge", "stele_courtyard", "stone_turtle", "leaves", "#8F806A", "#AFA088", 135, 0.15),
  hist_bronze_drum_sacred_chamber: M("candle_interior", "interior_wall", "throne_pillars", "bronze_drum", "embers", "#3D2419", "#5C3727", 136, 0),
  hist_war_council_sand_table: M("candle_interior", "interior_wall", "wood_hall", "sand_table", "smoke", "#4A3121", "#6B4832", 137, 0),
  hist_watchtower_beacon_fire: M("dusk_indigo", "mountain_gorge", "watchtower", "torches", "embers", "#332924", "#4D3E37", 138, -0.3),
  hist_bamboo_village_palisade: M("afternoon_amber", "paddy_fields", "bamboo_camp", "bamboo_grove", "birds", "#8C6F4D", "#AD8C64", 139, 0.2),
  hist_river_pontoon_bridge: M("noon_warm", "river_estuary", "bridge_arch", "dock_posts", "ripples", "#6E5A42", "#8F775A", 140, 0),
  hist_royal_edict_courtyard: M("morning_gold", "city_roofs", "communal_dinh", "wooden_banners", "petals", "#9E7E58", "#BF9D73", 141, 0),
  hist_ancestral_temple_incense: M("candle_interior", "interior_wall", "pagoda_pavilion", "brazier_smoke", "smoke", "#42271B", "#613B2A", 142, 0),
  hist_mountain_waterfall_hermitage: M("dawn_mist", "karst", "scholar_pavilion", "pine_trees", "mist", "#4D5752", "#6A7871", 143, -0.25),
  hist_coastal_estuary_watch: M("noon_warm", "ocean_waves", "watchtower", "war_junk", "waves", "#8A7658", "#AB9472", 144, 0.3),
  hist_granary_supply_depot: M("afternoon_amber", "paddy_fields", "granary", "clay_jars", "leaves", "#8C6E48", "#AD8B5E", 145, -0.2),
  hist_armory_forge_sparks: M("cave_fire", "interior_wall", "forge_shed", "weapon_rack", "embers", "#2B1E19", "#453129", 146, 0.2),
  hist_moonlit_camp_tents: M("moonlit_night", "karst", "bamboo_camp", "camp_tents", "stars", "#1E222A", "#333947", 147, -0.15),
  hist_dawn_victory_banner_ridge: M("morning_gold", "mountain_gorge", "none", "wooden_banners", "birds", "#6E5438", "#91704C", 148, 0),
  hist_scholar_bamboo_pavilion: M("study_parchment", "pine_ridge", "scholar_pavilion", "bamboo_grove", "leaves", "#B09D7C", "#CCBA9A", 149, 0.15),
  hist_ancient_map_cartography_desk: M("study_parchment", "interior_wall", "printing_desk", "sand_table", "mist", "#B8A582", "#D6C4A1", 150, -0.1),
  hist_lacquer_chronicle_gallery: M("candle_interior", "interior_wall", "stele_courtyard", "hanging_scrolls", "lanterns", "#3B1E15", "#5C3123", 151, 0),
  hist_village_communal_courtyard: M("noon_warm", "flat_courtyard", "communal_dinh", "well_stone", "birds", "#A88B63", "#C7A87D", 152, -0.2),
  hist_border_mountain_gate: M("dusk_indigo", "mountain_gorge", "citadel_wall", "torches", "mist", "#423730", "#615147", 153, 0.1),
  hist_sunset_memorial_altar: M("sunset_crimson", "river_estuary", "altar_terrace", "brazier_smoke", "lanterns", "#4A2E22", "#6B4333", 154, 0),
  hist_candlelit_scroll_table: M("lantern_night", "interior_wall", "library_shelves", "abacus_books", "lanterns", "#261A13", "#402D22", 155, 0.2),
  hist_imperial_canal_bridge: M("afternoon_amber", "city_roofs", "bridge_arch", "lotus_pads", "ripples", "#6E5A44", "#8F765B", 156, -0.15),
  hist_river_torch_armada: M("lantern_night", "river_estuary", "none", "dragon_boats", "embers", "#1F1714", "#382923", 157, 0),
  hist_morning_mist_pine_valley: M("dawn_mist", "pine_ridge", "none", "pine_trees", "mist", "#3A423A", "#566156", 158, 0),
  hist_royal_treasury_vault: M("candle_interior", "interior_wall", "throne_pillars", "clay_jars", "lanterns", "#382519", "#543827", 159, -0.2),
  hist_high_sea_storm_front: M("storm_rain", "ocean_waves", "none", "stakes_submerged", "waves", "#1C2930", "#2E424D", 160, 0),
  hist_harvest_victory_feast: M("morning_gold", "flat_courtyard", "communal_dinh", "peach_trees", "petals", "#9E7D54", "#BF996B", 161, 0.15),
  hist_deep_jungle_ambush: M("dusk_indigo", "mountain_gorge", "none", "bamboo_grove", "fireflies", "#263324", "#3A4D37", 162, 0),
  hist_city_siege_ram_gate: M("sunset_crimson", "city_roofs", "fortress_tower", "rice_straw_shields", "smoke", "#3D261D", "#5C3A2D", 163, -0.15),
  hist_monsoon_crossing_ford: M("storm_rain", "marsh_reeds", "bridge_arch", "wooden_banners", "rain", "#2E302B", "#474A43", 164, 0),
  hist_golden_palace_courtyard: M("noon_warm", "city_roofs", "throne_pillars", "stone_turtle", "birds", "#A8885E", "#C7A579", 165, 0),

  // === GEOGRAPHY (Bò Học Địa Lý — 5 Chokepoints & Maritime Vietnam) ===
  geo_suez_hook_radar_room: M("dusk_indigo", "ocean_waves", "watchtower", "sand_table", "stars", "#1E293B", "#334155", 301, 0, "#0EA5E9"),
  geo_atlas_studio_intro_desk: M("study_parchment", "interior_wall", "printing_desk", "abacus_books", "mist", "#C4B18D", "#DECCAA", 302, -0.15, "#0EA5E9"),
  geo_ch1_global_ocean_dusk: M("dusk_indigo", "ocean_waves", "none", "war_junk", "waves", "#162436", "#233954", 303, 0, "#38BDF8"),
  geo_world_shipping_lane_sun: M("morning_gold", "ocean_waves", "none", "dock_posts", "ripples", "#4A6E82", "#6A94AB", 304, 0.2, "#0EA5E9"),
  geo_unctad_port_command: M("candle_interior", "interior_wall", "library_shelves", "abacus_books", "lanterns", "#283340", "#3C4C5E", 305, -0.2, "#38BDF8"),
  geo_chokepoint_definition_hall: M("study_parchment", "interior_wall", "scholar_pavilion", "hanging_scrolls", "leaves", "#B8A582", "#D4C29E", 306, 0.15, "#F59E0B"),
  geo_five_straits_dashboard: M("noon_warm", "river_estuary", "bridge_arch", "dock_posts", "birds", "#5B7888", "#7B9BAC", 307, 0, "#0EA5E9"),
  geo_detour_cape_storm_split: M("storm_rain", "ocean_waves", "none", "dock_posts", "rain", "#1E2B33", "#2E424D", 308, -0.25, "#F59E0B"),
  geo_vietnam_morning_cafe_window: M("morning_gold", "city_roofs", "thatch_hut", "clay_jars", "birds", "#8C7052", "#AD8D6A", 309, 0.25, "#0EA5E9"),
  geo_silk_road_to_mega_container: M("afternoon_amber", "river_estuary", "citadel_wall", "war_junk", "ripples", "#6E5842", "#8F7356", 310, -0.1, "#F59E0B"),
  geo_voyage_harbor_embark: M("noon_warm", "river_estuary", "watchtower", "dock_posts", "waves", "#4D6978", "#6B8B9C", 311, 0, "#0EA5E9"),
  geo_ch2_hormuz_crimson_gate: M("sunset_crimson", "mountain_gorge", "none", "war_junk", "embers", "#38231B", "#59382B", 312, 0.1, "#F59E0B"),
  geo_hormuz_satellite_curve: M("dusk_indigo", "ocean_waves", "none", "stakes_submerged", "stars", "#132230", "#1F374D", 313, 0, "#0EA5E9"),
  geo_hormuz_3km_shipping_channel: M("noon_scorching", "mountain_gorge", "watchtower", "dock_posts", "mist", "#9E7E54", "#C29C6A", 314, -0.2, "#F59E0B"),
  geo_persian_gulf_supertanker: M("afternoon_amber", "ocean_waves", "none", "war_junk", "waves", "#4A5A63", "#6B808C", 315, 0.25, "#0EA5E9"),
  geo_hormuz_oil_shock_night: M("lantern_night", "mountain_gorge", "fortress_tower", "torches", "embers", "#2B1912", "#472B1F", 316, 0, "#EF4444"),
  geo_hormuz_narrow_scale_yard: M("morning_gold", "mountain_gorge", "none", "sand_table", "leaves", "#A68456", "#C7A16C", 317, -0.15, "#F59E0B"),
  geo_hormuz_chain_reaction_strip: M("candle_interior", "interior_wall", "printing_desk", "brazier_smoke", "smoke", "#38251C", "#54382A", 318, 0.2, "#F59E0B"),
  geo_desert_oil_pipeline_camp: M("noon_scorching", "karst", "granary", "camp_tents", "mist", "#B08A54", "#D1A669", 319, 0.3, "#F59E0B"),
  geo_ch3_suez_midnight_dike: M("moonlit_night", "river_estuary", "bridge_arch", "dock_posts", "lanterns", "#1B232B", "#2D3B47", 320, 0, "#38BDF8"),
  geo_suez_1869_aerial_canal: M("morning_gold", "paddy_fields", "none", "dock_posts", "birds", "#A68E64", "#C7AC7B", 321, -0.2, "#0EA5E9"),
  geo_suez_vs_cape_good_hope: M("afternoon_amber", "ocean_waves", "fortress_tower", "wooden_banners", "waves", "#54636E", "#758996", 322, 0.15, "#F59E0B"),
  geo_ever_given_sandbank_trap: M("noon_scorching", "river_estuary", "none", "sand_table", "smoke", "#B59360", "#D4AE74", 323, 0, "#EF4444"),
  geo_suez_9_6_billion_freeze: M("sunset_crimson", "interior_wall", "wood_hall", "abacus_books", "embers", "#2E1C14", "#4A2E21", 324, -0.1, "#EF4444"),
  geo_tugboat_dredger_race_tide: M("dusk_indigo", "river_estuary", "none", "dragon_boats", "ripples", "#283945", "#3C5566", 325, 0.2, "#0EA5E9"),
  geo_400_anchored_vessels_queue: M("dawn_mist", "ocean_waves", "watchtower", "war_junk", "mist", "#32414D", "#4A6070", 326, -0.25, "#38BDF8"),
  geo_supply_chain_domino_hall: M("study_parchment", "interior_wall", "library_shelves", "hanging_scrolls", "mist", "#BFA986", "#DBC59E", 327, 0.1, "#0EA5E9"),
  geo_system_fragility_lesson: M("candle_interior", "interior_wall", "scholar_pavilion", "abacus_books", "lanterns", "#362519", "#523927", 328, 0, "#F59E0B"),
  geo_ch4_bab_el_mandeb_tears: M("storm_rain", "karst", "watchtower", "torches", "rain", "#1E262E", "#2F3C47", 329, 0, "#38BDF8"),
  geo_red_sea_southern_gate: M("sunset_crimson", "ocean_waves", "none", "war_junk", "waves", "#38211B", "#59352B", 330, -0.2, "#F59E0B"),
  geo_twin_locks_corridor_dock: M("afternoon_amber", "river_estuary", "bridge_arch", "wooden_banners", "ripples", "#596873", "#788C99", 331, 0.25, "#0EA5E9"),
  geo_captain_spyglass_red_sea: M("dusk_indigo", "ocean_waves", "fortress_tower", "dock_posts", "stars", "#1E2E3B", "#314A5E", 332, -0.15, "#38BDF8"),
  geo_cape_reroute_cost_chart: M("study_parchment", "interior_wall", "printing_desk", "wooden_desk", "leaves", "#C2AE8A", "#DECA9F", 333, 0.2, "#EF4444"),
  geo_geo_tribunal_red_sea_court: M("candle_interior", "interior_wall", "throne_pillars", "brazier_smoke", "smoke", "#382319", "#543527", 334, 0, "#F59E0B"),
  geo_gate_of_tears_monsoon_past: M("dawn_mist", "karst", "none", "dragon_boats", "mist", "#2E3A42", "#475966", 335, -0.1, "#94A3B8"),
  geo_twin_chokepoint_map_wall: M("morning_gold", "interior_wall", "stele_courtyard", "hanging_scrolls", "birds", "#8A765C", "#AB9373", 336, 0.15, "#0EA5E9"),
  geo_ch5_bosphorus_black_sea_gate: M("dusk_indigo", "city_roofs", "bridge_arch", "brazier_smoke", "lanterns", "#1F2633", "#333E52", 337, 0, "#38BDF8"),
  geo_istanbul_two_continents: M("morning_gold", "city_roofs", "pagoda_pavilion", "dock_posts", "birds", "#786958", "#998670", 338, 0.2, "#F59E0B"),
  geo_bosphorus_700m_winding_bend: M("noon_warm", "river_estuary", "bridge_arch", "war_junk", "ripples", "#4D697A", "#6D8DA1", 339, -0.25, "#0EA5E9"),
  geo_black_sea_wheat_granary: M("afternoon_amber", "paddy_fields", "granary", "clay_jars", "leaves", "#9E8248", "#BF9E5A", 340, 0.15, "#F59E0B"),
  geo_bosphorus_vessel_convoy: M("storm_rain", "river_estuary", "citadel_wall", "dragon_boats", "rain", "#26333D", "#3A4E5E", 341, 0, "#0EA5E9"),
  geo_constantinople_key_empires: M("sunset_crimson", "city_roofs", "citadel_wall", "wooden_banners", "embers", "#3B241A", "#5C392A", 342, -0.2, "#F59E0B"),
  geo_bread_price_night_reflection: M("moonlit_night", "paddy_fields", "thatch_hut", "hearth_pot", "fireflies", "#1F2129", "#323542", 343, 0.1, "#F59E0B"),
  geo_four_chokepoints_recap_deck: M("study_parchment", "interior_wall", "wood_hall", "sand_table", "mist", "#B09D7C", "#CEB996", 344, 0, "#0EA5E9"),
  geo_ch6_malacca_vietnam_dawn: M("dawn_mist", "ocean_waves", "none", "wooden_banners", "mist", "#243542", "#385266", 345, 0, "#0EA5E9"),
  geo_malacca_sumatra_corridor: M("morning_gold", "ocean_waves", "watchtower", "war_junk", "ripples", "#3E5E6E", "#5C8396", 346, -0.15, "#38BDF8"),
  geo_malacca_90000_ships_lane: M("noon_warm", "river_estuary", "watchtower", "dock_posts", "waves", "#466878", "#648B9E", 347, 0.25, "#0EA5E9"),
  geo_singapore_vs_phu_quoc_hub: M("afternoon_amber", "city_roofs", "fortress_tower", "dock_posts", "birds", "#4D5F6E", "#6C8294", 348, -0.2, "#38BDF8"),
  geo_singapore_container_transship: M("lantern_night", "city_roofs", "none", "dock_posts", "lanterns", "#1A2530", "#2C3E50", 349, 0.1, "#0EA5E9"),
  geo_vietnam_s_coastline_3260km: M("spring_blossom", "karst", "none", "peach_trees", "petals", "#547A78", "#759E9B", 350, 0, "#0EA5E9"),
  geo_east_sea_truong_sa_horizon: M("noon_warm", "ocean_waves", "none", "wooden_banners", "waves", "#2B5B73", "#3E7B99", 351, -0.1, "#38BDF8"),
  geo_cai_mep_deepwater_bay: M("morning_gold", "river_estuary", "watchtower", "war_junk", "ripples", "#4A6670", "#698B96", 352, 0.2, "#0EA5E9"),
  geo_cai_mep_direct_ocean_cranes: M("afternoon_amber", "ocean_waves", "fortress_tower", "dock_posts", "birds", "#5C6870", "#7D8C96", 353, -0.2, "#F59E0B"),
  geo_hai_phong_lach_huyen_gulf: M("dawn_mist", "karst", "bridge_arch", "dock_posts", "mist", "#324954", "#4A6878", 354, 0.15, "#38BDF8"),
  geo_hai_phong_japan_korea_route: M("dusk_indigo", "ocean_waves", "citadel_wall", "war_junk", "stars", "#1E2D3D", "#2E465E", 355, 0, "#0EA5E9"),
  geo_global_web_five_nodes_night: M("moonlit_night", "ocean_waves", "none", "sand_table", "stars", "#141D2E", "#22314A", 356, 0, "#38BDF8"),
  geo_outro_vietnam_horizon_gold: M("sunset_crimson", "karst", "altar_terrace", "wooden_banners", "lanterns", "#4A3124", "#6E4A36", 357, 0, "#F59E0B"),

  // === SPORTS: Ronaldo Biography (VS-L02 — 26 distinct stages) ===
  sport_madeira_hill_alley: M("afternoon_amber", "city_roofs", "thatch_hut", "football_pitch_lines", "birds", "#9C7A58", "#BE9972", 401, -0.25, "#DC2626"),
  sport_madeira_street_pitch: M("noon_warm", "city_roofs", "goalpost_net", "football_pitch_lines", "leaves", "#7B7F85", "#9CA3AF", 402, 0.2, "#EF4444"),
  sport_funchal_harbor_dawn: M("dawn_mist", "ocean_waves", "none", "dock_posts", "mist", "#364D59", "#4E6E7F", 403, 0, "#F59E0B"),
  sport_lisbon_academy_gate: M("morning_gold", "city_roofs", "village_gate", "wooden_banners", "birds", "#557A46", "#739E61", 404, -0.15, "#16A34A"),
  sport_lisbon_dorm_night: M("moonlit_night", "interior_wall", "library_shelves", "wooden_desk", "stars", "#232A38", "#374259", 405, 0.25, "#16A34A"),
  sport_lisbon_heart_clinic: M("study_parchment", "interior_wall", "locker_room", "abacus_books", "mist", "#DCE6EE", "#EEF4F8", 406, -0.1, "#0284C7"),
  sport_sporting_alvalade_turf: M("stadium_floodlight", "stadium_bowl", "goalpost_net", "football_pitch_lines", "stars", "#1E6B3A", "#288A4C", 407, 0, "#16A34A"),
  sport_old_trafford_tunnel: M("candle_interior", "interior_wall", "stadium_stands", "torches", "embers", "#2B1416", "#7F1D1D", 408, 0, "#DC2626"),
  sport_old_trafford_floodlights: M("stadium_floodlight", "stadium_bowl", "stadium_stands", "floodlights", "rain", "#1B5E2E", "#277D40", 409, -0.2, "#DC2626"),
  sport_carrington_rain_drill: M("storm_rain", "pine_ridge", "goalpost_net", "football_pitch_lines", "rain", "#244F31", "#326E44", 410, 0.3, "#EF4444"),
  sport_moscow_2008_rain_pitch: M("storm_rain", "stadium_bowl", "stadium_stands", "floodlights", "rain", "#16422A", "#1E5C3A", 411, 0, "#F8FAFC"),
  sport_moscow_penalty_spot: M("dusk_indigo", "stadium_bowl", "goalpost_net", "football_pitch_lines", "rain", "#18472D", "#246641", 412, -0.15, "#DC2626"),
  sport_ballon_dor_gala_2008: M("spotlight_gold", "interior_wall", "trophy_podium", "confetti_burst", "embers", "#1C150E", "#3B2B1C", 413, 0, "#FACC15"),
  sport_bernabeu_unveiling_white: M("noon_warm", "stadium_bowl", "stadium_stands", "confetti_burst", "petals", "#2A7D43", "#389E56", 414, 0, "#F8FAFC"),
  sport_el_clasico_night_clash: M("stadium_floodlight", "stadium_bowl", "stadium_stands", "score_board", "stars", "#195930", "#247842", 415, 0.15, "#F59E0B"),
  sport_madrid_midnight_gym: M("moonlit_night", "interior_wall", "locker_room", "gym_weights", "mist", "#1F242D", "#333C4A", 416, -0.2, "#38BDF8"),
  sport_madrid_tactical_board: M("study_parchment", "interior_wall", "locker_room", "sand_table", "leaves", "#D4CFC4", "#E8E3D8", 417, 0.2, "#0F172A"),
  sport_lisbon_decima_2014: M("sunset_crimson", "stadium_bowl", "trophy_podium", "confetti_burst", "embers", "#1E5C33", "#2C7D47", 418, 0, "#FACC15"),
  sport_paris_euro2016_sideline: M("dusk_indigo", "stadium_bowl", "stadium_stands", "wooden_banners", "fireflies", "#1B5230", "#287344", 419, 0.25, "#15803D"),
  sport_cardiff_2017_purple_final: M("dusk_indigo", "stadium_bowl", "goalpost_net", "floodlights", "embers", "#2D1B4E", "#5B21B6", 420, -0.1, "#FDE047"),
  sport_turin_2018_bicycle_stage: M("stadium_floodlight", "stadium_bowl", "goalpost_net", "football_pitch_lines", "stars", "#1B5C35", "#267D49", 421, 0.1, "#FFFFFF"),
  sport_portugal_red_tunnel: M("lantern_night", "interior_wall", "stadium_stands", "torches", "lanterns", "#3D1214", "#991B1B", 422, 0, "#15803D"),
  sport_press_conference_flash: M("spotlight_gold", "interior_wall", "locker_room", "press_backdrop", "stars", "#1A2233", "#2C3A57", 423, 0, "#F59E0B"),
  sport_trophy_museum_gold: M("spotlight_gold", "interior_wall", "trophy_podium", "museum_pedestals", "embers", "#261D12", "#453420", 424, -0.1, "#FACC15"),
  sport_saudi_desert_stadium: M("noon_scorching", "mountain_gorge", "stadium_stands", "floodlights", "mist", "#C99E5C", "#E3BA78", 425, 0.2, "#FACC15"),
  sport_legacy_sunset_pitch: M("sunset_crimson", "stadium_bowl", "goalpost_net", "football_pitch_lines", "birds", "#244F2E", "#357043", 426, 0, "#F59E0B"),

  // === SPORTS: Messi Biography (VS-L03 — 26 distinct stages) ===
  sport_rosario_brick_street: M("afternoon_amber", "city_roofs", "thatch_hut", "football_pitch_lines", "leaves", "#9E6248", "#C27E60", 427, 0.2, "#38BDF8"),
  sport_grandma_courtyard_warm: M("morning_gold", "banana_bank", "thatch_hut", "cafe_table", "birds", "#B08E6B", "#CFAF8C", 428, -0.25, "#7C3AED"),
  sport_newells_dirt_pitch: M("noon_scorching", "flat_courtyard", "goalpost_net", "football_pitch_lines", "mist", "#A87B54", "#C9986E", 429, 0.15, "#DC2626"),
  sport_rosario_hormone_clinic: M("study_parchment", "interior_wall", "locker_room", "wooden_desk", "mist", "#DDE6ED", "#EEF4F7", 430, 0.1, "#0EA5E9"),
  sport_argentina_crisis_dusk: M("dusk_indigo", "city_roofs", "village_gate", "brazier_smoke", "smoke", "#35323B", "#4F4A59", 431, -0.15, "#94A3B8"),
  sport_barcelona_napkin_cafe: M("candle_interior", "interior_wall", "market_stalls", "cafe_table", "lanterns", "#5C3B28", "#80543B", 432, -0.2, "#FDE68A"),
  sport_lamasia_dorm_window: M("moonlit_night", "city_roofs", "scholar_pavilion", "wooden_desk", "stars", "#1E263B", "#303E61", 433, 0.25, "#1D4ED8"),
  sport_camp_nou_golden_turf: M("morning_gold", "stadium_bowl", "stadium_stands", "football_pitch_lines", "birds", "#1F753D", "#2E9953", 434, 0, "#991B1B"),
  sport_camp_nou_corner_flag: M("afternoon_amber", "stadium_bowl", "goalpost_net", "wooden_banners", "leaves", "#237841", "#329E58", 435, -0.3, "#1D4ED8"),
  sport_barca_locker_tactics: M("candle_interior", "interior_wall", "locker_room", "sand_table", "embers", "#1B263B", "#991B1B", 436, 0, "#1D4ED8"),
  sport_pep_chalkboard_room: M("study_parchment", "interior_wall", "printing_desk", "sand_table", "mist", "#C9C3B4", "#E0DBCE", 437, -0.1, "#38BDF8"),
  sport_wembley_2011_night: M("stadium_floodlight", "stadium_bowl", "stadium_stands", "floodlights", "stars", "#185730", "#247844", 438, 0.1, "#1D4ED8"),
  sport_91_goals_scoreboard: M("spotlight_gold", "stadium_bowl", "trophy_podium", "score_board", "embers", "#152238", "#21375C", 439, 0, "#FACC15"),
  sport_berlin_2015_confetti: M("stadium_floodlight", "stadium_bowl", "trophy_podium", "confetti_burst", "petals", "#1C5934", "#297D4A", 440, 0, "#38BDF8"),
  sport_maracana_2014_rain: M("storm_rain", "stadium_bowl", "goalpost_net", "floodlights", "rain", "#143B25", "#1D5234", 441, -0.2, "#94A3B8"),
  sport_metlife_2016_tears: M("moonlit_night", "stadium_bowl", "goalpost_net", "football_pitch_lines", "rain", "#162B30", "#22424A", 442, 0.15, "#38BDF8"),
  sport_argentina_training_dawn: M("dawn_mist", "paddy_fields", "goalpost_net", "football_pitch_lines", "mist", "#2F6341", "#43855A", 443, -0.1, "#38BDF8"),
  sport_maracana_2021_copa: M("lantern_night", "stadium_bowl", "trophy_podium", "confetti_burst", "lanterns", "#1B5932", "#287A47", 444, 0, "#38BDF8"),
  sport_lusail_golden_exterior: M("sunset_crimson", "mountain_gorge", "stadium_stands", "floodlights", "embers", "#5E4627", "#9C7338", 445, 0, "#FACC15"),
  sport_lusail_kickoff_lights: M("stadium_floodlight", "stadium_bowl", "stadium_stands", "score_board", "stars", "#195C31", "#268046", 446, 0.2, "#38BDF8"),
  sport_lusail_penalty_drama: M("dusk_indigo", "stadium_bowl", "goalpost_net", "football_pitch_lines", "embers", "#174D2A", "#246E3E", 447, -0.15, "#FACC15"),
  sport_lusail_gold_confetti: M("spotlight_gold", "stadium_bowl", "trophy_podium", "confetti_burst", "petals", "#1B5430", "#2B7A48", 448, 0, "#FDE047"),
  sport_buenos_aires_parade: M("noon_warm", "city_roofs", "altar_terrace", "confetti_burst", "birds", "#5B87A6", "#7DAEC9", 449, 0.1, "#38BDF8"),
  sport_miami_pink_palms: M("spring_blossom", "ocean_waves", "stadium_stands", "floodlights", "petals", "#2A6E57", "#3D9678", 450, -0.2, "#EC4899"),
  sport_eight_ballons_hall: M("spotlight_gold", "interior_wall", "trophy_podium", "museum_pedestals", "stars", "#1A171C", "#362D3B", 451, 0, "#FDE047"),
  sport_messi_horizon_twilight: M("dusk_indigo", "stadium_bowl", "goalpost_net", "football_pitch_lines", "fireflies", "#1B4A38", "#2B6E54", 452, 0, "#38BDF8"),

  // === SPORTS: Ronaldo Nazário R9 Cinema v3 (VS-L05 — 36 distinct palettes/horizons) ===
  sport_r9_olimpico_dusk_pitch: M("sunset_crimson", "stadium_bowl", "stadium_stands", "football_pitch_lines", "embers", "#234F32", "#35754A", 501, -0.25, "#EF4444"),
  sport_r9_paris_room208_shutter: M("afternoon_amber", "interior_wall", "none", "none", "mist", "#4B3A2E", "#6B5443", 502, 0, "#F59E0B"),
  sport_r9_rio_1980_chalk_street: M("noon_scorching", "city_roofs", "market_stalls", "none", "birds", "#9A8068", "#BCA084", 503, 0.25, "#15803D"),
  sport_r9_bento_kitchen_lamp: M("candle_interior", "interior_wall", "none", "none", "embers", "#4D3222", "#6E4A34", 504, 0, "#FDE68A"),
  sport_r9_boyhood_poster_room: M("study_parchment", "interior_wall", "none", "none", "mist", "#8F7458", "#B39474", 505, -0.1, "#DC2626"),
  sport_r9_90s_mud_battlefield: M("storm_rain", "flat_courtyard", "goalpost_net", "football_pitch_lines", "rain", "#4A3A28", "#6B553D", 506, 0.2, "#92400E"),
  sport_r9_seriea_iron_fortress: M("dawn_mist", "city_roofs", "citadel_wall", "wooden_banners", "mist", "#3D444C", "#59636E", 507, 0, "#94A3B8"),
  sport_r9_valqueire_maple_futsal: M("noon_warm", "interior_wall", "none", "none", "leaves", "#C28E56", "#DDA86E", 508, 0, "#0284C7"),
  sport_r9_rainy_flamengo_busstop: M("storm_rain", "city_roofs", "none", "none", "rain", "#4B5563", "#6B7280", 509, -0.2, "#DC2626"),
  sport_r9_saocristovao_ochre_yard: M("morning_gold", "pine_ridge", "village_gate", "none", "birds", "#B36A3E", "#D48454", 510, 0.3, "#F59E0B"),
  sport_r9_mineirao_sunny_blue: M("noon_warm", "stadium_bowl", "stadium_stands", "score_board", "birds", "#1E8449", "#2ECC71", 511, 0, "#1D4ED8"),
  sport_r9_cruzeiro_goalmouth_sun: M("morning_gold", "stadium_bowl", "goalpost_net", "football_pitch_lines", "petals", "#248C4F", "#34B066", 512, 0.2, "#FACC15"),
  sport_r9_pasadena_1994_gold: M("noon_scorching", "mountain_gorge", "stadium_stands", "wooden_banners", "birds", "#2B7A4B", "#3DA365", 513, -0.15, "#FACC15"),
  sport_r9_atlantic_cabin_clouds: M("dawn_mist", "interior_wall", "none", "none", "mist", "#1E293B", "#334155", 514, 0, "#38BDF8"),
  sport_r9_eindhoven_snow_turf: M("dawn_mist", "pine_ridge", "goalpost_net", "floodlights", "mist", "#D8E4EE", "#F1F5F9", 515, -0.2, "#DC2626"),
  sport_r9_psv_physio_tile_room: M("study_parchment", "interior_wall", "none", "none", "mist", "#C4D6DC", "#E0ECEF", 516, 0.1, "#0284C7"),
  sport_r9_campnou_noon_emerald: M("noon_warm", "stadium_bowl", "stadium_stands", "football_pitch_lines", "birds", "#1B7A3E", "#28A356", 517, 0.15, "#991B1B"),
  sport_r9_compostela_touchline_amber: M("afternoon_amber", "stadium_bowl", "stadium_stands", "football_pitch_lines", "leaves", "#2A6B3E", "#3D8E55", 518, -0.25, "#FACC15"),
  sport_r9_ballondor_1997_velvet: M("spotlight_gold", "interior_wall", "trophy_podium", "confetti_burst", "embers", "#2D1218", "#591E29", 519, 0, "#FACC15"),
  sport_r9_barca_rain_office: M("storm_rain", "interior_wall", "library_shelves", "none", "rain", "#3B2820", "#593E32", 520, 0.2, "#38BDF8"),
  sport_r9_sansiro_red_flares: M("lantern_night", "stadium_bowl", "stadium_stands", "torches", "embers", "#1B4A30", "#2A6E48", 521, 0, "#EF4444"),
  sport_r9_parcdesprinces_twilight: M("dusk_indigo", "stadium_bowl", "goalpost_net", "floodlights", "stars", "#1C5A37", "#2B8050", 522, -0.1, "#38BDF8"),
  sport_r9_hotel_crimson_corridor: M("candle_interior", "interior_wall", "none", "none", "mist", "#591C22", "#7F2931", 523, 0, "#FACC15"),
  sport_r9_paris_neuro_clinic: M("study_parchment", "interior_wall", "none", "none", "mist", "#CFDCE4", "#E6EFF4", 524, -0.15, "#0EA5E9"),
  sport_r9_stadedefrance_blue_locker: M("dusk_indigo", "interior_wall", "locker_room", "none", "mist", "#1B2A4A", "#2C4373", 525, 0, "#FACC15"),
  sport_r9_stadedefrance_cold_pitch: M("moonlit_night", "stadium_bowl", "stadium_stands", "football_pitch_lines", "stars", "#193F30", "#265E48", 526, 0.1, "#3B82F6"),
  sport_r9_lecce_autumn_rain: M("storm_rain", "flat_courtyard", "stadium_stands", "football_pitch_lines", "rain", "#425236", "#5D734C", 527, -0.2, "#F59E0B"),
  sport_r9_paris_xray_cyan_room: M("moonlit_night", "interior_wall", "none", "none", "stars", "#0C2133", "#163B59", 528, 0, "#38BDF8"),
  sport_r9_hospital_rain_window: M("dawn_mist", "interior_wall", "none", "none", "rain", "#475569", "#64748B", 529, 0.15, "#94A3B8"),
  sport_r9_hydropool_turquoise: M("spring_blossom", "interior_wall", "none", "none", "ripples", "#0E7490", "#22D3EE", 530, 0, "#67E8F9"),
  sport_r9_appiano_sunset_empty: M("sunset_crimson", "pine_ridge", "goalpost_net", "football_pitch_lines", "birds", "#3B5E38", "#558250", 531, -0.2, "#FB923C"),
  sport_r9_cbf_press_microphones: M("study_parchment", "interior_wall", "none", "press_backdrop", "mist", "#1F2937", "#374151", 532, 0, "#15803D"),
  sport_r9_barbershop_warm_mirror: M("morning_gold", "interior_wall", "none", "none", "leaves", "#8F5A38", "#B5754C", 533, 0, "#FACC15"),
  sport_r9_saitama_semifinal_dusk: M("afternoon_amber", "stadium_bowl", "goalpost_net", "football_pitch_lines", "embers", "#246B3C", "#359455", 534, 0.2, "#EF4444"),
  sport_r9_yokohama_tunnel_light: M("candle_interior", "interior_wall", "none", "none", "embers", "#1F2937", "#374151", 535, 0, "#FACC15"),
  sport_r9_corinthians_farewell_hall: M("spotlight_gold", "interior_wall", "none", "press_backdrop", "stars", "#18181B", "#27272A", 536, 0, "#F8FAFC"),
};

export function hasWorldStage(stageId?: string): boolean {
  return Boolean(stageId && stageId in WORLD_STAGE_RECIPES);
}

const renderHorizon = (kind: HorizonKind, width: number, floorY: number, isDark: boolean, seed: number) => {
  const far = isDark ? "#1B2230" : "#8F7E6A";
  const mid = isDark ? "#141923" : "#6E6050";
  const shift = ((seed * 47) % 180) - 90;

  if (kind === "interior_wall") {
    return (
      <g>
        <rect x={-300} y={-200} width={width + 600} height={floorY + 200} fill={isDark ? "#24160F" : "#DFD1B5"} />
        {Array.from({ length: 16 }).map((_, i) => (
          <line
            key={i}
            x1={i * (width / 15) + shift * 0.1}
            y1={-100}
            x2={i * (width / 15) + shift * 0.1}
            y2={floorY}
            stroke={isDark ? "#120B07" : "#BFA988"}
            strokeWidth={3}
            opacity={0.48}
          />
        ))}
        <rect x={-300} y={floorY - 88} width={width + 600} height={14} fill={isDark ? "#45281A" : "#A68966"} stroke={INK} strokeWidth={3} />
      </g>
    );
  }
  if (kind === "river_estuary" || kind === "ocean_waves") {
    const waterTop = floorY - (kind === "ocean_waves" ? 190 : 145);
    return (
      <g>
        <path
          d={`M -200 ${waterTop} Q ${width * 0.2 + shift} ${waterTop - 160} ${width * 0.45} ${waterTop - 30} Q ${width * 0.72 - shift} ${waterTop - 190} ${width + 200} ${waterTop - 20} L ${width + 200} ${waterTop + 20} L -200 ${waterTop + 20} Z`}
          fill={far}
          opacity={kind === "ocean_waves" ? 0.35 : 0.62}
        />
        <rect x={-300} y={waterTop} width={width + 600} height={floorY - waterTop + 20} fill={isDark ? "#1F3B45" : "#4E818B"} />
      </g>
    );
  }
  if (kind === "karst" || kind === "mountain_gorge") {
    return (
      <g>
        <path
          d={`M -200 ${floorY} Q ${width * 0.12 + shift} ${floorY - 430} ${width * 0.28} ${floorY - 170} Q ${width * 0.46} ${floorY - 480} ${width * 0.64} ${floorY - 180} Q ${width * 0.84 - shift} ${floorY - 450} ${width + 200} ${floorY - 120} L ${width + 200} ${floorY} Z`}
          fill={far}
          opacity={0.58}
        />
        <path
          d={`M -200 ${floorY} Q ${width * 0.2 - shift * 0.5} ${floorY - 290} ${width * 0.4} ${floorY - 130} Q ${width * 0.7 + shift * 0.5} ${floorY - 310} ${width + 200} ${floorY - 100} L ${width + 200} ${floorY} Z`}
          fill={mid}
          opacity={0.55}
        />
      </g>
    );
  }
  if (kind === "paddy_fields" || kind === "marsh_reeds") {
    return (
      <g>
        <path d={`M -200 ${floorY - 120} Q ${width * 0.3 + shift} ${floorY - 190} ${width * 0.65} ${floorY - 125} T ${width + 200} ${floorY - 140} L ${width + 200} ${floorY} L -200 ${floorY} Z`} fill={isDark ? "#233022" : "#7A9454"} opacity={0.72} />
        <path d={`M -200 ${floorY - 62} Q ${width * 0.25 - shift} ${floorY - 96} ${width * 0.55} ${floorY - 58} T ${width + 200} ${floorY - 72} L ${width + 200} ${floorY} L -200 ${floorY} Z`} fill={isDark ? "#1B261A" : "#5D783B"} opacity={0.82} />
      </g>
    );
  }
  if (kind === "pine_ridge") {
    return (
      <g>
        <path d={`M -200 ${floorY} Q ${width * 0.25 + shift} ${floorY - 320} ${width * 0.55} ${floorY - 190} T ${width + 200} ${floorY - 240} L ${width + 200} ${floorY} Z`} fill={isDark ? "#1C2924" : "#4E6856"} opacity={0.72} />
      </g>
    );
  }
  if (kind === "city_roofs") {
    return (
      <g opacity={0.72}>
        {Array.from({ length: 8 }).map((_, i) => {
          const rx = i * (width / 7) - 60 + ((i * 19 + seed) % 32);
          const rw = 160 + (i % 3) * 42;
          const rh = 90 + (i % 4) * 34;
          return (
            <g key={i} transform={`translate(${rx}, ${floorY - rh})`}>
              <rect x={0} y={24} width={rw} height={rh} fill={isDark ? "#29201B" : "#8F735B"} stroke={INK} strokeWidth={3} />
              <path d={`M -16 28 Q ${rw / 2} -26 ${rw + 16} 28 Z`} fill={isDark ? "#4A1C16" : "#7F1D1D"} stroke={INK} strokeWidth={3.5} />
            </g>
          );
        })}
      </g>
    );
  }
  if (kind === "stadium_bowl") {
    return (
      <g>
        <path
          d={`M -220 ${floorY} L -220 ${floorY - 260} Q ${width * 0.5 + shift * 0.4} ${floorY - 370} ${width + 220} ${floorY - 260} L ${width + 220} ${floorY} Z`}
          fill={isDark ? "#131C2B" : "#475569"}
          stroke={INK}
          strokeWidth={5}
        />
        {[0, 1, 2, 3].map((row) => (
          <path
            key={row}
            d={`M -200 ${floorY - 62 - row * 50} Q ${width * 0.5 + shift * 0.4} ${floorY - 118 - row * 52} ${width + 200} ${floorY - 62 - row * 50}`}
            fill="none"
            stroke={isDark ? "#2A3A54" : "#94A3B8"}
            strokeWidth={6}
            strokeDasharray="16 10"
            opacity={0.78}
          />
        ))}
        {/* Roof rim glow */}
        <path
          d={`M -220 ${floorY - 260} Q ${width * 0.5 + shift * 0.4} ${floorY - 370} ${width + 220} ${floorY - 260}`}
          fill="none"
          stroke={isDark ? "#FEF08A" : "#E2E8F0"}
          strokeWidth={5}
          opacity={0.45}
        />
      </g>
    );
  }
  return (
    <path d={`M -200 ${floorY - 90} Q ${width * 0.5 + shift} ${floorY - 165} ${width + 200} ${floorY - 90} L ${width + 200} ${floorY} L -200 ${floorY} Z`} fill={far} opacity={0.45} />
  );
};

const renderArch = (kind: ArchKind, x: number, floorY: number, accent: string, isDark: boolean) => {
  switch (kind) {
    case "kiln_empty":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <path d="M -210 0 L -190 -90 L -140 -225 L -92 -325 L -40 -312 L 8 -338 L 58 -314 L 106 -324 L 148 -225 L 194 -90 L 210 0 Z" fill="#8C331A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -78 0 L -78 -105 A 78 78 0 0 1 78 -105 L 78 0 Z" fill="#140F0D" stroke="#3B1206" strokeWidth={10} />
          <path d="M -160 -180 Q -120 -205 -88 -175 Q -120 -145 -160 -160 Z" fill="#3F6212" opacity={0.82} />
        </g>
      );
    case "thatch_hut":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-145} y={-130} width={290} height={130} fill={isDark ? "#5C4028" : "#C9A172"} stroke={INK} strokeWidth={5} />
          <rect x={-38} y={-92} width={76} height={92} fill="#2B180E" stroke={INK} strokeWidth={4} />
          <path d="M -185 -120 Q 0 -248 185 -120 Z" fill={isDark ? "#6B4212" : "#A16207"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    case "village_gate":
    case "communal_dinh":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-156} y={-205} width={312} height={205} fill={isDark ? "#612C1E" : "#9A4831"} stroke={INK} strokeWidth={6} />
          <path d="M -68 0 L -68 -116 A 68 68 0 0 1 68 -116 L 68 0 Z" fill="#1E1815" stroke={INK} strokeWidth={5} />
          <path d="M -204 -195 Q 0 -292 204 -195 L 180 -174 L -180 -174 Z" fill="#7F1D1D" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-72} y={-194} width={144} height={30} rx={5} fill="#FEF3C7" stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case "pagoda_pavilion":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-110} y={-96} width={220} height={96} fill="#4A2112" stroke={INK} strokeWidth={5} />
          <rect x={-72} y={-78} width={144} height={60} fill={accent} opacity={0.35} />
          <path d="M -166 -92 Q 0 -176 166 -92 Z" fill="#991B1B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -120 -150 Q 0 -238 120 -150 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={0} y1={-212} x2={0} y2={-262} stroke={accent} strokeWidth={6} />
        </g>
      );
    case "citadel_wall":
    case "fortress_tower":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-260} y={-190} width={520} height={190} fill={isDark ? "#473D38" : "#786A61"} stroke={INK} strokeWidth={6} />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={-246 + i * 64} y={-222} width={38} height={32} fill={isDark ? "#38302C" : "#665951"} stroke={INK} strokeWidth={4} />
          ))}
          <path d="M -58 0 L -58 -108 A 58 58 0 0 1 58 -108 L 58 0 Z" fill="#1C1917" stroke={INK} strokeWidth={5} />
          {kind === "fortress_tower" && (
            <g transform="translate(0, -190)">
              <rect x={-96} y={-110} width={192} height={110} fill="#5C2D12" stroke={INK} strokeWidth={5} />
              <path d="M -134 -105 Q 0 -182 134 -105 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
            </g>
          )}
        </g>
      );
    case "watchtower":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <line x1={-70} y1={0} x2={-48} y2={-280} stroke="#5C3A21" strokeWidth={18} />
          <line x1={70} y1={0} x2={48} y2={-280} stroke="#5C3A21" strokeWidth={18} />
          <rect x={-82} y={-340} width={164} height={72} rx={6} fill="#6B4226" stroke={INK} strokeWidth={5} />
          <path d="M -112 -338 Q 0 -410 112 -338 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
        </g>
      );
    case "prison_bars":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-260} y={-380} width={520} height={380} fill="#18181B" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={-220 + i * 55} y1={-380} x2={-220 + i * 55} y2={0} stroke="#52525B" strokeWidth={14} />
          ))}
          <rect x={-260} y={-210} width={520} height={18} fill="#3F3F46" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "throne_pillars":
    case "wood_hall":
      return (
        <g>
          {[x - 360, x + 360].map((px, i) => (
            <g key={i}>
              <rect x={px - 34} y={0} width={68} height={floorY} fill={kind === "throne_pillars" ? "#7F1D1D" : "#5C2D12"} stroke={INK} strokeWidth={6} />
              <rect x={px - 18} y={140} width={36} height={floorY - 260} fill="none" stroke={accent} strokeWidth={3.5} opacity={0.78} />
            </g>
          ))}
          <rect x={x - 180} y={96} width={360} height={62} rx={8} fill="#1C1917" stroke={accent} strokeWidth={6} />
        </g>
      );
    case "library_shelves":
    case "printing_desk":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-260} y={-360} width={520} height={360} fill={isDark ? "#3B2214" : "#8F653D"} stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((row) => (
            <g key={row}>
              <line x1={-246} y1={-90 - row * 72} x2={246} y2={-90 - row * 72} stroke={INK} strokeWidth={5} />
              {Array.from({ length: 10 }).map((_, ci) => (
                <rect key={ci} x={-236 + ci * 47} y={-146 - row * 72} width={36} height={54} rx={4} fill={ci % 3 === 0 ? "#991B1B" : ci % 2 === 0 ? "#D97706" : "#FEF3C7"} stroke={INK} strokeWidth={2.5} />
              ))}
            </g>
          ))}
        </g>
      );
    case "altar_terrace":
    case "stele_courtyard":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-240} y={-48} width={480} height={48} fill="#78716C" stroke={INK} strokeWidth={5} />
          <rect x={-170} y={-92} width={340} height={44} fill="#A8A29E" stroke={INK} strokeWidth={5} />
          <rect x={-54} y={-290} width={108} height={200} rx={46} fill="#57534E" stroke={INK} strokeWidth={6} />
          <rect x={-32} y={-240} width={64} height={120} fill="#78716C" opacity={0.4} />
        </g>
      );
    case "bridge_arch":
      return (
        <g transform={`translate(${x}, ${floorY - 12})`}>
          <path d="M -320 0 Q 0 -195 320 0 L 270 0 Q 0 -122 -270 0 Z" fill="#78350F" stroke={INK} strokeWidth={6} />
          <path d="M -170 -96 Q 0 -220 170 -96 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
        </g>
      );
    case "cave_mouth":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <path d="M -320 0 L -240 -290 Q 0 -410 240 -290 L 320 0 Z" fill="#292524" stroke={INK} strokeWidth={6} />
          <path d="M -150 0 Q 0 -260 150 0 Z" fill="#0C0A09" />
        </g>
      );
    case "market_stalls":
    case "granary":
    case "forge_shed":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-180} y={-140} width={360} height={140} fill={isDark ? "#4A2E1B" : "#B08050"} stroke={INK} strokeWidth={5} />
          <path d="M -215 -134 L -160 -206 L 160 -206 L 215 -134 Z" fill={kind === "market_stalls" ? "#B91C1C" : "#78350F"} stroke={INK} strokeWidth={6} />
        </g>
      );
    case "bamboo_camp":
    case "scholar_pavilion":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <path d="M -170 0 L -90 -210 L 90 -210 L 170 0 Z" fill={kind === "bamboo_camp" ? "#D6C5A3" : "transparent"} stroke={INK} strokeWidth={kind === "bamboo_camp" ? 5 : 0} />
          <path d="M -195 -195 Q 0 -285 195 -195 Z" fill={kind === "bamboo_camp" ? "#991B1B" : "#155E75"} stroke={INK} strokeWidth={5} />
          <line x1={-120} y1={-195} x2={-120} y2={0} stroke="#5C3A21" strokeWidth={12} />
          <line x1={120} y1={-195} x2={120} y2={0} stroke="#5C3A21" strokeWidth={12} />
        </g>
      );
    case "stadium_stands":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-320} y={-230} width={640} height={230} fill={isDark ? "#1E293B" : "#64748B"} stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((tier) => (
            <g key={tier}>
              <rect x={-306} y={-50 - tier * 46} width={612} height={32} fill={tier % 2 === 0 ? accent : isDark ? "#0F172A" : "#475569"} opacity={tier % 2 === 0 ? 0.55 : 0.85} />
              <line x1={-316} y1={-52 - tier * 46} x2={316} y2={-52 - tier * 46} stroke={INK} strokeWidth={3.5} />
            </g>
          ))}
          <path d="M -360 -226 L 0 -298 L 360 -226 Z" fill={isDark ? "#0F172A" : "#334155"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    case "goalpost_net":
      return (
        <g transform={`translate(${x}, ${floorY - 8})`}>
          {/* Back net mesh */}
          <rect x={-210} y={-190} width={420} height={190} fill="rgba(255,255,255,0.08)" stroke="#E2E8F0" strokeWidth={2.5} />
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={`nv-${i}`} x1={-190 + i * 38} y1={-190} x2={-190 + i * 38} y2={0} stroke="#E2E8F0" strokeWidth={1.6} opacity={0.48} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`nh-${i}`} x1={-210} y1={-160 + i * 32} x2={210} y2={-160 + i * 32} stroke="#E2E8F0" strokeWidth={1.6} opacity={0.48} />
          ))}
          {/* Outer frame posts */}
          <path d="M -220 0 L -220 -202 L 220 -202 L 220 0" fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M -220 0 L -220 -202 L 220 -202 L 220 0" fill="none" stroke="#F8FAFC" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      );
    case "trophy_podium":
      return (
        <g transform={`translate(${x}, ${floorY - 6})`}>
          {/* Stage arch backdrop */}
          <path d="M -220 0 L -220 -220 Q 0 -310 220 -220 L 220 0 Z" fill={isDark ? "#1C1917" : "#334155"} stroke={accent} strokeWidth={6} />
          {/* Three-step podium */}
          <rect x={-190} y={-56} width={116} height={56} fill={isDark ? "#292524" : "#64748B"} stroke={INK} strokeWidth={5} />
          <rect x={-74} y={-96} width={148} height={96} fill={accent} stroke={INK} strokeWidth={5} />
          <rect x={74} y={-44} width={116} height={44} fill={isDark ? "#292524" : "#64748B"} stroke={INK} strokeWidth={5} />
          {/* Trophy silhouette center */}
          <path d="M -24 -96 L -12 -140 L -34 -176 L 34 -176 L 12 -140 L 24 -96 Z" fill="#FACC15" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <circle cx={0} cy={-186} r={14} fill="#FEF08A" stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case "locker_room":
      return (
        <g transform={`translate(${x}, ${floorY})`}>
          <rect x={-280} y={-320} width={560} height={320} fill={isDark ? "#1E293B" : "#CBD5E1"} stroke={INK} strokeWidth={6} />
          {Array.from({ length: 5 }).map((_, i) => (
            <g key={i} transform={`translate(${-250 + i * 104}, -290)`}>
              <rect x={0} y={0} width={88} height={270} rx={6} fill={isDark ? "#0F172A" : "#E2E8F0"} stroke={INK} strokeWidth={4} />
              <rect x={12} y={24} width={64} height={92} rx={4} fill={accent} opacity={0.72} stroke={INK} strokeWidth={3} />
              <line x1={18} y1={142} x2={70} y2={142} stroke={INK} strokeWidth={3} />
              <line x1={18} y1={158} x2={70} y2={158} stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <rect x={-292} y={-52} width={584} height={22} rx={4} fill="#78350F" stroke={INK} strokeWidth={4} />
        </g>
      );
    default:
      return null;
  }
};

const renderProps = (kind: PropCluster, width: number, floorY: number, frame: number, seed: number) => {
  switch (kind) {
    case "stakes_low":
    case "stakes_submerged": {
      const yOff = kind === "stakes_low" ? -125 : -42;
      return (
        <g>
          {Array.from({ length: 11 }).map((_, i) => {
            const sx = 120 + i * ((width - 240) / 10);
            const h = 95 + ((i * 23 + seed) % 45);
            return (
              <g key={i} transform={`translate(${sx}, ${floorY + yOff + (i % 2) * 28})`}>
                <polygon points={`-11,40 -14,${-h + 24} 0,${-h} 14,${-h + 24} 11,40`} fill="#5C3A21" stroke={INK} strokeWidth={4} />
                <polygon points={`-8,${-h + 22} 0,${-h} 8,${-h + 22}`} fill="#94A3B8" stroke={INK} strokeWidth={2.5} />
              </g>
            );
          })}
        </g>
      );
    }
    case "war_junk":
    case "dragon_boats": {
      const bob = Math.sin(frame * 0.08) * 5;
      return (
        <g>
          {[width * 0.25, width * 0.72].map((bx, i) => (
            <g key={i} transform={`translate(${bx + Math.sin(frame * 0.02 + i) * 14}, ${floorY - 96 + bob * (i === 0 ? 1 : -0.8)}) scale(${i === 0 ? 0.92 : -0.78}, 0.85)`}>
              <path d="M -126 -14 L -102 22 L 96 22 L 136 -30 L 122 -36 L 88 2 L -96 2 Z" fill={kind === "dragon_boats" ? "#5C3116" : "#334155"} stroke={INK} strokeWidth={5} />
              <line x1={-10} y1={2} x2={-10} y2={-126} stroke={INK} strokeWidth={6} />
              <path d={`M -6 -116 Q ${58 + Math.sin(frame * 0.1) * 6} -72 -6 -22 Z`} fill={kind === "dragon_boats" ? "#B91C1C" : "#1E293B"} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
      );
    }
    case "bamboo_grove":
    case "banana_trees":
    case "peach_trees":
    case "pine_trees": {
      const leafColor =
        kind === "peach_trees" ? "#F472B6" : kind === "pine_trees" ? "#1E4D3B" : kind === "banana_trees" ? "#4D7C0F" : "#365314";
      return (
        <g>
          {[110, width - 110].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, ${floorY - 6}) rotate(${Math.sin(frame * 0.04 + i) * 1.6})`}>
              <path d={`M 0 0 Q ${i === 0 ? 30 : -30} -210 ${i === 0 ? 52 : -52} -430`} fill="none" stroke={kind === "bamboo_grove" ? "#3F6212" : "#5C3A21"} strokeWidth={kind === "bamboo_grove" ? 13 : 24} strokeLinecap="round" />
              <circle cx={i === 0 ? 48 : -48} cy={-380} r={kind === "peach_trees" ? 86 : 74} fill={leafColor} stroke={INK} strokeWidth={4} opacity={0.88} />
              <circle cx={i === 0 ? -6 : 6} cy={-320} r={58} fill={leafColor} stroke={INK} strokeWidth={3.5} opacity={0.82} />
            </g>
          ))}
        </g>
      );
    }
    case "torches":
    case "brazier_smoke":
      return (
        <g>
          {[width * 0.16, width * 0.84].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, ${floorY - 12})`}>
              <rect x={-16} y={-90} width={32} height={90} fill="#451A03" stroke={INK} strokeWidth={4} />
              <ellipse cx={0} cy={-96} rx={36} ry={14} fill="#57534E" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={-124} r={24 + Math.sin(frame * 0.25 + i) * 4} fill="#F97316" opacity={0.88} />
              <circle cx={0} cy={-118} r={14 + Math.cos(frame * 0.3 + i) * 3} fill="#FEF08A" />
            </g>
          ))}
        </g>
      );
    case "wooden_banners":
      return (
        <g>
          {[width * 0.14, width * 0.86].map((bx, i) => (
            <g key={i} transform={`translate(${bx}, ${floorY})`}>
              <line x1={0} y1={0} x2={0} y2={-340} stroke={INK} strokeWidth={10} />
              <path d={`M 0 -336 Q 60 ${-324 + Math.sin(frame * 0.18 + i) * 8} 118 -310 L 96 -255 L 118 -204 Q 60 -216 0 -210 Z`} fill={i === 0 ? "#B91C1C" : "#D97706"} stroke={INK} strokeWidth={4.5} />
            </g>
          ))}
        </g>
      );
    case "bronze_drum":
      return (
        <g transform={`translate(${width * 0.5}, ${floorY - 14})`}>
          <ellipse cx={0} cy={-78} rx={96} ry={28} fill="#D97706" stroke={INK} strokeWidth={5} />
          <path d="M -96 -78 L -78 0 L 78 0 L 96 -78 Z" fill="#92400E" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-78} r={18} fill="#FEF08A" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "sand_table":
    case "wooden_desk":
      return (
        <g transform={`translate(${width * 0.5}, ${floorY - 12})`}>
          <rect x={-190} y={-88} width={380} height={88} rx={8} fill="#6B4226" stroke={INK} strokeWidth={5} />
          <rect x={-165} y={-76} width={330} height={24} fill={kind === "sand_table" ? "#E7D8B9" : "#F5F5F4"} stroke={INK} strokeWidth={3} />
        </g>
      );
    case "well_stone":
      return (
        <g transform={`translate(${width * 0.24}, ${floorY - 8})`}>
          <rect x={-62} y={-68} width={124} height={68} rx={10} fill="#78716C" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-68} rx={62} ry={16} fill="#38BDF8" stroke={INK} strokeWidth={4} />
        </g>
      );
    case "clay_jars":
    case "wine_stalls":
      return (
        <g>
          {[width * 0.14, width * 0.21, width * 0.82].map((jx, i) => (
            <g key={i} transform={`translate(${jx}, ${floorY - 6})`}>
              <ellipse cx={0} cy={-32} rx={28} ry={34} fill="#7C2D12" stroke={INK} strokeWidth={4.5} />
              <ellipse cx={0} cy={-62} rx={20} ry={7} fill="#9A3412" stroke={INK} strokeWidth={3.5} />
            </g>
          ))}
        </g>
      );
    case "lotus_pads":
      return (
        <g>
          {[0.22, 0.36, 0.64, 0.78].map((p, i) => (
            <g key={i} transform={`translate(${width * p}, ${floorY - 58 + (i % 2) * 22})`}>
              <ellipse cx={0} cy={0} rx={44} ry={14} fill="#15803D" stroke={INK} strokeWidth={3} />
              <circle cx={0} cy={-10} r={12} fill="#F472B6" stroke={INK} strokeWidth={2.5} />
            </g>
          ))}
        </g>
      );
    case "floodlights":
      return (
        <g>
          {[width * 0.12, width * 0.88].map((fx, i) => (
            <g key={i} transform={`translate(${fx}, ${floorY - 8})`}>
              <line x1={0} y1={0} x2={i === 0 ? 18 : -18} y2={-420} stroke={INK} strokeWidth={14} />
              <line x1={0} y1={0} x2={i === 0 ? 18 : -18} y2={-420} stroke="#475569" strokeWidth={8} />
              <rect x={(i === 0 ? 18 : -18) - 42} y={-448} width={84} height={42} rx={6} fill="#1E293B" stroke={INK} strokeWidth={4} />
              {[0, 1, 2].map((b) => (
                <circle key={b} cx={(i === 0 ? 18 : -18) - 24 + b * 24} cy={-427} r={9} fill="#FEF9C3" />
              ))}
              <polygon
                points={`${(i === 0 ? 18 : -18) - 36},-406 ${(i === 0 ? 18 : -18) + 36},-406 ${i === 0 ? 290 : 120},0 ${i === 0 ? -100 : -290},0`}
                fill="#FEF9C3"
                opacity={0.07}
              />
            </g>
          ))}
        </g>
      );
    case "football_pitch_lines":
      return (
        <g opacity={0.85}>
          <line x1={-120} y1={floorY + 18} x2={width + 120} y2={floorY + 18} stroke="#FFFFFF" strokeWidth={5} />
          <ellipse cx={width * 0.5} cy={floorY + 62} rx={170} ry={34} fill="none" stroke="#FFFFFF" strokeWidth={5} />
          <circle cx={width * 0.5} cy={floorY + 62} r={8} fill="#FFFFFF" />
        </g>
      );
    case "confetti_burst":
      return (
        <g>
          {Array.from({ length: 24 }).map((_, i) => {
            const cx = ((i * 83 + seed * 29) % (width - 80)) + 40;
            const cy = ((frame * (2.6 + (i % 3) * 0.8) + i * 71) % (floorY + 60));
            const colors = ["#FACC15", "#FFFFFF", "#38BDF8", "#F97316", "#EC4899"];
            return (
              <rect
                key={i}
                x={cx}
                y={cy}
                width={12}
                height={6}
                rx={1.5}
                fill={colors[i % colors.length]}
                transform={`rotate(${frame * 3 + i * 32} ${cx + 6} ${cy + 3})`}
                opacity={0.88}
              />
            );
          })}
        </g>
      );
    case "score_board":
      return (
        <g transform={`translate(${width * 0.5}, ${floorY - 310})`}>
          <rect x={-165} y={-52} width={330} height={104} rx={12} fill="#0F172A" stroke="#FACC15" strokeWidth={6} />
          <rect x={-145} y={-32} width={290} height={64} rx={6} fill="#1E293B" />
          <line x1={0} y1={-32} x2={0} y2={32} stroke="#FACC15" strokeWidth={3} strokeDasharray="6 6" />
          <circle cx={-72} cy={0} r={18} fill="#38BDF8" opacity={0.4} />
          <circle cx={72} cy={0} r={18} fill="#EF4444" opacity={0.4} />
        </g>
      );
    case "press_backdrop":
      return (
        <g transform={`translate(${width * 0.5}, ${floorY - 12})`}>
          <rect x={-260} y={-250} width={520} height={250} fill="#1E293B" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={-228 + c * 122}
                y={-220 + r * 72}
                width={90}
                height={42}
                rx={6}
                fill={(r + c) % 2 === 0 ? "#F59E0B" : "#38BDF8"}
                opacity={0.28}
              />
            ))
          )}
        </g>
      );
    case "gym_weights":
      return (
        <g>
          {[width * 0.2, width * 0.8].map((gx, i) => (
            <g key={i} transform={`translate(${gx}, ${floorY - 10})`}>
              <line x1={-66} y1={-28} x2={66} y2={-28} stroke="#94A3B8" strokeWidth={8} />
              <circle cx={-56} cy={-28} r={28} fill="#18181B" stroke={INK} strokeWidth={4} />
              <circle cx={56} cy={-28} r={28} fill="#18181B" stroke={INK} strokeWidth={4} />
              <circle cx={-56} cy={-28} r={10} fill="#475569" />
              <circle cx={56} cy={-28} r={10} fill="#475569" />
            </g>
          ))}
        </g>
      );
    case "cafe_table":
      return (
        <g transform={`translate(${width * 0.24}, ${floorY - 6})`}>
          <rect x={-70} y={-78} width={140} height={14} rx={4} fill="#FEF3C7" stroke={INK} strokeWidth={4} />
          <line x1={0} y1={-64} x2={0} y2={0} stroke="#451A03" strokeWidth={12} />
          <ellipse cx={0} cy={0} rx={44} ry={8} fill="#292524" stroke={INK} strokeWidth={3} />
          <rect x={-32} y={-98} width={22} height={20} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "museum_pedestals":
      return (
        <g>
          {[width * 0.19, width * 0.81].map((px, i) => (
            <g key={i} transform={`translate(${px}, ${floorY - 8})`}>
              <rect x={-42} y={-110} width={84} height={110} fill="#292524" stroke="#FACC15" strokeWidth={4} />
              <circle cx={0} cy={-142} r={22} fill="#FACC15" stroke={INK} strokeWidth={4} />
              <rect x={-52} y={-180} width={104} height={70} rx={6} fill="rgba(255,255,255,0.12)" stroke="#E2E8F0" strokeWidth={2.5} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
};

const renderAmbient = (kind: AmbientKind, width: number, height: number, frame: number, seed: number) => {
  if (kind === "rain") {
    return (
      <g opacity={0.45}>
        {Array.from({ length: 28 }).map((_, i) => {
          const rx = ((i * 89 + seed * 17) % width);
          const ry = ((frame * 18 + i * 97) % height);
          return <line key={i} x1={rx} y1={ry} x2={rx - 14} y2={ry + 46} stroke="#E2E8F0" strokeWidth={2.2} strokeLinecap="round" />;
        })}
      </g>
    );
  }
  if (kind === "fireflies" || kind === "embers" || kind === "stars") {
    const col = kind === "embers" ? "#FB923C" : kind === "stars" ? "#FEF9C3" : "#FDE047";
    return (
      <g>
        {Array.from({ length: 18 }).map((_, i) => {
          const x = ((i * 113 + seed * 31) % (width - 80)) + 40 + Math.sin(frame * 0.04 + i) * (kind === "stars" ? 0 : 20);
          const y =
            kind === "stars"
              ? ((i * 67 + seed * 19) % (height * 0.5)) + 30
              : height - ((frame * (1.2 + (i % 3) * 0.5) + i * 110) % (height * 0.85));
          return <circle key={i} cx={x} cy={y} r={kind === "stars" ? 2.6 + (i % 3) : 4.2 + (i % 3)} fill={col} opacity={0.35 + Math.abs(Math.sin(frame * 0.09 + i)) * 0.55} />;
        })}
      </g>
    );
  }
  if (kind === "petals" || kind === "leaves") {
    const col = kind === "petals" ? "#F9A8D4" : "#D97706";
    return (
      <g opacity={0.72}>
        {Array.from({ length: 14 }).map((_, i) => {
          const px = ((i * 141 + frame * 1.6 + seed * 23) % (width + 80)) - 40;
          const py = ((frame * 2.2 + i * 95) % height);
          return <ellipse key={i} cx={px} cy={py} rx={9} ry={5} fill={col} transform={`rotate(${frame * 2 + i * 35} ${px} ${py})`} />;
        })}
      </g>
    );
  }
  if (kind === "lanterns") {
    return (
      <g opacity={0.85}>
        {Array.from({ length: 6 }).map((_, i) => {
          const lx = 160 + i * ((width - 320) / 5) + Math.sin(frame * 0.03 + i) * 16;
          const ly = 160 + ((i * 80 - frame * 0.5 + seed * 11) % 280 + 280) % 280;
          return (
            <g key={i} transform={`translate(${lx}, ${ly})`}>
              <circle cx={0} cy={0} r={22} fill="#F59E0B" opacity={0.22} />
              <rect x={-9} y={-12} width={18} height={22} rx={5} fill="#FEF08A" stroke={INK} strokeWidth={2.5} />
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <g opacity={0.22}>
      <path d={`M -160 ${height * 0.66} Q ${width * 0.25 + Math.sin(frame * 0.03) * 40} ${height * 0.6} ${width * 0.55} ${height * 0.66} T ${width + 160} ${height * 0.64} L ${width + 160} ${height * 0.78} L -160 ${height * 0.78} Z`} fill="#E2E8F0" />
    </g>
  );
};

export const ToonWorldStage: React.FC<{
  stageId: string;
  width: number;
  height: number;
  floorY: number;
  localFrame: number;
  durationFrames: number;
}> = ({ stageId, width, height, floorY, localFrame, durationFrames }) => {
  const recipe = WORLD_STAGE_RECIPES[stageId] || WORLD_STAGE_RECIPES.hist_thang_long_throne_hall;
  const [sky0, sky1, sky2] = SKY_GRADIENTS[recipe.mood];
  const isDark =
    recipe.mood === "moonlit_night" ||
    recipe.mood === "lantern_night" ||
    recipe.mood === "storm_rain" ||
    recipe.mood === "candle_interior" ||
    recipe.mood === "cave_fire" ||
    recipe.mood === "dusk_indigo" ||
    recipe.mood === "sunset_crimson" ||
    recipe.mood === "dawn_mist" ||
    recipe.mood === "stadium_floodlight" ||
    recipe.mood === "spotlight_gold";
  const accent = recipe.accentHex || "#F59E0B";
  const gradId = `tws-${recipe.seed}`;
  const prog = Math.min(1, localFrame / Math.max(1, durationFrames));
  const panDir = recipe.seed % 2 === 0 ? 1 : -1;
  const pxFar = (prog - 0.5) * 48 * panDir;
  const pxMid = (prog - 0.5) * 92 * panDir;
  const sunX = width * (0.18 + ((recipe.seed * 0.17) % 0.64));
  const sunY = height * (0.18 + ((recipe.seed * 0.09) % 0.18));
  const archX = width * (0.5 + (recipe.archOffset || 0) * 0.42);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky0} />
          <stop offset="52%" stopColor={sky1} />
          <stop offset="100%" stopColor={sky2} />
        </linearGradient>
      </defs>
      <rect x={-120} y={-120} width={width + 240} height={height + 240} fill={`url(#${gradId})`} />

      {/* Celestial disc for exterior scenes */}
      {recipe.horizon !== "interior_wall" && (
        <g opacity={recipe.mood === "storm_rain" ? 0.25 : 0.85}>
          <circle cx={sunX} cy={sunY} r={height * 0.085} fill={isDark ? "#FEF9C3" : "#FEF3C7"} opacity={0.28} />
          <circle cx={sunX} cy={sunY} r={height * 0.052} fill={recipe.mood === "sunset_crimson" ? "#FB923C" : "#FEF9C3"} />
        </g>
      )}

      {/* Far parallax horizon layer */}
      <g transform={`translate(${pxFar}, 0)`}>
        {renderHorizon(recipe.horizon, width, floorY, isDark, recipe.seed)}
      </g>

      {/* Mid parallax architecture & world props */}
      <g transform={`translate(${pxMid}, 0)`}>
        {renderArch(recipe.arch, archX, floorY, accent, isDark)}
        {renderProps(recipe.props, width, floorY, localFrame, recipe.seed)}
      </g>

      {/* Floor deck with unique tint */}
      <rect x={-120} y={floorY - 12} width={width + 240} height={height - floorY + 240} fill={recipe.floorColor} stroke={INK} strokeWidth={6} />
      <rect x={-120} y={floorY - 12} width={width + 240} height={22} fill={recipe.floorTrim} />

      {/* Foreground ambient weather / particles */}
      {renderAmbient(recipe.ambient, width, height, localFrame, recipe.seed)}
    </svg>
  );
};
