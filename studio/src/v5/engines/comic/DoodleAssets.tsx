import React from "react";

export type DoodleBackdropId =
  | "mountain_pass"
  | "royal_court"
  | "river_fleet"
  | "pine_mountain"
  | "citadel_gate"
  | "night_garden"
  | "brick_kiln"
  | "village_bamboo"
  | "landlord_house"
  | "colonial_prison"
  | "banana_moon"
  | "scholar_desk"
  | "open_zine"
  | "mansion_bedroom"
  | "chi_pheo_hut";

export type DoodleActorRole =
  | "scholar_elder"
  | "scholar_young"
  | "general"
  | "emperor"
  | "soldier"
  | "peasant_young"
  | "outcast_scarred"
  | "landlord"
  | "village_woman"
  | "elder_villager"
  | "thi_no"
  | "ba_co"
  | "ba_ba"
  | "ba_goa_mu"
  | "bac_pho_coi"
  | "anh_ong_luon"
  | "doi_tao"
  | "tuan_dinh"
  | "lao_hac"
  | "nguyen_trai"
  | "nguyen_phi_khanh"
  | "le_loi"
  | "le_thai_tong"
  | "nguyen_thi_lo"
  | "tran_thu_do";

export type DoodleMood = "calm" | "happy" | "sad" | "angry" | "smirk" | "shocked" | "determined" | "ashamed";
export type DoodlePose = "stand" | "wave" | "point" | "kneel" | "hold_prop" | "arms_up";
export type DoodleFxId = "none" | "sweatdrop" | "lightbulb" | "exclamation" | "heart" | "sparkles" | "anger_puff";

export type DoodleHairStyle =
  | "scholar_cap"
  | "topknot"
  | "headband"
  | "headscarf"
  | "khan_mo_qua"
  | "bun_tight"
  | "messy_bob"
  | "elegant_turban"
  | "khan_xep"
  | "bald"
  | "crown"
  | "young_crown"
  | "helmet"
  | "warrior_cap"
  | "conical_hat"
  | "grey_thin";

export type DoodleBeardStyle = "none" | "long_white" | "mustache" | "goatee" | "full_dark";
export type DoodleBodyBuild = "normal" | "slim" | "stout" | "elder_hunched";
export type DoodleAccessory =
  | "wrinkles"
  | "scar"
  | "earrings"
  | "patch"
  | "thick_lips"
  | "rosy_cheeks"
  | "round_nose"
  | "glasses"
  | "yem"
  | "blind"
  | "lashes"
  | "beauty_mark"
  | "lipstick"
  | "gold_medallion";

export type DoodleHeldItem =
  | "none"
  | "cane"
  | "fan"
  | "wine"
  | "dagger"
  | "porridge"
  | "coin"
  | "mallet"
  | "eel_trap"
  | "baton";

export interface DoodleAppearanceOverride {
  gender?: "male" | "female";
  robeColor?: string;
  skirtColor?: string;
  collarColor?: string;
  sashColor?: string;
  skinColor?: string;
  hairStyle?: DoodleHairStyle;
  beard?: DoodleBeardStyle;
  bodyBuild?: DoodleBodyBuild;
  accessories?: DoodleAccessory[];
  heldItem?: DoodleHeldItem;
}

export type DoodlePropId =
  | "prison_cart"
  | "porridge_bowl"
  | "wine_jar"
  | "scroll_brush"
  | "silver_coin"
  | "book_open"
  | "bamboo_fan"
  | "sword_blade"
  | "wooden_bars"
  | "imperial_seal"
  | "walking_cane";

export interface DoodleActorSpec {
  role: DoodleActorRole;
  mood?: DoodleMood;
  pose?: DoodlePose;
  fx?: DoodleFxId;
  /** Item physically gripped inside the character's hand */
  heldItem?: DoodleHeldItem;
  /** X position inside 560x660 panel (default 280) */
  x?: number;
  /** Y baseline (feet/ground) inside 560x660 panel (default 590) */
  y?: number;
  scale?: number;
  flipX?: boolean;
  label?: string;
  appearance?: DoodleAppearanceOverride;
}

export interface DoodlePropSpec {
  id: DoodlePropId;
  x?: number;
  y?: number;
  scale?: number;
}

const INK = "#221C18";

/**
 * True vector 3-frame 6fps Line-Boil micro-jitter (borrowed directly from BullHost.tsx —
 * RAZOR-SHARP lines with organic hand-drawn life, ZERO blurry pixel displacement!).
 */
export const VECTOR_BOIL_OFFSETS: ReadonlyArray<{ dx: number; dy: number; rot: number }> = [
  { dx: 0, dy: 0, rot: 0 },
  { dx: 0.7, dy: -0.45, rot: 0.32 },
  { dx: -0.6, dy: 0.5, rot: -0.28 },
];

/**
 * 13 Hand-Drawn Cozy Picturebook Backdrops (Style 1+2+3 Fusion: soft pastel watercolor washes + crisp thin ink lines).
 */
export const DoodleBackdrop: React.FC<{
  id: DoodleBackdropId;
  frame: number;
  accent?: string;
}> = ({ id, frame }) => {
  const drift = Math.sin(frame * 0.03) * 12;
  const sway = Math.sin(frame * 0.05) * 3.5;
  const flicker = 0.88 + Math.sin(frame * 0.22) * 0.12;
  const wave = Math.sin(frame * 0.08) * 5;

  switch (id) {
    case "open_zine":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF4E6" />
          <path d="M -20 470 L 580 180 L 580 390 L -20 560 Z" fill="#FDE6A8" opacity="0.46" />
          <circle cx="120" cy="145" r="78" fill="#CBE5E0" opacity="0.48" />
          <circle cx="448" cy="130" r="62" fill="#F8D2C6" opacity="0.45" />
          <ellipse cx="280" cy="596" rx="236" ry="26" fill="#E6D8BC" opacity="0.82" />
        </g>
      );

    case "brick_kiln":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FCEFD8" />
          <circle cx="458" cy="112" r="46" fill="#F8C862" opacity="0.88" />
          {/* Soft storybook clouds */}
          <path
            d={`M ${42 + drift} 118 Q ${86 + drift} 94 ${132 + drift} 114 Q ${162 + drift} 102 ${184 + drift} 122 Q ${158 + drift} 138 ${64 + drift} 136 Z`}
            fill="#FFFDF7"
            opacity="0.92"
          />
          {/* Rolling pastel green hills */}
          <path d="M 0 438 Q 165 392 335 426 Q 465 446 560 408 L 560 660 L 0 660 Z" fill="#A9C19E" opacity="0.82" />
          <path d="M 0 474 Q 200 444 410 474 Q 505 486 560 468 L 560 660 L 0 660 Z" fill="#8EAD84" opacity="0.78" />
          {/* Storybook Brick Kiln (Cái Lò Gạch Cũ — charming off-register brick wash + thin crisp ink) */}
          <g transform="translate(88, 224)">
            <path d="M 48 220 L 72 52 L 182 52 L 204 220 Z" fill="#D48466" opacity="0.92" />
            <path d="M 44 216 L 68 48 L 178 48 L 200 216 Z" fill="none" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M 68 48 L 84 32 L 106 44 L 130 28 L 154 44 L 178 48" fill="#C47355" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M 64 98 L 180 98 M 56 140 L 188 140 M 50 180 L 194 180" stroke={INK} strokeWidth="1.4" opacity="0.4" />
            <path d="M 92 216 L 92 146 Q 123 110 154 146 L 154 216 Z" fill="#3B2B23" stroke={INK} strokeWidth="2.8" />
            <path d={`M 26 216 Q ${20 + sway} 192 34 184 M 196 216 Q ${208 + sway} 190 220 186`} fill="none" stroke="#537A4B" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Warm dirt lane */}
          <path d="M 200 450 Q 250 540 165 660 L 420 660 Q 345 540 278 450 Z" fill="#F2E4C6" opacity="0.88" />
        </g>
      );

    case "village_bamboo":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF2E0" />
          <path d="M 0 0 L 560 0 L 560 390 L 0 390 Z" fill="#EBF4F0" opacity="0.72" />
          {/* Gentle pastel bamboo stalks */}
          {[34, 62, 498, 526].map((bx, i) => (
            <g key={i} transform={`translate(${bx}, 0)`}>
              <path d={`M 0 470 Q ${sway * (i % 2 === 0 ? 1 : -1)} 230 ${sway * 1.2} 18`} fill="none" stroke="#6E9E7A" strokeWidth="6" strokeLinecap="round" />
              <path d={`M 0 470 Q ${sway * (i % 2 === 0 ? 1 : -1)} 230 ${sway * 1.2} 18`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
              {[120, 220, 320].map((ly, j) => (
                <path key={j} d={`M 0 ${ly} Q ${i < 2 ? 26 : -26} ${ly - 12} ${i < 2 ? 40 : -40} ${ly + 4}`} fill="#8AB891" stroke={INK} strokeWidth="1.8" />
              ))}
            </g>
          ))}
          {/* Charming Storybook Village Gate */}
          <g transform="translate(142, 178)">
            <rect x="24" y="94" width="236" height="186" rx="4" fill="#EAE0C8" />
            <rect x="20" y="90" width="236" height="186" rx="4" fill="none" stroke={INK} strokeWidth="2.8" />
            <path d="M -8 94 Q 138 30 284 94 L 264 110 Q 138 62 12 110 Z" fill="#C96452" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M 28 60 Q 138 14 248 60 L 234 74 Q 138 36 42 74 Z" fill="#D97462" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M 88 276 L 88 186 Q 138 136 188 186 L 188 276 Z" fill="#FAF4E6" stroke={INK} strokeWidth="2.8" />
          </g>
          <rect x="0" y="454" width="560" height="206" fill="#E8DBC0" />
          <line x1="0" y1="454" x2="560" y2="454" stroke={INK} strokeWidth="2.4" />
        </g>
      );

    case "landlord_house":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#F8EBD4" />
          <path d="M 48 214 L 116 116 L 444 116 L 512 214 Z" fill="#B84B3E" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="0" y="214" width="560" height="248" fill="#E3D4B7" stroke={INK} strokeWidth="2.6" />
          <rect x="0" y="214" width="560" height="20" fill="#9E3B30" stroke={INK} strokeWidth="2.2" />
          {/* Wooden gate */}
          <rect x="176" y="236" width="208" height="226" fill="#825337" stroke={INK} strokeWidth="3" />
          <line x1="280" y1="236" x2="280" y2="462" stroke={INK} strokeWidth="2.6" />
          <circle cx="256" cy="356" r="8" fill="#F2C14E" stroke={INK} strokeWidth="2.2" />
          <circle cx="304" cy="356" r="8" fill="#F2C14E" stroke={INK} strokeWidth="2.2" />
          {[138, 422].map((lx, i) => (
            <g key={i} transform={`translate(${lx}, 236) rotate(${sway * 0.6})`}>
              <line x1="0" y1="0" x2="0" y2="22" stroke={INK} strokeWidth="2.2" />
              <ellipse cx="0" cy="40" rx="16" ry="20" fill="#D94F42" stroke={INK} strokeWidth="2.4" opacity={flicker} />
            </g>
          ))}
          <rect x="0" y="462" width="560" height="198" fill="#D9C6A5" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "colonial_prison":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#DBD7CC" />
          <polygon points="348,80 458,80 282,580 72,580" fill="#FFFDF5" opacity="0.38" />
          <g transform="translate(344, 58)">
            <rect x="0" y="0" width="118" height="68" rx="4" fill="#3B454F" stroke={INK} strokeWidth="3" />
            {[30, 59, 88].map((bx) => (
              <line key={bx} x1={bx} y1="0" x2={bx} y2="68" stroke="#9AA3AC" strokeWidth="3.5" />
            ))}
          </g>
          <rect x="0" y="464" width="560" height="196" fill="#B8B3A6" stroke={INK} strokeWidth="2.6" />
          {[42, 108, 452, 518].map((bx) => (
            <rect key={bx} x={bx} y="0" width="12" height="660" fill="#474542" stroke={INK} strokeWidth="2.2" opacity="0.82" />
          ))}
        </g>
      );

    case "banana_moon":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#2A3E57" />
          {/* Soft harvest moon glow */}
          <circle cx="424" cy="116" r="78" fill="#FCE7A2" opacity="0.16" />
          <circle cx="424" cy="116" r="52" fill="#FCE9AA" stroke={INK} strokeWidth="2.6" opacity={flicker} />
          {/* Gentle river & moonlight reflection */}
          <rect x="0" y="388" width="560" height="78" fill="#3B5978" />
          <path d={`M ${355 + wave} 418 L ${458 + wave} 418 M ${375 - wave} 438 L ${442 - wave} 438`} stroke="#FCE9AA" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          {/* Cozy banana leaves */}
          <g transform={`translate(-8, 198) rotate(${sway * 0.5})`}>
            <path d="M 0 256 Q 38 118 152 46 Q 112 146 42 248 Z" fill="#4F8A6E" stroke={INK} strokeWidth="2.6" />
            <path d="M 14 258 Q 102 162 200 132 Q 126 198 44 262 Z" fill="#639E80" stroke={INK} strokeWidth="2.4" />
          </g>
          <g transform={`translate(564, 220) scale(-1,1) rotate(${sway * 0.4})`}>
            <path d="M 0 236 Q 38 118 136 56 Q 100 148 38 232 Z" fill="#4F8A6E" stroke={INK} strokeWidth="2.6" />
          </g>
          {/* Cozy thatched hut */}
          <g transform="translate(22, 318)">
            <polygon points="0,62 82,12 164,62" fill="#9E7E58" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="18" y="62" width="128" height="82" fill="#BCA07A" stroke={INK} strokeWidth="2.6" />
            <rect x="64" y="90" width="38" height="54" rx="4" fill="#382C22" stroke={INK} strokeWidth="2.4" />
          </g>
          <rect x="0" y="462" width="560" height="198" fill="#4D6B59" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "scholar_desk":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF2E2" />
          <rect x="52" y="46" width="456" height="360" rx="12" fill="#F2E6CE" stroke={INK} strokeWidth="2.4" />
          <rect x="0" y="422" width="560" height="238" fill="#C49666" stroke={INK} strokeWidth="2.8" />
          <rect x="0" y="422" width="560" height="24" fill="#D6A876" stroke={INK} strokeWidth="2.4" />
        </g>
      );

    case "mountain_pass":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF4E6" />
          <circle cx="458" cy="108" r="46" fill="#FCE1A2" opacity="0.88" />
          <path d="M -20 420 L 96 128 L 204 290 L 332 104 L 462 272 L 580 144 L 580 440 L -20 440 Z" fill="#C5D9D4" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M -20 450 L 142 214 L 266 358 L 420 194 L 580 390 L 580 480 L -20 480 Z" fill="#9BBAB2" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" opacity="0.78" />
          {/* Storybook Border Gate */}
          <g transform="translate(186, 218)">
            <rect x="0" y="40" width="188" height="138" rx="4" fill="#EAE0CA" stroke={INK} strokeWidth="2.8" />
            <path d="M 60 178 L 60 112 Q 94 74 128 112 L 128 178 Z" fill="#FAF4E6" stroke={INK} strokeWidth="2.8" />
          </g>
          <path d={`M ${-20 + drift} 375 Q 150 352 320 378 Q 450 396 ${580 + drift} 366 L 580 416 L -20 416 Z`} fill="#FFFDF7" opacity="0.72" />
          <rect x="0" y="432" width="560" height="228" fill="#E6D8BC" stroke={INK} strokeWidth="2.6" />
          <path d="M 255 398 Q 235 510 145 660 L 410 660 Q 332 510 304 398 Z" fill="#F5ECD8" stroke={INK} strokeWidth="2.2" />
        </g>
      );

    case "royal_court":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#F5E9D0" />
          {[28, 480].map((px) => (
            <rect key={px} x={px} y="0" width="52" height="515" fill="#B83B2E" stroke={INK} strokeWidth="2.8" />
          ))}
          <rect x="0" y="0" width="560" height="68" fill="#6E3326" stroke={INK} strokeWidth="2.8" />
          <g transform="translate(155, 240)">
            <rect x="45" y="35" width="160" height="145" rx="14" fill="#EBB334" stroke={INK} strokeWidth="3" />
            <rect x="65" y="55" width="120" height="105" rx="8" fill="#B83B2E" stroke={INK} strokeWidth="2.4" />
            <rect x="0" y="180" width="250" height="30" rx="4" fill="#D9AC5B" stroke={INK} strokeWidth="2.6" />
          </g>
          <rect x="0" y="484" width="560" height="176" fill="#E6DAC0" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "river_fleet":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF0DC" />
          <path d="M 0 322 Q 140 248 290 296 Q 430 238 560 286 L 560 360 L 0 360 Z" fill="#A9BFB2" stroke={INK} strokeWidth="2.6" />
          <rect x="0" y="356" width="560" height="304" fill="#62949C" stroke={INK} strokeWidth="2.6" />
          {[412, 476, 545].map((wy, idx) => (
            <path key={idx} d={`M ${24 + (idx % 2 === 0 ? wave : -wave)} ${wy} Q 140 ${wy - 9} 260 ${wy} Q 390 ${wy + 9} 526 ${wy}`} fill="none" stroke="#ECF7F7" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
          ))}
          <g transform={`translate(56, ${436 + Math.sin(frame * 0.08) * 4})`}>
            <path d="M 0 34 L 448 34 L 404 112 L 44 112 Z" fill="#A6764E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <line x1="224" y1="34" x2="224" y2="-150" stroke={INK} strokeWidth="4.2" />
            <path d={`M 224 -144 Q ${284 + sway * 2} -132 ${328 + sway * 2} -110 Q ${278 + sway} -94 224 -90 Z`} fill="#C94134" stroke={INK} strokeWidth="2.8" />
          </g>
        </g>
      );

    case "pine_mountain":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF5E8" />
          <path d="M 0 392 Q 160 215 340 318 Q 460 228 560 312 L 560 660 L 0 660 Z" fill="#C4D6C2" stroke={INK} strokeWidth="2.6" />
          {[85, 475].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, 138) rotate(${sway * 0.4})`}>
              <rect x="-9" y="130" width="18" height="186" fill="#966E4C" stroke={INK} strokeWidth="2.6" />
              <polygon points="0,0 -62,92 62,92" fill="#4D856E" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
              <polygon points="0,58 -76,152 76,152" fill="#3B7D82" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            </g>
          ))}
          <path d="M 192 422 Q 280 510 218 660 L 364 660 Q 374 510 290 422 Z" fill="#89BFC7" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "citadel_gate":
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#FAF0DC" />
          <rect x="0" y="222" width="560" height="242" fill="#D9BA7C" stroke={INK} strokeWidth="2.8" />
          <path d="M 136 222 L 186 142 L 374 142 L 424 222 Z" fill="#B83B2E" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          {[96, 236, 376].map((ax, i) => (
            <path key={i} d={`M ${ax} 464 L ${ax} 356 Q ${ax + 44} 308 ${ax + 88} 356 L ${ax + 88} 464 Z`} fill="#3B2E26" stroke={INK} strokeWidth="2.8" />
          ))}
          <rect x="0" y="464" width="560" height="196" fill="#E8DBC2" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "mansion_bedroom":
      return (
        <g>
          {/* Dim warm interior wooden chamber (Phòng riêng nhà Bá Kiến) */}
          <rect x="0" y="0" width="560" height="660" fill="#DFCAA8" />
          {/* Wooden wainscoting wall panels */}
          <rect x="0" y="0" width="560" height="445" fill="#E6D2B2" />
          {[0, 140, 280, 420].map((wx) => (
            <rect key={wx} x={wx + 8} y="16" width="124" height="415" fill="none" stroke="#B79A72" strokeWidth="2.2" opacity="0.55" />
          ))}
          {/* Closed wooden lattice window (top right — unmistakably INDOORS!) */}
          <g transform="translate(388, 66)">
            <rect x="0" y="0" width="128" height="148" rx="4" fill="#3B2D26" stroke={INK} strokeWidth="3" />
            <rect x="8" y="8" width="112" height="132" fill="#46576B" stroke={INK} strokeWidth="2" />
            {[32, 64, 96].map((gx) => (
              <line key={gx} x1={gx} y1="8" x2={gx} y2="140" stroke="#7A5238" strokeWidth="4.5" />
            ))}
            <line x1="8" y1="74" x2="120" y2="74" stroke="#7A5238" strokeWidth="4.5" />
          </g>
          {/* Draped Crimson Silk Curtain Canopy over Wooden Daybed (Sập gụ + Màn đỏ) */}
          <path d="M 18 118 L 326 118 L 310 218 Q 172 176 34 218 Z" fill="#A6343F" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M 18 118 L 58 118 L 48 430 L 18 430 Z" fill="#922B35" stroke={INK} strokeWidth="2.6" />
          <path d="M 286 118 L 326 118 L 326 430 L 296 430 Z" fill="#922B35" stroke={INK} strokeWidth="2.6" />
          {/* Mahogany Daybed / Sập Gụ + Brocade Pillow */}
          <rect x="34" y="388" width="276" height="44" rx="6" fill="#6F412A" stroke={INK} strokeWidth="3" />
          <rect x="46" y="370" width="252" height="22" rx="6" fill="#E8D8B4" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="86" cy="364" rx="34" ry="15" fill="#C94C4C" stroke={INK} strokeWidth="2.4" />
          <rect x="48" y="432" width="18" height="44" fill="#5A3320" stroke={INK} strokeWidth="2.6" />
          <rect x="278" y="432" width="18" height="44" fill="#5A3320" stroke={INK} strokeWidth="2.6" />
          {/* Warm flickering oil lamp on side wooden table */}
          <g transform="translate(364, 336)">
            <rect x="-26" y="46" width="52" height="10" rx="3" fill="#6F412A" stroke={INK} strokeWidth="2.4" />
            <rect x="-18" y="56" width="8" height="72" fill="#5A3320" stroke={INK} strokeWidth="2.2" />
            <rect x="10" y="56" width="8" height="72" fill="#5A3320" stroke={INK} strokeWidth="2.2" />
            <circle cx="0" cy="8" r="38" fill="#F8C862" opacity={0.28 * flicker} />
            <path d="M -12 46 L -8 24 L 8 24 L 12 46 Z" fill="#C88D48" stroke={INK} strokeWidth="2.2" />
            <ellipse cx="0" cy="12" rx="9" ry="14" fill="#FFE699" stroke={INK} strokeWidth="2" opacity={flicker} />
          </g>
          {/* Polished interior tile/wood floor */}
          <rect x="0" y="456" width="560" height="204" fill="#C5A67E" stroke={INK} strokeWidth="2.6" />
          <line x1="0" y1="530" x2="560" y2="530" stroke="#9E7E57" strokeWidth="1.8" opacity="0.45" />
        </g>
      );

    case "chi_pheo_hut":
      return (
        <g>
          {/* Morning sunlight filtering into Chí Phèo's thatched hut (Túp lều ven sông) */}
          <rect x="0" y="0" width="560" height="660" fill="#EFE4CC" />
          {/* Slanted thatched straw roof beams */}
          <path d="M 0 0 L 560 0 L 560 148 L 0 118 Z" fill="#9E7C4E" stroke={INK} strokeWidth="2.8" />
          {[56, 132, 208, 284, 360, 436, 512].map((rx) => (
            <line key={rx} x1={rx} y1="0" x2={rx - 18} y2="132" stroke="#6E5230" strokeWidth="2.4" opacity="0.55" />
          ))}
          {/* Diagonal morning sunbeam through open window */}
          <polygon points="366,154 484,154 318,540 148,540" fill="#FFF9E0" opacity="0.42" />
          {/* Open bamboo window showing pale morning sky + green banana leaf */}
          <g transform="translate(366, 154)">
            <rect x="0" y="0" width="118" height="126" rx="4" fill="#DDF0F5" stroke={INK} strokeWidth="3" />
            <path d="M 62 126 Q 92 78 118 52 L 118 126 Z" fill="#77A876" stroke={INK} strokeWidth="2" />
            <line x1="59" y1="0" x2="59" y2="126" stroke="#8C6B43" strokeWidth="3.5" />
          </g>
          {/* Woven bamboo wall texture lines */}
          {[196, 256, 316, 376].map((wy) => (
            <line key={wy} x1="0" y1={wy} x2="560" y2={wy} stroke="#C7B28F" strokeWidth="1.6" opacity="0.5" />
          ))}
          {/* Simple bamboo cot (chõng tre) */}
          <g transform="translate(38, 378)">
            <rect x="0" y="0" width="236" height="24" rx="5" fill="#C9A263" stroke={INK} strokeWidth="2.8" />
            <rect x="14" y="24" width="14" height="58" fill="#9B7742" stroke={INK} strokeWidth="2.4" />
            <rect x="208" y="24" width="14" height="58" fill="#9B7742" stroke={INK} strokeWidth="2.4" />
          </g>
          {/* Earthen dirt floor */}
          <rect x="0" y="456" width="560" height="204" fill="#D8C5A3" stroke={INK} strokeWidth="2.6" />
        </g>
      );

    case "night_garden":
    default:
      return (
        <g>
          <rect x="0" y="0" width="560" height="660" fill="#232A3C" />
          <circle cx="112" cy="106" r="42" fill="#FCE59F" stroke={INK} strokeWidth="2.4" opacity="0.92" />
          <ellipse cx="140" cy="245" rx="148" ry="86" fill="#34544A" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="430" cy="235" rx="158" ry="94" fill="#2D4A41" stroke={INK} strokeWidth="2.6" />
          <circle cx="280" cy="340" r="102" fill="#F5A623" opacity={0.2 * flicker} />
          <g transform="translate(262, 266)">
            <rect x="0" y="0" width="36" height="50" rx="8" fill="#F7C24E" stroke={INK} strokeWidth="2.6" opacity={flicker} />
            <line x1="18" y1="-44" x2="18" y2="0" stroke={INK} strokeWidth="2.6" />
          </g>
          <rect x="0" y="464" width="560" height="196" fill="#38443F" stroke={INK} strokeWidth="2.6" />
        </g>
      );
  }
};

interface ResolvedAppearance {
  gender?: "male" | "female";
  robeColor: string;
  skirtColor?: string;
  collarColor: string;
  sashColor: string;
  skinColor: string;
  hairStyle: DoodleHairStyle;
  beard: DoodleBeardStyle;
  bodyBuild: DoodleBodyBuild;
  accessories: DoodleAccessory[];
  openChest?: boolean;
  defaultHeldItem?: DoodleHeldItem;
}

const CHARACTER_PRESETS: Record<DoodleActorRole, ResolvedAppearance> = {
  scholar_elder: {
    robeColor: "#E5CFA2",
    collarColor: "#8C6342",
    sashColor: "#8C6342",
    skinColor: "#FCE3C6",
    hairStyle: "scholar_cap",
    beard: "long_white",
    bodyBuild: "normal",
    accessories: ["wrinkles"],
  },
  scholar_young: {
    robeColor: "#3B8286",
    collarColor: "#F2BE42",
    sashColor: "#F2BE42",
    skinColor: "#FDE6CA",
    hairStyle: "topknot",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["rosy_cheeks"],
  },
  general: {
    robeColor: "#C44536",
    collarColor: "#F2BE42",
    sashColor: "#F2BE42",
    skinColor: "#F5D4B0",
    hairStyle: "helmet",
    beard: "full_dark",
    bodyBuild: "stout",
    accessories: [],
  },
  emperor: {
    robeColor: "#F0B938",
    collarColor: "#B83B2E",
    sashColor: "#B83B2E",
    skinColor: "#FDE7CC",
    hairStyle: "crown",
    beard: "goatee",
    bodyBuild: "normal",
    accessories: [],
  },
  soldier: {
    robeColor: "#6E7882",
    collarColor: "#C95B48",
    sashColor: "#C95B48",
    skinColor: "#F2D1AD",
    hairStyle: "helmet",
    beard: "none",
    bodyBuild: "normal",
    accessories: [],
  },
  peasant_young: {
    robeColor: "#B08962",
    collarColor: "#FAF2DF",
    sashColor: "#7D5A3C",
    skinColor: "#F5D3AE",
    hairStyle: "headband",
    beard: "none",
    bodyBuild: "normal",
    accessories: ["rosy_cheeks"],
  },
  outcast_scarred: {
    robeColor: "#856B58",
    collarColor: "#5C4739",
    sashColor: "#5C4739",
    skinColor: "#E6BC94",
    hairStyle: "bald",
    beard: "none",
    bodyBuild: "normal",
    accessories: ["scar"],
    openChest: true,
  },
  landlord: {
    gender: "male",
    robeColor: "#282538",
    collarColor: "#C94E40",
    sashColor: "#E5B23E",
    skinColor: "#FCE3C6",
    hairStyle: "khan_xep",
    beard: "mustache",
    bodyBuild: "stout",
    accessories: ["gold_medallion"],
    defaultHeldItem: "fan",
  },
  village_woman: {
    gender: "female",
    robeColor: "#C46B54",
    skirtColor: "#2C2725",
    collarColor: "#FFF9EC",
    sashColor: "#F2C14E",
    skinColor: "#FDE5C8",
    hairStyle: "khan_mo_qua",
    beard: "none",
    bodyBuild: "normal",
    accessories: ["yem", "rosy_cheeks", "lashes"],
  },
  elder_villager: {
    gender: "male",
    robeColor: "#B0A088",
    collarColor: "#EDE2CA",
    sashColor: "#786A58",
    skinColor: "#F2CFA9",
    hairStyle: "grey_thin",
    beard: "long_white",
    bodyBuild: "elder_hunched",
    accessories: ["wrinkles", "patch"],
  },

  // --- Named Literary Characters (Instant-Recognition Silhouette + Hand-Held Props!) ---
  thi_no: {
    gender: "female",
    robeColor: "#D98254",
    skirtColor: "#2C2725",
    collarColor: "#FFF9EE",
    sashColor: "#E8B954",
    skinColor: "#F6D3AC",
    hairStyle: "messy_bob",
    beard: "none",
    bodyBuild: "stout",
    accessories: ["yem", "round_nose", "thick_lips", "rosy_cheeks", "lashes"],
  },
  ba_co: {
    gender: "female",
    robeColor: "#4A3A36",
    skirtColor: "#231E1D",
    collarColor: "#8C2742",
    sashColor: "#8C2742",
    skinColor: "#F6DCC0",
    hairStyle: "bun_tight",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["wrinkles", "glasses", "lashes"],
  },
  ba_ba: {
    gender: "female",
    robeColor: "#C7365F",
    skirtColor: "#421B2E",
    collarColor: "#F4C95D",
    sashColor: "#F4C95D",
    skinColor: "#FFF0E2",
    hairStyle: "elegant_turban",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["yem", "earrings", "rosy_cheeks", "lashes", "beauty_mark", "lipstick"],
    defaultHeldItem: "fan",
  },
  ba_goa_mu: {
    gender: "female",
    robeColor: "#736153",
    skirtColor: "#2B2522",
    collarColor: "#DFD3BE",
    sashColor: "#57493E",
    skinColor: "#F3D7BA",
    hairStyle: "khan_mo_qua",
    beard: "none",
    bodyBuild: "elder_hunched",
    accessories: ["blind", "wrinkles", "patch"],
    defaultHeldItem: "cane",
  },
  bac_pho_coi: {
    gender: "male",
    robeColor: "#8B7156",
    collarColor: "#E6DAC4",
    sashColor: "#5B4A38",
    skinColor: "#EBC59D",
    hairStyle: "grey_thin",
    beard: "goatee",
    bodyBuild: "elder_hunched",
    accessories: ["wrinkles", "patch"],
    defaultHeldItem: "mallet",
  },
  anh_ong_luon: {
    gender: "male",
    robeColor: "#9A7A58",
    collarColor: "#EFE5D1",
    sashColor: "#634C36",
    skinColor: "#E8BF94",
    hairStyle: "conical_hat",
    beard: "none",
    bodyBuild: "normal",
    accessories: ["rosy_cheeks"],
    defaultHeldItem: "eel_trap",
  },
  doi_tao: {
    gender: "male",
    robeColor: "#5E302B",
    collarColor: "#D99B38",
    sashColor: "#D99B38",
    skinColor: "#F2CCA4",
    hairStyle: "khan_xep",
    beard: "full_dark",
    bodyBuild: "stout",
    accessories: [],
  },
  tuan_dinh: {
    gender: "male",
    robeColor: "#594F45",
    collarColor: "#B83B2E",
    sashColor: "#B83B2E",
    skinColor: "#ECC69E",
    hairStyle: "conical_hat",
    beard: "none",
    bodyBuild: "normal",
    accessories: [],
    defaultHeldItem: "baton",
  },
  lao_hac: {
    robeColor: "#9E8D76",
    collarColor: "#E8DAC2",
    sashColor: "#6B5E4E",
    skinColor: "#EECAA5",
    hairStyle: "grey_thin",
    beard: "goatee",
    bodyBuild: "elder_hunched",
    accessories: ["wrinkles", "patch"],
  },

  // --- Named Historical Characters (Distinct Silhouette + Personality!) ---
  nguyen_trai: {
    robeColor: "#3C8286",
    collarColor: "#F2BE42",
    sashColor: "#F2BE42",
    skinColor: "#FDE6CA",
    hairStyle: "topknot",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["rosy_cheeks"],
  },
  nguyen_phi_khanh: {
    robeColor: "#EFE4CC",
    collarColor: "#8C6342",
    sashColor: "#8C6342",
    skinColor: "#FADFC2",
    hairStyle: "scholar_cap",
    beard: "long_white",
    bodyBuild: "normal",
    accessories: ["wrinkles"],
  },
  le_loi: {
    robeColor: "#C43C32",
    collarColor: "#F2BE42",
    sashColor: "#F2BE42",
    skinColor: "#F5D4B0",
    hairStyle: "warrior_cap",
    beard: "full_dark",
    bodyBuild: "stout",
    accessories: [],
  },
  le_thai_tong: {
    robeColor: "#F2C14E",
    collarColor: "#C43C32",
    sashColor: "#C43C32",
    skinColor: "#FFE8CF",
    hairStyle: "young_crown",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["rosy_cheeks"],
  },
  nguyen_thi_lo: {
    robeColor: "#4E8C84",
    collarColor: "#B83B5E",
    sashColor: "#F2C14E",
    skinColor: "#FFE9D6",
    hairStyle: "elegant_turban",
    beard: "none",
    bodyBuild: "slim",
    accessories: ["earrings", "rosy_cheeks"],
  },
  tran_thu_do: {
    robeColor: "#332D2A",
    collarColor: "#E5AE3A",
    sashColor: "#C43C32",
    skinColor: "#F5D4B0",
    hairStyle: "warrior_cap",
    beard: "goatee",
    bodyBuild: "stout",
    accessories: ["wrinkles"],
  },
};

/**
 * Master Fusion (1 + 2 + 3 + 4) Character Renderer:
 *  - Style 1: Balanced cute neutral bean-chibi proportions + crisp double-contour ink + off-register watercolor fills
 *  - Style 2: Joyful @VuiVe energy — expressive white/sparkly eyes, bouncy noodle/draped arms, comic FX (sweatdrop/lightbulb/!?)
 *  - Style 3: Refined delicate linework (2.8–3.2px) + flowing Vietnamese costume drapery (áo giao lĩnh, yếm, khăn vấn)
 *  - Style 4: Unmistakable individual personality across 20 named characters + parametric overrides
 */
export const DoodleActor: React.FC<{ spec: DoodleActorSpec; frame: number }> = ({ spec, frame }) => {
  const { role, mood = "calm", pose = "stand", fx = "none", heldItem: specHeldItem, x = 280, y = 590, scale = 1, flipX = false, label, appearance } = spec;

  const base = CHARACTER_PRESETS[role] || CHARACTER_PRESETS.peasant_young;
  const isFemale = (appearance?.gender || base.gender) === "female";
  const robeColor = appearance?.robeColor || base.robeColor;
  const skirtColor = appearance?.skirtColor || base.skirtColor || "#2B2522";
  const collarColor = appearance?.collarColor || base.collarColor;
  const sashColor = appearance?.sashColor || base.sashColor;
  const skinColor = appearance?.skinColor || base.skinColor;
  const hairStyle = appearance?.hairStyle || base.hairStyle;
  const beard = appearance?.beard || base.beard;
  const bodyBuild = appearance?.bodyBuild || base.bodyBuild;
  const accessories = appearance?.accessories || base.accessories;
  const heldItem: DoodleHeldItem = specHeldItem ?? appearance?.heldItem ?? base.defaultHeldItem ?? "none";
  const openChest = base.openChest;
  const hasAcc = (a: DoodleAccessory) => accessories.includes(a);

  const breathe = Math.sin(frame * 0.12) * 2.8;
  const waveSwing = Math.sin(frame * 0.24) * 9;
  const caneTap = Math.sin(frame * 0.14) * 3.5;
  const blink = frame % 92 >= 88;
  const tearDrop = (frame * 1.5) % 30;
  const kneelOffset = pose === "kneel" ? 34 : 0;

  // Distinct gendered & character-build proportions
  const topW = isFemale
    ? bodyBuild === "stout"
      ? 34
      : 26
    : bodyBuild === "stout"
    ? 44
    : bodyBuild === "slim"
    ? 32
    : 36;
  const waistW = isFemale ? (bodyBuild === "stout" ? 32 : 21) : topW + 8;
  const botW = isFemale
    ? bodyBuild === "stout"
      ? 62
      : 54
    : bodyBuild === "stout"
    ? 68
    : bodyBuild === "slim"
    ? 48
    : 56;
  const headRx = isFemale
    ? bodyBuild === "stout"
      ? 52
      : 47
    : bodyBuild === "stout"
    ? 57
    : bodyBuild === "slim"
    ? 50
    : 54;
  const headRy = isFemale ? 51 : bodyBuild === "slim" ? 54 : 52;
  const hunchTilt = bodyBuild === "elder_hunched" ? 5 : 0;

  // Male bell tunic OR Female hourglass bodice + flared traditional váy skirt!
  const robePath = `M ${-topW} -158 C ${-botW - 4} -112, ${-botW - 6} -62, ${-botW + 4} -40 Q 0 -30 ${botW - 4} -40 C ${botW + 6} -62, ${botW + 4} -112, ${topW} -158 Q 0 -166 ${-topW} -158 Z`;
  const femaleBodicePath = `M ${-topW} -158 C ${-topW - 4} -132, ${-waistW - 2} -112, ${-waistW} -98 L ${waistW} -98 C ${waistW + 2} -112, ${topW + 4} -132, ${topW} -158 Q 0 -165 ${-topW} -158 Z`;
  const femaleSkirtPath = `M ${-waistW - 2} -100 C ${-botW + 4} -72, ${-botW - 4} -44, ${-botW} -24 Q 0 -16 ${botW} -24 C ${botW + 4} -44, ${botW - 4} -72, ${waistW + 2} -100 Z`;
  const femaleFlapL = `M ${-waistW} -98 Q ${-waistW - 14} -62 ${-waistW - 6} -32 L ${-waistW + 10} -36 Q ${-waistW + 4} -66 ${-waistW + 8} -98 Z`;
  const femaleFlapR = `M ${waistW} -98 Q ${waistW + 14} -62 ${waistW + 6} -32 L ${waistW - 10} -36 Q ${waistW - 4} -66 ${waistW - 8} -98 Z`;

  // Render physical item gripped directly inside the character's right hand (x, y)
  const renderHeldItem = (hx: number, hy: number) => {
    if (heldItem === "none") return null;
    if (heldItem === "cane") {
      // Bamboo walking cane FIRMLY GRIPPED in hand, extending down to ground!
      return (
        <g transform={`translate(${hx}, ${hy}) rotate(${-12 + caneTap * 0.8})`}>
          <path d="M -8 -2 C -12 -22, 12 -22, 8 -2" fill="none" stroke="#8C5B32" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M -8 -2 C -12 -22, 12 -22, 8 -2" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="3" y="-4" width="9" height="128" rx="4" fill="#BA864E" stroke={INK} strokeWidth="2.5" />
          {[22, 54, 86, 112].map((ny) => (
            <line key={ny} x1="3" y1={ny} x2="12" y2={ny} stroke={INK} strokeWidth="2.1" />
          ))}
        </g>
      );
    }
    if (heldItem === "fan") {
      return (
        <g transform={`translate(${hx + 4}, ${hy - 4}) rotate(${18 + Math.sin(frame * 0.22) * 12})`}>
          <path d="M 0 6 L -34 -36 Q 0 -58 34 -36 Z" fill={isFemale ? "#FFE7B8" : "#FFF8E4"} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {isFemale && <path d="M -22 -24 Q 0 -38 22 -24" fill="none" stroke="#C7365F" strokeWidth="4" strokeLinecap="round" />}
          <path d="M 0 6 L -16 -38 M 0 6 L 0 -44 M 0 6 L 16 -38" stroke={INK} strokeWidth="1.5" opacity="0.55" />
        </g>
      );
    }
    if (heldItem === "wine") {
      return (
        <g transform={`translate(${hx + 6}, ${hy - 6}) rotate(${10 + waveSwing * 0.4})`}>
          <path d="M -14 -8 L 14 -8 L 19 28 Q 0 36 -19 28 Z" fill="#9E5E3E" stroke={INK} strokeWidth="2.6" />
          <rect x="-8" y="-19" width="16" height="12" rx="3" fill="#78442B" stroke={INK} strokeWidth="2.2" />
          <rect x="-10" y="2" width="20" height="12" rx="2" fill="#F8E7C2" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    }
    if (heldItem === "dagger") {
      return (
        <g transform={`translate(${hx + 6}, ${hy - 6}) rotate(${-26 + waveSwing * 0.5})`}>
          <polygon points="-5,0 5,0 3,-56 -3,-56" fill="#DCE3E8" stroke={INK} strokeWidth="2.4" />
          <rect x="-13" y="-2" width="26" height="6" rx="2" fill="#E5AE3A" stroke={INK} strokeWidth="2" />
          <rect x="-4.5" y="4" width="9" height="18" rx="2" fill="#5E3C2B" stroke={INK} strokeWidth="2" />
        </g>
      );
    }
    if (heldItem === "porridge") {
      const steam = Math.sin(frame * 0.16) * 4;
      return (
        <g transform={`translate(${hx - 14}, ${hy - 6})`}>
          <path d="M -32 -4 L 32 -4 Q 26 24 0 24 Q -26 24 -32 -4 Z" fill="#FFFDF7" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="0" cy="-4" rx="30" ry="8" fill="#FCF0D2" stroke={INK} strokeWidth="2.2" />
          {[-12, 0, 11].map((ox, i) => (
            <circle key={i} cx={ox} cy={-4} r="3" fill="#4D9457" />
          ))}
          <path d={`M -10 -16 Q ${-15 + steam} -32 -6 -44 M 8 -16 Q ${14 - steam} -32 4 -46`} fill="none" stroke="#E3655B" strokeWidth="2.4" strokeLinecap="round" opacity="0.78" />
        </g>
      );
    }
    if (heldItem === "coin") {
      return (
        <g transform={`translate(${hx + 10}, ${hy - 4})`}>
          <circle cx="0" cy="0" r="17" fill="#E9ECEF" stroke={INK} strokeWidth="2.6" />
          <circle cx="0" cy="0" r="11" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="0" y="4" textAnchor="middle" fill={INK} fontSize="10" fontWeight="900">1Đ</text>
        </g>
      );
    }
    if (heldItem === "mallet") {
      return (
        <g transform={`translate(${hx + 6}, ${hy - 4}) rotate(22)`}>
          <rect x="-4" y="-42" width="8" height="58" rx="3" fill="#9E6E46" stroke={INK} strokeWidth="2.2" />
          <rect x="-20" y="-56" width="40" height="20" rx="5" fill="#704B2E" stroke={INK} strokeWidth="2.6" />
        </g>
      );
    }
    if (heldItem === "eel_trap") {
      return (
        <g transform={`translate(${hx + 12}, ${hy + 8}) rotate(-18)`}>
          <rect x="-11" y="-44" width="22" height="86" rx="10" fill="#C9A25B" stroke={INK} strokeWidth="2.6" />
          {[-24, -6, 12, 28].map((ly) => (
            <line key={ly} x1="-11" y1={ly} x2="11" y2={ly} stroke={INK} strokeWidth="1.8" />
          ))}
        </g>
      );
    }
    if (heldItem === "baton") {
      return (
        <g transform={`translate(${hx + 6}, ${hy}) rotate(8)`}>
          <rect x="-4.5" y="-110" width="9" height="218" rx="4" fill="#8C6239" stroke={INK} strokeWidth="2.5" />
          <polygon points="-4.5,-110 4.5,-110 0,-128" fill="#B83B2E" stroke={INK} strokeWidth="2" />
        </g>
      );
    }
    return null;
  };

  return (
    <g transform={`translate(${x}, ${y + kneelOffset}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Soft cozy ground shadow */}
      <ellipse cx="0" cy={6 - kneelOffset * 0.35} rx={botW + 6} ry="12" fill="rgba(34,28,24,0.18)" />

      {/* Cute expressive legs/feet */}
      {pose === "kneel" ? (
        <path d="M -36 -42 Q -48 -10 -8 -6 L 44 -6 Q 50 -26 22 -42 Z" fill="#3D3530" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      ) : (
        <g stroke={INK} strokeWidth={isFemale ? "4.6" : "5.4"} strokeLinecap="round">
          <path d={`M ${isFemale ? -12 : -16} ${isFemale ? -26 : -42} Q ${isFemale ? -14 : -18} -12 ${isFemale ? -16 : -22} 2`} fill="none" />
          <path d={`M ${isFemale ? 12 : 16} ${isFemale ? -26 : -42} Q ${isFemale ? 14 : 18} -12 ${isFemale ? 16 : 22} 2`} fill="none" />
          <ellipse cx={isFemale ? -17 : -24} cy="4" rx={isFemale ? "8.5" : "10"} ry="5" fill="#2A2420" strokeWidth="2.4" />
          <ellipse cx={isFemale ? 17 : 24} cy="4" rx={isFemale ? "8.5" : "10"} ry="5" fill="#2A2420" strokeWidth="2.4" />
        </g>
      )}

      {/* Torso + Distinct Male Tunic OR Feminine Áo Tứ Thân + Váy Skirt */}
      <g transform={`translate(0, ${breathe}) rotate(${hunchTilt})`}>
        {isFemale ? (
          <g>
            {/* Flared Traditional Vietnamese Váy Skirt (immediately reads FEMALE!) */}
            <path d={femaleSkirtPath} transform="translate(3, 2.5)" fill={skirtColor} opacity="0.94" />
            <path d={femaleSkirtPath} fill="none" stroke={INK} strokeWidth="3.1" strokeLinejoin="round" />
            {/* Flowing Áo Tứ Thân side flaps over skirt */}
            <path d={femaleFlapL} fill={robeColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d={femaleFlapR} fill={robeColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            {/* Hourglass Tapered Bodice */}
            <path d={femaleBodicePath} transform="translate(2.5, 2)" fill={robeColor} opacity="0.95" />
            <path d={femaleBodicePath} fill="none" stroke={INK} strokeWidth="3.1" strokeLinejoin="round" />
            {/* Authentic Yếm Đào / V-neck + Waist Silk Ribbon Tie */}
            {hasAcc("yem") ? (
              <g>
                <polygon points="-17,-158 17,-158 12,-100 -12,-100" fill={collarColor} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
                <path d="M -17 -158 Q 0 -164 17 -158" fill="none" stroke={INK} strokeWidth="2" />
              </g>
            ) : (
              <path d="M -15 -158 L 14 -108 M 15 -158 L -6 -128" stroke={collarColor} strokeWidth="6" strokeLinecap="round" />
            )}
            {/* Pinched Feminine Waist Sash + Fluttering Ribbons */}
            <path d={`M ${-waistW - 2} -99 Q 0 -92 ${waistW + 2} -99`} fill="none" stroke={sashColor} strokeWidth="8.5" strokeLinecap="round" />
            <path d={`M ${-waistW - 2} -99 Q 0 -92 ${waistW + 2} -99`} fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
            <path d={`M -4 -95 Q -12 -68 -8 -48 M 4 -95 Q 14 -68 10 -46`} fill="none" stroke={sashColor} strokeWidth="5.5" strokeLinecap="round" />
            <path d={`M -4 -95 Q -12 -68 -8 -48 M 4 -95 Q 14 -68 10 -46`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            {hasAcc("patch") && (
              <g transform="translate(8, -62) rotate(5)">
                <rect x="0" y="0" width="20" height="17" rx="3" fill="#B59E82" stroke={INK} strokeWidth="1.8" />
              </g>
            )}
          </g>
        ) : openChest ? (
          <g>
            {/* Chí Phèo open-chest shirt with bold sketchy ink chest tattoos! */}
            <path d={robePath} transform="translate(3, 3)" fill={robeColor} opacity="0.92" />
            <path d={robePath} fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M -18 -158 L 18 -158 L 22 -40 L -22 -40 Z" fill={skinColor} stroke={INK} strokeWidth="2.6" />
            <path d="M -11 -138 Q 0 -126 11 -138 M -12 -118 Q 0 -106 12 -118 M -9 -98 L 9 -86 M 9 -98 L -9 -86 M -10 -74 Q 0 -64 10 -74" stroke="#243B4A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={robePath} transform="translate(3.5, 3)" fill={robeColor} opacity="0.93" />
            <path d={robePath} fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d={robePath} transform="translate(1.4, -1.2)" fill="none" stroke={INK} strokeWidth="1.1" opacity="0.35" />
            <path d="M -20 -158 L 22 -106 M 20 -158 L -9 -124" stroke={collarColor} strokeWidth="8" strokeLinecap="round" />
            <path d="M -20 -158 L 22 -106 M 20 -158 L -9 -124" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <path d={`M ${-topW - 11} -104 Q 0 -95 ${topW + 11} -104`} fill="none" stroke={sashColor} strokeWidth="8" strokeLinecap="round" />
            <path d={`M ${-topW - 11} -104 Q 0 -95 ${topW + 11} -104`} fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
            {/* Gold brocade medallion for Bá Kiến */}
            {hasAcc("gold_medallion") && (
              <g transform="translate(0, -124)">
                <circle cx="0" cy="0" r="14" fill="#E5B23E" stroke={INK} strokeWidth="2" />
                <circle cx="0" cy="0" r="8" fill="none" stroke="#9E2A2B" strokeWidth="2" />
              </g>
            )}
            {hasAcc("patch") && (
              <g transform="translate(10, -76) rotate(5)">
                <rect x="0" y="0" width="22" height="19" rx="3" fill="#C7B192" stroke={INK} strokeWidth="2" />
                <path d="M 1 5 L -3 5 M 1 14 L -3 14 M 21 5 L 25 5 M 21 14 L 25 14" stroke={INK} strokeWidth="1.6" />
              </g>
            )}
          </g>
        )}

        {/* Expressive Arms + Directly Attached Hand-Held Props (ZERO floating disconnected canes!) */}
        {pose === "arms_up" ? (
          <g>
            <path d={`M ${-topW - 2} -140 Q -72 -178 -62 -212`} fill="none" stroke={INK} strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="-62" cy="-214" r="9" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            <path d={`M ${topW + 2} -140 Q 72 -178 62 -212`} fill="none" stroke={INK} strokeWidth="5.2" strokeLinecap="round" />
            {renderHeldItem(62, -214)}
            <circle cx="62" cy="-214" r="9" fill={skinColor} stroke={INK} strokeWidth="2.5" />
          </g>
        ) : pose === "wave" ? (
          <g>
            <path d={`M ${-topW - 2} -138 Q ${-68 - waveSwing * 0.4} -168 ${-60 - waveSwing * 0.5} -198`} fill="none" stroke={INK} strokeWidth="5.2" strokeLinecap="round" />
            <circle cx={-60 - waveSwing * 0.5} cy="-200" r="9" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            <path d={`M ${topW + 2} -138 Q ${topW + 28} -112 ${topW + 22} -92`} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            {renderHeldItem(topW + 22, -92)}
            <circle cx={topW + 22} cy="-92" r="9" fill={skinColor} stroke={INK} strokeWidth="2.5" />
          </g>
        ) : pose === "point" ? (
          <g>
            {/* Left arm holds fan/prop if present, else hand on hip / relaxed */}
            <path d={`M ${-topW - 2} -138 Q ${-topW - 24} -112 ${-topW - 14} -90`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            {heldItem !== "none" && renderHeldItem(-topW - 14, -90)}
            <circle cx={-topW - 14} cy="-90" r="8.5" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            {/* Pointing sleeve + dynamic pointing hand */}
            <path d={`M ${topW} -142 Q 74 -144 102 -152`} fill="none" stroke={robeColor} strokeWidth="16" strokeLinecap="round" />
            <path d={`M ${topW} -142 Q 74 -144 102 -152`} fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="106" cy="-153" r="9.5" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            <line x1="114" y1="-155" x2="128" y2="-158" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ) : heldItem === "cane" ? (
          // Dedicated natural walking-with-cane posture: right arm extends slightly forward gripping cane handle!
          <g>
            <path d={`M ${-topW - 2} -138 Q ${-topW - 22} -108 ${-topW - 10} -86`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            <circle cx={-topW - 10} cy="-84" r="8.5" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            <path d={`M ${topW + 2} -138 Q ${topW + 34} -124 ${topW + 42} -104`} fill="none" stroke={robeColor} strokeWidth="14" strokeLinecap="round" />
            <path d={`M ${topW + 2} -138 Q ${topW + 34} -124 ${topW + 42} -104`} fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
            {renderHeldItem(topW + 44, -104)}
            <circle cx={topW + 44} cy="-104" r="9.5" fill={skinColor} stroke={INK} strokeWidth="2.6" />
          </g>
        ) : heldItem === "porridge" ? (
          // Two-handed carrying bowl warmly in front!
          <g>
            <path d={`M ${-topW - 2} -138 Q -38 -112 -24 -102`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            <path d={`M ${topW + 2} -138 Q 38 -112 24 -102`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            {renderHeldItem(14, -98)}
            <circle cx="-24" cy="-102" r="8.5" fill={skinColor} stroke={INK} strokeWidth="2.4" />
            <circle cx="24" cy="-102" r="8.5" fill={skinColor} stroke={INK} strokeWidth="2.4" />
          </g>
        ) : (
          <g>
            <path d={`M ${-topW - 2} -138 Q ${-topW - 22} -108 ${-topW - 10} -86`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            <circle cx={-topW - 10} cy="-84" r="8.5" fill={skinColor} stroke={INK} strokeWidth="2.5" />
            <path d={`M ${topW + 2} -138 Q ${topW + 30} -114 ${topW + 26} -94`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" />
            {renderHeldItem(topW + 28, -94)}
            <circle cx={topW + 28} cy="-94" r="9" fill={skinColor} stroke={INK} strokeWidth="2.5" />
          </g>
        )}

        {/* BIG CHARMING EXPRESSIVE HEAD (Distinct Female Beauty / Male Character!) */}
        <g transform={`translate(0, ${bodyBuild === "elder_hunched" ? -212 : -216})`}>
          {/* Back hair layers */}
          {hairStyle === "headscarf" && (
            <path d={`M ${-headRx - 4} 20 C ${-headRx - 8} -42, -32 -68, 0 -68 C 32 -68, ${headRx + 8} -42, ${headRx + 4} 20 Z`} fill="#2C2521" stroke={INK} strokeWidth="2.8" />
          )}
          {hairStyle === "khan_mo_qua" && (
            // Authentic Northern Vietnamese Khăn Mỏ Quạ (crow-beak triangular headscarf wrapping head & cheeks!)
            <path
              d={`M ${-headRx - 10} 42 C ${-headRx - 12} -34, -36 -74, 0 -76 C 36 -74, ${headRx + 12} -34, ${headRx + 10} 42 L ${headRx - 6} 54 L ${-headRx + 6} 54 Z`}
              fill="#26211F"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          )}
          {hairStyle === "messy_bob" && (
            <path
              d={`M ${-headRx - 8} -4 C ${-headRx - 18} -52, -36 -74, 0 -74 C 36 -74, ${headRx + 18} -52, ${headRx + 8} -4 C ${headRx + 18} 24, ${headRx + 2} 42, ${headRx - 16} 30 L ${-headRx + 16} 30 C ${-headRx - 2} 42, ${-headRx - 18} 24, ${-headRx - 8} -4 Z`}
              fill="#2C2420"
              stroke={INK}
              strokeWidth="3"
            />
          )}
          {hairStyle === "bun_tight" && (
            <g>
              <circle cx={-headRx + 4} cy="-26" r="20" fill="#423C39" stroke={INK} strokeWidth="2.8" />
              <line x1={-headRx - 14} y1="-36" x2={-headRx + 24} y2="-16" stroke="#E5A93B" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
          {hairStyle === "elegant_turban" && (
            // Flowing glossy feminine back hair cascading past shoulders + golden hairpin!
            <g>
              <path
                d={`M ${-headRx - 10} 48 C ${-headRx - 14} -36, -34 -72, 0 -72 C 34 -72, ${headRx + 14} -36, ${headRx + 10} 48 Q ${headRx} 66 ${headRx - 16} 56 L ${-headRx + 16} 56 Q ${-headRx} 66 ${-headRx - 10} 48 Z`}
                fill="#221C1A"
                stroke={INK}
                strokeWidth="2.8"
              />
              <circle cx={headRx - 2} cy="-38" r="14" fill="#221C1A" stroke={INK} strokeWidth="2.6" />
              <line x1={headRx - 14} y1="-48" x2={headRx + 20} y2="-28" stroke="#F4C95D" strokeWidth="4" strokeLinecap="round" />
              <circle cx={headRx + 20} cy="-28" r="4.5" fill="#E11D48" stroke={INK} strokeWidth="1.6" />
            </g>
          )}

          {/* Off-register soft peach skin fill */}
          <path
            d={`M ${-headRx} 4 C ${-headRx - 2} -40, ${-headRx * 0.62} ${-headRy - 4}, 0 ${-headRy - 4} C ${headRx * 0.62} ${-headRy - 4}, ${headRx + 2} -40, ${headRx} 4 C ${headRx - 4} ${headRy - 10}, ${headRx * 0.52} ${headRy + 4}, 0 ${headRy + 4} C ${-headRx * 0.52} ${headRy + 4}, ${-headRx + 4} ${headRy - 10}, ${-headRx} 4 Z`}
            transform="translate(2.5, 2)"
            fill={skinColor}
          />
          {/* Crisp Style-3 delicate face outline + whisper double contour */}
          <path
            d={`M ${-headRx} 4 C ${-headRx - 2} -40, ${-headRx * 0.62} ${-headRy - 4}, 0 ${-headRy - 4} C ${headRx * 0.62} ${-headRy - 4}, ${headRx + 2} -40, ${headRx} 4 C ${headRx - 4} ${headRy - 10}, ${headRx * 0.52} ${headRy + 4}, 0 ${headRy + 4} C ${-headRx * 0.52} ${headRy + 4}, ${-headRx + 4} ${headRy - 10}, ${-headRx} 4 Z`}
            fill="none"
            stroke={INK}
            strokeWidth="3.2"
          />
          <path
            d={`M ${-headRx + 1} 2 C ${-headRx} -39, ${-headRx * 0.6} ${-headRy - 3}, 1 ${-headRy - 3} C ${headRx * 0.62} ${-headRy - 3}, ${headRx + 1} -39, ${headRx - 1} 2`}
            fill="none"
            stroke={INK}
            strokeWidth="1.1"
            opacity="0.34"
          />

          {/* Earrings */}
          {hasAcc("earrings") && (
            <g fill="#F2C14E" stroke={INK} strokeWidth="2">
              <circle cx={-headRx - 2} cy="12" r="5" />
              <circle cx={headRx + 2} cy="12" r="5" />
            </g>
          )}

          {/* Soft Crayon Rosy Cheeks */}
          {hasAcc("rosy_cheeks") && (
            <g fill="#F2968C" opacity="0.65">
              <ellipse cx={-headRx * 0.56} cy="16" rx="11" ry="6" />
              <ellipse cx={headRx * 0.56} cy="16" rx="11" ry="6" />
            </g>
          )}

          {/* Cheek Scars (Chí Phèo) */}
          {hasAcc("scar") && (
            <g stroke="#B8293D" strokeWidth="2.6" strokeLinecap="round">
              <path d="M -38 2 L -22 14 M -26 0 L -36 14" />
              <path d="M 22 2 L 38 14 M 36 0 L 26 14" />
            </g>
          )}

          {/* Gentle Wrinkles */}
          {hasAcc("wrinkles") && (
            <g stroke={INK} strokeWidth="1.6" opacity="0.45" strokeLinecap="round">
              <path d="M -14 -26 L 14 -26 M -10 -20 L 10 -20" />
            </g>
          )}

          {/* 14 Character Hair & Headwear Styles (Style 3 crispness + Style 4 uniqueness!) */}
          {hairStyle === "scholar_cap" && (
            <path d="M -44 -28 Q 0 -68 44 -28 L 38 -56 Q 0 -74 -38 -56 Z" fill="#2A2420" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          )}
          {hairStyle === "topknot" && (
            <g>
              <circle cx="0" cy="-66" r="16" fill="#2A2420" stroke={INK} strokeWidth="2.8" />
              <line x1="-26" y1="-66" x2="26" y2="-66" stroke="#F2BE42" strokeWidth="4.4" strokeLinecap="round" />
              <path d={`M ${-headRx} -8 C ${-headRx + 2} -46, -26 -58, 0 -58 C 26 -58, ${headRx - 2} -46, ${headRx} -8 C 34 -30, 14 -34, 0 -22 C -14 -34, -34 -30, ${-headRx} -8 Z`} fill="#2A2420" stroke={INK} strokeWidth="2.6" />
            </g>
          )}
          {hairStyle === "headband" && (
            <g>
              <path d={`M ${-headRx} -10 C ${-headRx + 4} -48, -24 -58, 0 -58 C 24 -58, ${headRx - 4} -48, ${headRx} -10 C 30 -32, -30 -32, ${-headRx} -10 Z`} fill="#2A2420" stroke={INK} strokeWidth="2.6" />
              <path d={`M ${-headRx + 3} -22 Q 0 -30 ${headRx - 3} -22`} fill="none" stroke="#FAF2DF" strokeWidth="6.5" strokeLinecap="round" />
            </g>
          )}
          {hairStyle === "headscarf" && (
            <path d={`M ${-headRx - 2} -14 Q 0 -66 ${headRx + 2} -14 Q 0 -28 ${-headRx - 2} -14 Z`} fill="#2A2420" stroke={INK} strokeWidth="2.8" />
          )}
          {hairStyle === "khan_mo_qua" && (
            // Iconic Northern Vietnamese Khăn Mỏ Quạ triangular brow peak + grey hair wisps
            <g>
              <path
                d={`M ${-headRx - 4} -8 Q -24 -56 0 -62 Q 24 -56 ${headRx + 4} -8 Q 22 -32 0 -18 Q -22 -32 ${-headRx - 4} -8 Z`}
                fill="#26211F"
                stroke={INK}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path d="M -26 -24 Q -14 -20 -6 -22 M 6 -22 Q 14 -20 26 -24" fill="none" stroke="#C8C2B8" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          {hairStyle === "khan_xep" && (
            // Classic feudal landlord pleated black Khăn Xếp turban (Bá Kiến / Đội Tảo!)
            <g>
              <path d={`M ${-headRx + 2} -16 C ${-headRx + 4} -58, -26 -68, 0 -68 C 26 -68, ${headRx - 4} -58, ${headRx - 2} -16 Q 0 -30 ${-headRx + 2} -16 Z`} fill="#221E20" stroke={INK} strokeWidth="2.8" />
              <path d={`M ${-headRx + 8} -28 Q 0 -40 ${headRx - 8} -28 M ${-headRx + 14} -40 Q 0 -52 ${headRx - 14} -40`} fill="none" stroke="#575259" strokeWidth="2.2" />
            </g>
          )}
          {hairStyle === "bald" && (
            // Specular shine on Chí Phèo's shaved bald head
            <path d="M -20 -42 Q -6 -48 10 -44" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
          )}
          {hairStyle === "messy_bob" && (
            <path d={`M ${-headRx} -12 Q -26 -42 0 -20 Q 26 -42 ${headRx} -12 Q 28 -60 -28 -60 Z`} fill="#2C2420" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          )}
          {hairStyle === "bun_tight" && (
            <path d={`M ${-headRx + 1} -16 Q 0 -58 ${headRx - 1} -16 Q 0 -32 ${-headRx + 1} -16 Z`} fill="#4E4844" stroke={INK} strokeWidth="2.8" />
          )}
          {hairStyle === "elegant_turban" && (
            // Graceful red-gold Khăn Vấn + soft framing side hair locks (tóc mai) — unmistakably FEMININE!
            <g>
              <path d={`M ${-headRx - 2} -14 Q 0 -64 ${headRx + 2} -14 Q 0 -30 ${-headRx - 2} -14 Z`} fill="#A6264B" stroke={INK} strokeWidth="2.8" />
              <path d={`M ${-headRx + 8} -28 Q 0 -44 ${headRx - 8} -28`} fill="none" stroke="#F4C95D" strokeWidth="3.6" />
              <path d={`M ${-headRx + 2} -12 Q ${-headRx + 8} 8 ${-headRx + 2} 22 M ${headRx - 2} -12 Q ${headRx - 8} 8 ${headRx - 2} 22`} fill="none" stroke="#221C1A" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          )}
          {hairStyle === "crown" && (
            <g>
              <rect x="-52" y="-58" width="104" height="13" rx="4" fill="#2A2420" stroke={INK} strokeWidth="2.6" />
              <rect x="-32" y="-46" width="64" height="20" fill="#F0B938" stroke={INK} strokeWidth="2.6" />
              {[-36, -18, 0, 18, 36].map((bx) => (
                <line key={bx} x1={bx} y1="-44" x2={bx} y2="-24" stroke="#F0B938" strokeWidth="2.4" strokeDasharray="3 3" />
              ))}
            </g>
          )}
          {hairStyle === "young_crown" && (
            <g>
              <path d="M -42 -22 Q 0 -54 42 -22 Z" fill="#2A2420" stroke={INK} strokeWidth="2.6" />
              <path d="M -22 -36 L -12 -60 L 0 -46 L 12 -60 L 22 -36 Z" fill="#F2C14E" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            </g>
          )}
          {hairStyle === "warrior_cap" && (
            <g>
              <path d="M -46 -22 Q 0 -72 46 -22 Z" fill="#2E2824" stroke={INK} strokeWidth="2.8" />
              <rect x="-48" y="-28" width="96" height="10" rx="3" fill="#E5AE3A" stroke={INK} strokeWidth="2.4" />
              <circle cx="0" cy="-44" r="8" fill="#C43C32" stroke={INK} strokeWidth="2.2" />
            </g>
          )}
          {hairStyle === "helmet" && (
            <path d="M -48 -22 Q 0 -74 48 -22 Z" fill={role === "general" ? "#D69E36" : "#666E78"} stroke={INK} strokeWidth="2.8" />
          )}
          {hairStyle === "conical_hat" && (
            <polygon points="-72,-18 0,-76 72,-18" fill="#EED9A4" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          )}
          {hairStyle === "grey_thin" && (
            <path d="M -42 -26 Q 0 -52 42 -26" fill="none" stroke="#BDB6AA" strokeWidth="8.5" strokeLinecap="round" />
          )}

          {/* Expressive Eyebrows */}
          {mood === "angry" || mood === "determined" ? (
            <path d="M -30 -16 L -10 -10 M 30 -16 L 10 -10" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          ) : mood === "sad" || mood === "ashamed" ? (
            <path d="M -30 -10 L -10 -16 M 30 -10 L 10 -16" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          ) : mood === "shocked" ? (
            <path d="M -28 -22 Q -18 -29 -8 -22 M 8 -22 Q 18 -29 28 -22" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          ) : (
            <path d="M -28 -15 Q -18 -21 -8 -15 M 8 -15 Q 18 -21 28 -15" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}

          {/* EXPRESSIVE @VuiVe × BullHost EYES! (Blind trait overrides with closed sightless eyelids!) */}
          {hasAcc("blind") ? (
            // Quiet closed sightless eyelids (Bà góa mù — NEVER open sparkly eyes!)
            <g>
              <path d="M -29 2 Q -18 9 -7 2" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 7 2 Q 18 9 29 2" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M -24 6 L -26 10 M -18 7 L -18 11 M 18 7 L 18 11 M 24 6 L 26 10" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
            </g>
          ) : mood === "ashamed" ? (
            // Downcast humiliated eyes + flushed cheeks
            <g>
              <ellipse cx={-headRx * 0.54} cy="15" rx="12" ry="6.5" fill="#E87A72" opacity="0.72" />
              <ellipse cx={headRx * 0.54} cy="15" rx="12" ry="6.5" fill="#E87A72" opacity="0.72" />
              <path d="M -28 3 Q -18 10 -8 3 M 8 3 Q 18 10 28 3" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          ) : blink ? (
            <path d="M -26 2 L -10 2 M 10 2 L 26 2" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          ) : mood === "happy" ? (
            <path d="M -28 4 Q -18 -9 -8 4 M 8 4 Q 18 -9 28 4" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          ) : mood === "shocked" || mood === "angry" ? (
            // Big expressive white @VuiVe cartoon eyes!
            <g>
              <ellipse cx="-18" cy="0" rx="13" ry="14" fill="#FFF" stroke={INK} strokeWidth="2.8" />
              <circle cx="-18" cy="0" r={mood === "shocked" ? 4.2 : 5.5} fill={INK} />
              <circle cx="-20" cy="-3" r="2" fill="#FFF" />
              <ellipse cx="18" cy="0" rx="13" ry="14" fill="#FFF" stroke={INK} strokeWidth="2.8" />
              <circle cx="18" cy="0" r={mood === "shocked" ? 4.2 : 5.5} fill={INK} />
              <circle cx="16" cy="-3" r="2" fill="#FFF" />
            </g>
          ) : (
            // Warm sparkly Bean-Chibi eyes with double highlight!
            <g>
              <circle cx="-18" cy="1" r="8.5" fill={INK} />
              <circle cx="-20.5" cy="-2" r="3.2" fill="#FFF" />
              <circle cx="-15" cy="4" r="1.5" fill="#FFF" />
              <circle cx="18" cy="1" r="8.5" fill={INK} />
              <circle cx="15.5" cy="-2" r="3.2" fill="#FFF" />
              <circle cx="21" cy="4" r="1.5" fill="#FFF" />
            </g>
          )}

          {/* Delicate Feminine Outer Eyelashes + Beauty Mark */}
          {hasAcc("lashes") && !hasAcc("blind") && (
            <g stroke={INK} strokeWidth="2.2" strokeLinecap="round">
              <path d="M -27 -2 L -33 -6 M -26 2 L -32 0" />
              <path d="M 27 -2 L 33 -6 M 26 2 L 32 0" />
            </g>
          )}
          {hasAcc("beauty_mark") && <circle cx="20" cy="21" r="2.2" fill={INK} />}

          {/* Round Glasses (Bà Cô / scholar variants) */}
          {hasAcc("glasses") && (
            <g fill="none" stroke={INK} strokeWidth="2.6">
              <circle cx="-18" cy="1" r="13" />
              <circle cx="18" cy="1" r="13" />
              <line x1="-5" y1="1" x2="5" y2="1" />
            </g>
          )}

          {/* Round Nose (Thị Nở) */}
          {hasAcc("round_nose") && (
            <ellipse cx="0" cy="12" rx="7.5" ry="5.5" fill="#E8B68E" stroke={INK} strokeWidth="2.2" />
          )}

          {/* Animated Tears when mood === "sad" */}
          {mood === "sad" && (
            <g>
              <path d={`M -18 ${12 + tearDrop} C -21 ${20 + tearDrop} -15 ${22 + tearDrop} -15 ${16 + tearDrop} Z`} fill="#77C9E8" stroke={INK} strokeWidth="1.6" opacity={1 - tearDrop / 34} />
              <path d={`M 18 ${8 + ((tearDrop + 14) % 30)} C 15 ${16 + ((tearDrop + 14) % 30)} 21 ${18 + ((tearDrop + 14) % 30)} 21 ${12 + ((tearDrop + 14) % 30)} Z`} fill="#77C9E8" stroke={INK} strokeWidth="1.6" opacity="0.88" />
            </g>
          )}

          {/* Expressive Mouth */}
          {hasAcc("thick_lips") ? (
            <g>
              <ellipse cx="0" cy="27" rx="13" ry="6.5" fill="#D4746E" stroke={INK} strokeWidth="2.4" />
              <line x1="-10" y1="27" x2="10" y2="27" stroke={INK} strokeWidth="2" />
            </g>
          ) : hasAcc("lipstick") ? (
            <g>
              <path d="M -11 24 Q -5 19 0 22 Q 5 19 11 24 Q 0 32 -11 24 Z" fill="#D43356" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            </g>
          ) : mood === "happy" ? (
            <g>
              <path d="M -15 20 Q 0 38 15 20 Z" fill="#D95B52" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M -10 21 L 10 21 L 8 26 L -8 26 Z" fill="#FFF" />
            </g>
          ) : mood === "angry" ? (
            <path d="M -15 22 Q 0 12 15 22 Q 0 34 -15 22 Z" fill="#8C2626" stroke={INK} strokeWidth="2.8" />
          ) : mood === "sad" || mood === "ashamed" ? (
            <path d="M -13 28 Q 0 18 13 28" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          ) : mood === "smirk" ? (
            <path d="M -12 22 Q 6 30 20 18" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          ) : mood === "shocked" ? (
            <ellipse cx="0" cy="26" rx="11" ry="13" fill="#7A2020" stroke={INK} strokeWidth="2.8" />
          ) : mood === "determined" ? (
            <line x1="-13" y1="24" x2="13" y2="24" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          ) : (
            <path d="M -11 22 Q 0 32 11 22" fill="none" stroke="#B8564D" strokeWidth="3" strokeLinecap="round" />
          )}

          {/* Beards */}
          {beard === "long_white" && (
            <path d="M -14 34 Q 0 76 14 34 Q 0 44 -14 34 Z" fill="#EFE8DA" stroke={INK} strokeWidth="2.4" />
          )}
          {beard === "goatee" && (
            <path d="M -9 34 Q 0 56 9 34 Z" fill="#5E5852" stroke={INK} strokeWidth="2.4" />
          )}
          {beard === "mustache" && (
            <path d="M -20 18 Q -9 11 0 18 Q 9 11 20 18" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          )}
          {beard === "full_dark" && (
            <path d="M -32 14 Q -26 48 0 54 Q 26 48 32 14 Q 16 36 0 36 Q -16 36 -32 14 Z" fill="#2A2420" stroke={INK} strokeWidth="2.6" />
          )}

          {/* Playful @VuiVe Comic FX Overlays (sweatdrop, lightbulb, ?!, heart, sparkles, anger_puff) */}
          {fx === "sweatdrop" && (
            <path
              d={`M ${headRx + 4} ${-24 + Math.sin(frame * 0.2) * 3} C ${headRx + 12} -10, ${headRx + 12} 0, ${headRx + 4} 2 C ${headRx - 4} 0, ${headRx - 4} -10, ${headRx + 4} -24 Z`}
              fill="#77C9E8"
              stroke={INK}
              strokeWidth="2.4"
            />
          )}
          {fx === "lightbulb" && (
            <g transform={`translate(${headRx + 12}, ${-52 + Math.sin(frame * 0.18) * 3})`}>
              <circle cx="0" cy="0" r="18" fill="#FFE066" stroke={INK} strokeWidth="2.6" />
              <rect x="-7" y="16" width="14" height="7" rx="2" fill="#6E6A63" stroke={INK} strokeWidth="2" />
              <path d="M -5 3 L -1 -5 L 3 1 L 6 -6" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {fx === "exclamation" && (
            <g transform={`translate(${headRx + 18}, ${-36 + Math.sin(frame * 0.25) * 3}) scale(${flipX ? -1 : 1}, 1)`}>
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#E3564B"
                stroke={INK}
                strokeWidth="1.2"
                fontSize="38"
                fontWeight="900"
              >
                ?!
              </text>
            </g>
          )}
          {fx === "heart" && (
            <path
              d="M 0 0 C -10 -12 -22 -4 -16 8 C -12 16 0 24 0 24 C 0 24 12 16 16 8 C 22 -4 10 -12 0 0 Z"
              transform={`translate(${headRx + 14}, ${-44 + Math.sin(frame * 0.16) * 4}) scale(0.9)`}
              fill="#F27A72"
              stroke={INK}
              strokeWidth="2.4"
            />
          )}
          {fx === "sparkles" && (
            <g stroke="#EBB334" strokeWidth="3.2" strokeLinecap="round" transform={`translate(${headRx + 10}, -46)`}>
              <line x1="0" y1="-10" x2="0" y2="10" /><line x1="-10" y1="0" x2="10" y2="0" />
              <line x1="20" y1="12" x2="20" y2="24" /><line x1="14" y1="18" x2="26" y2="18" />
            </g>
          )}
          {fx === "anger_puff" && (
            <g stroke="#D94238" strokeWidth="3.2" strokeLinecap="round" fill="none" transform={`translate(${headRx - 4}, -36)`}>
              <path d="M -10 -4 Q -4 -4 -4 -10 M 4 -10 Q 4 -4 10 -4 M -10 4 Q -4 4 -4 10 M 4 10 Q 4 4 10 4" />
            </g>
          )}
        </g>
      </g>

      {/* Clean small hand-inked character tag (auto-sized to name length) */}
      {label && (() => {
        const tagW = Math.max(118, label.length * 10.5 + 28);
        return (
          <g transform={`translate(0, ${-304 + breathe}) scale(${flipX ? -1 : 1}, 1)`}>
            <rect x={-tagW / 2} y="-15" width={tagW} height="27" rx="7" fill="#FFFDF6" stroke={INK} strokeWidth="2.4" />
            <text x="0" y="3" textAnchor="middle" fill={INK} fontSize="14.5" fontWeight="900">
              {label}
            </text>
          </g>
        );
      })()}
    </g>
  );
};

/**
 * 10 Animated Hand-Drawn Storytelling Props (Crisp Style 1+3 fineliner ink + off-register color!).
 */
export const DoodleProp: React.FC<{ spec: DoodlePropSpec; frame: number }> = ({ spec, frame }) => {
  const { id, x = 280, y = 460, scale = 1 } = spec;
  const steam = Math.sin(frame * 0.14) * 5.5;
  const bob = Math.sin(frame * 0.12) * 3;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {id === "porridge_bowl" && (
        <g transform={`translate(0, ${bob * 0.5})`}>
          <ellipse cx="0" cy="46" rx="88" ry="17" fill="#B5895C" stroke={INK} strokeWidth="2.8" />
          <path d="M -64 -6 L 64 -6 Q 56 44 0 44 Q -56 44 -64 -6 Z" fill="#FFFDF7" stroke={INK} strokeWidth="3.2" />
          <path d="M -48 12 Q 0 22 48 12" fill="none" stroke="#3B8286" strokeWidth="2.6" strokeDasharray="6 5" />
          <ellipse cx="0" cy="-6" rx="60" ry="15" fill="#FCF0D2" stroke={INK} strokeWidth="2.6" />
          {[-26, -6, 12, 28, -16, 20].map((ox, i) => (
            <ellipse key={i} cx={ox} cy={-6 + (i % 2 === 0 ? -3 : 4)} rx="6.5" ry="3.2" fill="#52945B" stroke={INK} strokeWidth="1.2" />
          ))}
          <path d={`M -24 -26 Q ${-34 + steam} -54 -18 -80`} fill="none" stroke="#E3655B" strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
          <path d={`M 0 -30 Q ${12 - steam} -64 -4 -96`} fill="none" stroke="#E3655B" strokeWidth="3" strokeLinecap="round" opacity="0.84" />
          <path d={`M 24 -26 Q ${34 + steam} -52 18 -76`} fill="none" stroke="#E3655B" strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
        </g>
      )}

      {id === "wine_jar" && (
        <g>
          <path d="M -24 -36 L 24 -36 L 34 32 Q 0 44 -34 32 Z" fill="#A06242" stroke={INK} strokeWidth="3" />
          <rect x="-16" y="-50" width="32" height="15" rx="4" fill="#7D4A30" stroke={INK} strokeWidth="2.6" />
          <polygon points="46,34 72,18 78,40 52,44" fill="#A5DBD0" stroke={INK} strokeWidth="2.4" />
        </g>
      )}

      {id === "silver_coin" && (
        <g transform={`translate(0, ${bob})`}>
          <circle cx="0" cy="0" r="32" fill="#EAECEF" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="0" r="23" fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="4 4" />
          <text x="0" y="6" textAnchor="middle" fill={INK} fontSize="16.5" fontWeight="900">5 HÀO</text>
        </g>
      )}

      {id === "prison_cart" && (
        <g>
          <rect x="-94" y="-108" width="188" height="122" fill="none" stroke={INK} strokeWidth="3.6" />
          {[-64, -22, 22, 64].map((bx) => (
            <rect key={bx} x={bx - 4.5} y="-108" width="9" height="122" fill="#8C6644" stroke={INK} strokeWidth="2.4" />
          ))}
          <rect x="-100" y="10" width="200" height="20" fill="#9E724C" stroke={INK} strokeWidth="3" />
          <circle cx="-60" cy="46" r="26" fill="#D4AA7B" stroke={INK} strokeWidth="3" />
          <circle cx="60" cy="46" r="26" fill="#D4AA7B" stroke={INK} strokeWidth="3" />
        </g>
      )}

      {id === "scroll_brush" && (
        <g transform={`rotate(${Math.sin(frame * 0.08) * 3})`}>
          <rect x="-76" y="-32" width="152" height="64" rx="6" fill="#FFF7DF" stroke={INK} strokeWidth="3" />
          <rect x="-88" y="-40" width="13" height="80" rx="4" fill="#9E6E46" stroke={INK} strokeWidth="2.6" />
          <rect x="75" y="-40" width="13" height="80" rx="4" fill="#9E6E46" stroke={INK} strokeWidth="2.6" />
          <path d="M -50 -10 L 46 -10 M -50 6 L 34 6 M -50 20 L 52 20" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
        </g>
      )}

      {id === "book_open" && (
        <g>
          <path d="M -92 -34 Q -44 -46 0 -28 Q 44 -46 92 -34 L 92 42 Q 44 30 0 48 Q -44 30 -92 42 Z" fill="#FFFDF6" stroke={INK} strokeWidth="3" />
          <line x1="0" y1="-28" x2="0" y2="48" stroke={INK} strokeWidth="2.6" />
          <path d="M -68 -8 L -18 -4 M -68 10 L -22 14 M 18 -4 L 68 -8 M 18 14 L 64 10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.52" />
        </g>
      )}

      {id === "bamboo_fan" && (
        <g transform={`rotate(${Math.sin(frame * 0.18) * 10})`}>
          <path d="M 0 26 L -54 -34 Q 0 -68 54 -34 Z" fill="#FFF7DF" stroke={INK} strokeWidth="3" />
          <path d="M 0 26 L -26 -42 M 0 26 L 0 -50 M 0 26 L 26 -42" stroke={INK} strokeWidth="1.8" opacity="0.52" />
        </g>
      )}

      {id === "sword_blade" && (
        <g transform={`rotate(${-18 + bob * 0.8})`}>
          <polygon points="-7,22 7,22 4,-92 -4,-92" fill="#D5DCE2" stroke={INK} strokeWidth="2.8" />
          <rect x="-22" y="18" width="44" height="9" rx="3" fill="#E5AE3A" stroke={INK} strokeWidth="2.4" />
          <rect x="-6" y="27" width="12" height="30" rx="3" fill="#6E4A36" stroke={INK} strokeWidth="2.4" />
        </g>
      )}

      {id === "wooden_bars" && (
        <g>
          {[-120, -40, 40, 120].map((bx) => (
            <rect key={bx} x={bx - 7} y="-145" width="14" height="365" fill="#8C6644" stroke={INK} strokeWidth="2.8" />
          ))}
          <rect x="-155" y="96" width="310" height="20" fill="#7A5739" stroke={INK} strokeWidth="2.8" />
        </g>
      )}

      {id === "walking_cane" && (
        <g transform="rotate(14)">
          <path d="M 0 -92 C 0 -114, 24 -114, 24 -92" fill="none" stroke="#8C5B32" strokeWidth="9" strokeLinecap="round" />
          <path d="M 0 -92 C 0 -114, 24 -114, 24 -92" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="-4.5" y="-92" width="9" height="196" rx="4" fill="#B5804A" stroke={INK} strokeWidth="2.6" />
          {[-48, -6, 36, 78].map((ny) => (
            <line key={ny} x1="-4.5" y1={ny} x2="4.5" y2={ny} stroke={INK} strokeWidth="2.2" />
          ))}
        </g>
      )}

      {id === "imperial_seal" && (
        <g transform="rotate(-6)">
          <rect x="-36" y="-36" width="72" height="72" rx="8" fill="#B83B2E" stroke={INK} strokeWidth="2.8" />
          <rect x="-28" y="-28" width="56" height="56" rx="4" fill="none" stroke="#FAF2E1" strokeWidth="2.2" />
          <text x="0" y="6" textAnchor="middle" fill="#FAF2E1" fontSize="16" fontWeight="900">CHÍNH SỬ</text>
        </g>
      )}
    </g>
  );
};
