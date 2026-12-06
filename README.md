# Media Factory — Multi-Machine Distributed Video Studio

Hệ thống sản xuất video khép kín, phân tán đa máy cho 3 kênh (**Bò Học Tâm Lý · VI**, **MindBull · EN**, **Loc Cao · VI**) — kết hợp **GitHub Monorepo + Supabase Realtime + Vercel Control Dashboard + Remotion Studio v3 + Google Drive**.

## Kiến trúc Tổng thể

- **GitHub (`Loccao102/Bo-hoc-tam-ly`)**: Lưu mã nguồn Remotion Studio v3, Audio Engine v3, 5 Skills, Research Packs, Script DSL `.md`, và ảnh tư liệu nhẹ đã duyệt bản quyền.
- **Supabase (Postgres + Realtime + Storage)**: Lưu kế hoạch **252 tập**, 13 Research Packs dùng chung VI↔EN, danh sách máy render (`worker_machines`), hàng đợi phân việc nguyên tử (`claim_next_render_job` dùng `FOR UPDATE SKIP LOCKED`), báo cáo QA và ảnh Contact Sheet preview.
- **Vercel (`apps/dashboard`)**: Dashboard Next.js theo dõi trực tiếp máy nào đang render tập nào (%, bước xử lý, ETA, logs), đẩy tập vào hàng đợi từ xa và duyệt QA trong 2 phút.
- **Google Drive**: Lưu toàn bộ MP4 nặng (`16:9`, `9:16` có nhạc/không nhạc), ảnh bìa, `.srt` và danh sách chương YouTube.

---

## 1. Cài đặt Supabase (5 phút — làm 1 lần)

1. Tạo project mới trên [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, dán và chạy toàn bộ file [`supabase/migrations/001_media_factory.sql`](supabase/migrations/001_media_factory.sql).
3. Chạy tiếp file [`supabase/seed_episodes.sql`](supabase/seed_episodes.sql) để nạp đủ **252 tập** và **13 Research Packs**.
4. Lấy `Project URL`, `anon public key`, và `service_role key` trong **Project Settings → API**.

## 2. Deploy Dashboard lên Vercel (2 phút)

1. Vào [vercel.com/new](https://vercel.com/new) → Import repo `Loccao102/Bo-hoc-tam-ly`.
2. Đặt **Root Directory** là `apps/dashboard`.
3. Thêm Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_GITHUB_REPO=https://github.com/Loccao102/Bo-hoc-tam-ly`
   - `NEXT_PUBLIC_DRIVE_ROOT_URL=https://drive.google.com/drive/folders/1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS`
4. Bấm **Deploy**.

## 3. Chạy Worker Render trên Máy 1, Máy 2, Máy N

Trên **mỗi máy PC/Laptop** tham gia render:

```powershell
git clone https://github.com/Loccao102/Bo-hoc-tam-ly.git
cd Bo-hoc-tam-ly

# Cài Remotion Studio
cd studio && npm install && cd ..

# Tạo file .env ở thư mục gốc (dựa theo .env.example)
copy .env.example .env
# Điền SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY

# Khởi động Worker (tự gửi heartbeat, tự git pull, tự khóa job không trùng máy khác!)
python worker/media_worker.py --machine-name "PC-Main" --concurrency 10
```

## 4. Chạy Render Cục bộ Nhanh (Không cần Supabase)

```powershell
# Dựng trọn bộ 16:9 + Derived Short 9:16 (Zero-re-TTS) + Cover 16:9/9:16 + SRT + QA Sheet
python pipeline/run_episode.py content/episodes/bhtl/bhtl-asch-v3.md --mode full_pipeline --concurrency 8
```

## Cấu trúc Thư mục

| Thư mục | Vai trò |
|---|---|
| `apps/dashboard/` | Next.js 15 Control Center deploy lên Vercel |
| `supabase/` | SQL Schema, Multi-Machine RPCs & 252-episode Seed |
| `studio/` | Remotion 4 Studio v3 (5 Shot Modes, 100% Data-Driven Documentary Scenes, High-CTR Covers) |
| `pipeline/` | Script DSL parser (`import_episode_dsl.py`), Audio Engine v3 (`audio_v3.py`), QA Gate (`qa_gate.py`), Unified Runner (`run_episode.py`) |
| `worker/` | Multi-machine daemon (`media_worker.py`) & Google Drive publisher (`drive_sync.py`) |
| `content/` | `backlog.json`, `content-ledger.jsonl`, `episodes/<channel>/*.md`, `research-packs/` |
| `skills/` | 5 Modular Antigravity Skills chuẩn hóa |
| `scripts/` | Công cụ đồng bộ Excel → Backlog JSON / Supabase (`seed_from_workbook.py`) |
