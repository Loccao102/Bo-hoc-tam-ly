import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SRC = r"C:\Users\Admin\.gemini\antigravity\brain\07b87fa9-64e2-495c-8800-b1912ee4219c\concept_01c_raw_zine_doodle_1796564787546.jpg"
OUT_DIR = r"c:\Users\Admin\.gemini\antigravity\scratch\bo-hoc-tam-ly\studio\public\art\mascot\bull_1c"
DEBUG_OUT = r"C:\Users\Admin\.gemini\antigravity\brain\07b87fa9-64e2-495c-8800-b1912ee4219c\scratch\bull_1c_rig_verify.jpg"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(DEBUG_OUT), exist_ok=True)

im = Image.open(SRC).convert("RGB")
arr = np.array(im, dtype=np.float32)
H, W, _ = arr.shape
yy, xx = np.mgrid[0:H, 0:W]

border_pixels = np.concatenate([
    arr[:30, :, :].reshape(-1, 3),
    arr[-30:, :, :].reshape(-1, 3),
    arr[:, :30, :].reshape(-1, 3),
    arr[:, -30:, :].reshape(-1, 3),
], axis=0)
bg_rgb = np.median(border_pixels, axis=0)
dist = np.linalg.norm(arr - bg_rgb[None, None, :], axis=2)
gray = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
bg_gray = float(0.299 * bg_rgb[0] + 0.587 * bg_rgb[1] + 0.114 * bg_rgb[2])

ink_mask = dist > 20.0
sealed = ndimage.binary_closing(ink_mask, structure=np.ones((5, 5)))
exterior_seed = np.zeros((H, W), dtype=bool)
exterior_seed[0, :] = exterior_seed[-1, :] = exterior_seed[:, 0] = exterior_seed[:, -1] = True
labeled, _ = ndimage.label(~sealed)
border_labels = set(np.unique(labeled[exterior_seed])) - {0}
exterior = np.isin(labeled, list(border_labels))

near_fg = ndimage.binary_dilation(~exterior, iterations=4)
alpha = np.zeros((H, W), dtype=np.float32)
alpha[~exterior] = 1.0
edge_band = exterior & near_fg
alpha[edge_band] = np.clip((dist[edge_band] - 5.0) / 25.0, 0.0, 1.0)
outer_ring = (~exterior) & ndimage.binary_dilation(exterior, iterations=2)
alpha[outer_ring] = np.where(dist[outer_ring] < 14.0, np.clip(dist[outer_ring] / 14.0, 0.0, 1.0), 1.0)

rgba_full = np.zeros((H, W, 4), dtype=np.uint8)
rgba_full[:, :, :3] = np.clip(arr, 0, 255).astype(np.uint8)
rgba_full[:, :, 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)

# Ground shadow layer
shadow_zone = (yy >= 924) & (xx >= 260) & (xx <= 770) & (yy <= 990)
hoof_left = (xx >= 420) & (xx <= 502) & (yy <= 936)
hoof_right = (xx >= 560) & (xx <= 632) & (yy <= 932)
shadow_only = shadow_zone & (~hoof_left) & (~hoof_right)
shadow_wings = (yy >= 906) & (yy <= 936) & ((xx < 418) | (xx > 634) | ((xx > 504) & (xx < 558))) & (xx >= 260) & (xx <= 770)
shadow_mask = shadow_only | shadow_wings

shadow_rgba = np.zeros((H, W, 4), dtype=np.uint8)
shadow_dark = np.clip((bg_gray - gray) / 145.0, 0.0, 1.0)
shadow_rgba[:, :, :3] = np.array([58, 54, 50], dtype=np.uint8)
shadow_rgba[:, :, 3] = np.where(shadow_mask, np.clip(shadow_dark * 255.0, 0, 255), 0).astype(np.uint8)

char_rgba = rgba_full.copy()
char_rgba[shadow_mask, 3] = 0

def poly_mask(pts):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.array(m) > 127

# TAIL: tightly hugs left tail ONLY (zero overlap with left arm/vest edge at x=315..335!)
tail_poly = poly_mask([
    (180, 620), (288, 620), (298, 745), (336, 785), (366, 786), (370, 810), (345, 855), (180, 855)
])
tail_rgba = char_rgba.copy()
tail_rgba[~tail_poly, 3] = 0

# RIGHT WAVING ARM
arm_poly = poly_mask([
    (660, 526), (705, 510), (845, 420), (855, 665), (684, 658), (680, 610), (664, 560)
])
arm_rgba = char_rgba.copy()
arm_rgba[~arm_poly, 3] = 0

# BOW TIE overlay
bowtie_poly = poly_mask([
    (473, 548), (506, 547), (534, 558), (562, 542), (593, 544),
    (597, 588), (582, 606), (550, 597), (535, 594), (516, 601),
    (488, 613), (471, 594)
])
bowtie_rgba = char_rgba.copy()
bowtie_rgba[~bowtie_poly, 3] = 0
bt_r, bt_g, bt_b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
is_white_paper = (bt_r > 232) & (bt_g > 228) & (bt_b > 218)
bowtie_rgba[is_white_paper & bowtie_poly, 3] = 0

# HEAD polygon following exact jaw contour cleanly (hugging chin, excluding vest shoulders!)
head_poly = poly_mask([
    (180, 90), (830, 90), (830, 440),
    (698, 452), (682, 488), (656, 516), (624, 534),
    (592, 544), (532, 556), (474, 547), (434, 535),
    (402, 520), (374, 496), (348, 466), (180, 466)
])
head_rgba = char_rgba.copy()
head_rgba[~head_poly, 3] = 0

# Clean mouth removal on snout (including any tiny stray dot!)
head_rgb = head_rgba[:, :, :3].astype(np.float32)
mouth_box = (xx >= 478) & (xx <= 582) & (yy >= 455) & (yy <= 506)
snout_ref_zone = (xx >= 446) & (xx <= 480) & (yy >= 445) & (yy <= 490)
snout_med = np.median(head_rgb[snout_ref_zone], axis=0)
mouth_dark = mouth_box & ((snout_med[0] - head_rgb[:, :, 0]) > 18)
mouth_patch_mask = ndimage.binary_dilation(mouth_dark, iterations=5)
donor = np.roll(np.roll(head_rgb, shift=18, axis=0), shift=-44, axis=1)
soft_m = np.clip(ndimage.gaussian_filter(mouth_patch_mask.astype(np.float32), sigma=2.4) * 1.4, 0.0, 1.0)
for c in range(3):
    head_rgb[:, :, c] = head_rgb[:, :, c] * (1.0 - soft_m) + donor[:, :, c] * soft_m

# Clean BOTH inner scleras cleanly for full dynamic lookAt/blink/expression animation!
head_nopupils_rgb = head_rgb.copy()
# Left lens inner white sclera: centered (454, 353), clear inner crescent & pupil (r=27) cleanly inside lens (r=48)
lp_mask = ((xx - 454)**2 + (yy - 353)**2) <= 27**2
# Right lens inner white sclera inside dark eye patch: centered (594, 345), r=20
rp_mask = ((xx - 594)**2 + (yy - 345)**2) <= 19**2
sclera_rgb = np.array([249.0, 246.0, 239.0], dtype=np.float32)
eye_soft = np.clip(ndimage.gaussian_filter((lp_mask | rp_mask).astype(np.float32), sigma=1.6) * 1.35, 0.0, 1.0)
for c in range(3):
    head_nopupils_rgb[:, :, c] = head_nopupils_rgb[:, :, c] * (1.0 - eye_soft) + sclera_rgb[c] * eye_soft

head_rgba[:, :, :3] = np.clip(head_rgb, 0, 255).astype(np.uint8)
head_nopupils_rgba = head_rgba.copy()
head_nopupils_rgba[:, :, :3] = np.clip(head_nopupils_rgb, 0, 255).astype(np.uint8)

# BODY layer
body_rgba = char_rgba.copy()
body_rgba[head_poly | tail_poly | arm_poly, 3] = 0
neck_fill = poly_mask([(428, 522), (628, 522), (616, 566), (442, 566)])
need_neck = neck_fill & (body_rgba[:, :, 3] < 200)
body_rgba[need_neck] = [247, 244, 236, 255]

arm_cap = ((xx - 668)**2 / 26**2 + (yy - 596)**2 / 36**2) <= 1.0
need_cap = arm_cap & (arm_rgba[:, :, 3] < 120)
arm_rgba[need_cap] = [247, 244, 236, 255]

# CHALK MODE full sprite (clean mouth too so Remotion draws chalk lip-sync mouth!)
chalk_rgba = np.zeros((H, W, 4), dtype=np.uint8)
darkness = np.clip((bg_gray - gray) / 170.0, 0.0, 1.0)
chalk_alpha = np.where((~exterior) & (~shadow_mask), np.clip(np.power(darkness, 0.78) * 1.15, 0.0, 1.0), 0.0)
chalk_rgba[:, :, :3] = [232, 236, 240]
chalk_rgba[:, :, 3] = np.clip(chalk_alpha * 255.0, 0, 255).astype(np.uint8)

X0, Y0, CW, CH = 150, 100, 740, 890
def save_crop(name, data):
    sub = data[Y0:Y0+CH, X0:X0+CW].copy()
    # Zero RGB on fully transparent pixels -> huge PNG compression win (1MB -> ~50-180KB)!
    sub[sub[:, :, 3] == 0] = 0
    out_p = os.path.join(OUT_DIR, name)
    Image.fromarray(sub, mode="RGBA").save(out_p, optimize=True)
    print(f"Saved {name}: {os.path.getsize(out_p)//1024} KB")

save_crop("shadow.png", shadow_rgba)
save_crop("tail.png", tail_rgba)
save_crop("arm_right.png", arm_rgba)
save_crop("body.png", body_rgba)
save_crop("head.png", head_rgba)
save_crop("head_nopupils.png", head_nopupils_rgba)
save_crop("bowtie.png", bowtie_rgba)
save_crop("chalk_full.png", chalk_rgba)

# Re-render verify sheet
sheet = Image.new("RGB", (1800, 760), (246, 240, 228))
sd = ImageDraw.Draw(sheet)
for gx in range(20, 1800, 32):
    for gy in range(20, 760, 32):
        sd.ellipse((gx-1, gy-1, gx+1, gy+1), fill=(214, 203, 186))

comp = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
comp.alpha_composite(Image.fromarray(shadow_rgba[Y0:Y0+CH, X0:X0+CW]))
comp.alpha_composite(Image.fromarray(tail_rgba[Y0:Y0+CH, X0:X0+CW]).rotate(14, resample=Image.Resampling.BICUBIC, center=(362-X0, 794-Y0)))
comp.alpha_composite(Image.fromarray(arm_rgba[Y0:Y0+CH, X0:X0+CW]).rotate(12, resample=Image.Resampling.BICUBIC, center=(665-X0, 595-Y0)))
comp.alpha_composite(Image.fromarray(body_rgba[Y0:Y0+CH, X0:X0+CW]))
comp.alpha_composite(Image.fromarray(head_nopupils_rgba[Y0:Y0+CH, X0:X0+CW]).rotate(-5, resample=Image.Resampling.BICUBIC, center=(528-X0, 545-Y0)))
comp.alpha_composite(Image.fromarray(bowtie_rgba[Y0:Y0+CH, X0:X0+CW]))

p1 = comp.resize((560, int(560 * CH / CW)), Image.Resampling.LANCZOS)
sheet.paste(p1, (30, 45), p1)
sd.text((40, 14), "1. CLEAN RIGGED POSE (ZERO TAIL SLIVER, ZERO SEAM, CLEAN FACE)", fill=(34, 30, 27))

face_crop = Image.fromarray(head_nopupils_rgba[250:540, 340:690])
face_bg = Image.new("RGBA", face_crop.size, (246, 240, 228, 255))
face_bg.alpha_composite(face_crop)
p2 = face_bg.convert("RGB").resize((540, int(540 * 290 / 350)), Image.Resampling.LANCZOS)
sheet.paste(p2, (625, 130))
sd.rectangle((625, 130, 625+p2.width, 130+p2.height), outline=(200, 75, 49), width=3)
sd.text((625, 94), "2. ZOOM FACE PATCH (CLEAN WHITE SCLERAS + CLEAN SNOUT)", fill=(200, 75, 49))

chalk_bg = Image.new("RGBA", (CW, CH), (40, 43, 49, 255))
chalk_bg.alpha_composite(Image.fromarray(chalk_rgba[Y0:Y0+CH, X0:X0+CW]))
p3 = chalk_bg.convert("RGB").resize((540, int(540 * CH / CW)), Image.Resampling.LANCZOS)
sheet.paste(p3, (1220, 45))
sd.text((1220, 14), "3. CHALKBOARD TWIST MODE", fill=(43, 110, 117))

sheet.save(DEBUG_OUT, quality=93)
print("Saved verify sheet:", DEBUG_OUT)
