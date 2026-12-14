#!/usr/bin/env python3
"""Chuyển các beat bản đồ schema cũ (x/y, zoomTarget) sang schema v5 (lon/lat, center, scale).

Chạy 1 lần:  python pipeline/fix_map_schema.py
Toạ độ là GẦN ĐÚNG, dùng để minh hoạ. Hãy đối chiếu với nguồn trước khi đăng.
"""
from __future__ import annotations
import json
from ep_paths import resolve_episode_dir
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def pin(label, lon, lat, tag=None, danger=False):
    p = {"label": label, "lon": lon, "lat": lat}
    if tag: p["tag"] = tag
    if danger: p["isDanger"] = True
    return p

def route(frm, via, to, label, color, dashed=False):
    return {"from": frm, "via": via, "to": to, "label": label, "color": color, "dashed": dashed}

AMBER, RED, INK = "#D97706", "#DC2626", "#44403C"

GG_S01 = {
  "b01": {"projection": "mercator", "regionTitle": "EGYPT–SUDAN BORDER ANOMALY", "subtitle": "NORTHEAST AFRICA INTEL MAP",
          "fromCenter": [30.0, 27.0], "center": [34.0, 22.8], "fromScale": 900, "scale": 1700,
          "highlightIsoCodes": ["818", "729"],
          "pins": [pin("Cairo (Egypt)", 31.24, 30.04, "NORTH"),
                   pin("Bir Tawil", 33.74, 21.87, "2,060 KM² · UNCLAIMED", True),
                   pin("Hala'ib Triangle", 36.60, 22.20, "20,580 KM² · DISPUTED", True),
                   pin("Khartoum (Sudan)", 32.56, 15.50, "SOUTH")],
          "routes": [route([29.0, 22.0], [34.0, 22.0], [38.5, 22.0], "22nd Parallel", INK, True)]},
  "b04": {"projection": "mercator", "regionTitle": "THE 1899 POLITICAL BORDER (22°N)", "subtitle": "MAP ZOOM · STRAIGHT-LINE TREATY",
          "fromCenter": [34.0, 22.8], "center": [34.8, 22.0], "fromScale": 2100, "scale": 6500,
          "highlightIsoCodes": ["818"],
          "pins": [pin("Hala'ib → Egypt", 36.40, 22.35, "1899 ALLOCATION"),
                   pin("Bir Tawil → Sudan", 33.74, 21.55, "1899 ALLOCATION", True)],
          "routes": [route([30.9, 22.0], [34.8, 22.0], [38.6, 22.0], "1899 Border (22°N)", AMBER)]},
  "b06": {"projection": "mercator", "regionTitle": "THE 1902 ADMINISTRATIVE REDRAW", "subtitle": "MAP ZOOM · OVERLAPPING CLAIMS",
          "fromCenter": [34.8, 22.0], "center": [34.8, 22.3], "fromScale": 6500, "scale": 6500,
          "highlightIsoCodes": ["818", "729"],
          "pins": [pin("Bir Tawil → Egypt", 33.74, 21.45, "1902 REDRAW", True),
                   pin("Hala'ib → Sudan", 36.40, 22.75, "1902 REDRAW", True)],
          "routes": [route([31.6, 22.0], [32.4, 22.0], [33.2, 22.0], "1902 line", RED),
                     route([33.2, 22.0], [33.65, 20.4], [34.1, 22.0], "1902 Dip (Bir Tawil)", RED),
                     route([34.1, 22.0], [35.65, 24.3], [37.2, 22.0], "1902 Peak (Hala'ib)", RED, True)]},
  "b11": {"projection": "mercator", "regionTitle": "ATLAS & ASH · GEOPOLITICAL INTEL", "subtitle": "SUBSCRIBE FOR WEEKLY CARTOGRAPHY",
          "fromCenter": [34.0, 22.0], "center": [45.5, 24.0], "fromScale": 4000, "scale": 1700,
          "pins": [pin("Bir Tawil", 33.74, 21.87, "UNCLAIMED", True), pin("Strait of Hormuz", 56.25, 26.57, "NEXT EPISODE")],
          "routes": [route([33.74, 21.87], [45.0, 27.5], [56.25, 26.57], "Next: GG-S02", AMBER, True)]},
}

# Bạch Đằng 938: toạ độ gần đúng khu vực cửa sông Bạch Đằng (Quảng Ninh / Hải Phòng)
VH_S01 = {
  "b01": {"projection": "vietnam", "regionTitle": "CHIẾN TRƯỜNG CỬA SÔNG BẠCH ĐẰNG (938)", "subtitle": "HƯỚNG TIẾN CÔNG THỦY QUÂN NAM HÁN",
          "fromCenter": [106.0, 20.9], "center": [106.75, 21.0], "fromScale": 9000, "scale": 22000,
          "highlightIsoCodes": ["704"], "showVietnamIslands": False,
          "pins": [pin("Hải Môn (Vua Nam Hán)", 107.35, 20.85, "TIẾP ỨNG"),
                   pin("Bạch Đằng (Bãi cọc)", 106.80, 20.93, "938", True),
                   pin("Cổ Loa", 105.88, 21.11, "ĐẠI BẢN DOANH")],
          "routes": [route([107.35, 20.85], [107.05, 20.88], [106.80, 20.93], "2 vạn quân Hoằng Tháo", "#991B1B")]},
  "b05": {"projection": "vietnam", "regionTitle": "PHA 1: NHỬ ĐỊCH LÚC TRIỀU CƯỜNG", "subtitle": "THUYỀN NHẸ ĐẠI VIỆT KÉO ĐỊCH VÀO SÂU TRONG SÔNG",
          "fromCenter": [106.75, 21.0], "center": [106.75, 20.98], "fromScale": 22000, "scale": 26000,
          "highlightIsoCodes": ["704"],
          "pins": [pin("Cửa biển Bạch Đằng", 106.98, 20.85, "TRIỀU LÊN"),
                   pin("Bãi cọc ngầm", 106.80, 20.93, "NGẬP SÂU", True),
                   pin("Thượng lưu (Phục binh)", 106.62, 21.02, "NGÔ QUYỀN")],
          "routes": [route([106.98, 20.85], [106.80, 20.93], [106.65, 21.00], "Hoằng Tháo đuổi theo", "#991B1B"),
                     route([106.88, 20.89], [106.74, 20.97], [106.62, 21.02], "Thuyền nhẹ giả thua", AMBER, True)]},
  "b07": {"projection": "vietnam", "regionTitle": "PHA 2: TỔNG PHẢN CÔNG LÚC TRIỀU RÚT", "subtitle": "DÒNG NƯỚC RÚT XIẾT ĐẨY THUYỀN ĐỊCH VÀO BÃI CỌC",
          "fromCenter": [106.75, 20.98], "center": [106.78, 20.96], "fromScale": 26000, "scale": 28000,
          "highlightIsoCodes": ["704"],
          "pins": [pin("Chủ lực Ngô Quyền", 106.62, 21.02, "XUÔI DÒNG"),
                   pin("Bãi cọc nhô lên", 106.80, 20.93, "SẬP BẪY", True),
                   pin("Đường ra biển bị khóa", 106.98, 20.85, "VỠ TRẬN", True)],
          "routes": [route([106.62, 21.02], [106.71, 20.97], [106.80, 20.93], "Phản công xuôi dòng", AMBER),
                     route([106.70, 21.08], [106.76, 21.00], [106.80, 20.93], "Phục binh bờ Bắc", "#F59E0B", True)]},
}

def patch(slug: str, fixes: dict) -> None:
    p = resolve_episode_dir(slug) / "episode.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    n = 0
    for b in d["beats"]:
        if b["id"] in fixes:
            b["visualProps"] = fixes[b["id"]]; n += 1
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{slug}: cập nhật {n}/{len(fixes)} beat")

if __name__ == "__main__":
    patch("gg-s01-bir-tawil-land-nobody-wants", GG_S01)
    patch("vh-s01-tran-bach-dang-938-bua-toan-thuy-trieu", VH_S01)
