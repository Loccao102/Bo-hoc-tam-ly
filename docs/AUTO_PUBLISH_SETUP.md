# Hướng dẫn cấu hình Tự Đăng 1 Lần (0đ/tháng) — YouTube & Facebook Reels

Hệ thống lưu toàn bộ khóa kết nối cục bộ trong `secrets/publish/` (đã nằm trong `.gitignore`, tuyệt đối không bao giờ đẩy lên GitHub). Chỉ cần thiết lập **1 lần duy nhất (~5–10 phút)**, sau đó bạn bấm nút **Đăng YT/FB** ngay trên Dashboard App cho bất kỳ tập nào đã render.

---

## 1. Cài thư viện Python cho YouTube (chạy 1 lần)

```powershell
pip install google-api-python-client google-auth-oauthlib google-auth-httplib2
```

*(Facebook Reels dùng thư viện `urllib` chuẩn của Python — không cần cài thêm gì!)*

---

## 2. Kết nối YouTube Data API v3 (Dùng chung 1 App cho cả 3 kênh)

1. Mở [Google Cloud Console](https://console.cloud.google.com/) → Tạo Project mới (vd: `MediaFactory-Publisher`).
2. Vào **APIs & Services → Library** → Tìm **YouTube Data API v3** → bấm **Enable**.
3. Vào **APIs & Services → OAuth consent screen**:
   - Chọn **External** → điền tên App & email của bạn.
   - Mục **Test users**: thêm các tài khoản Gmail quản lý kênh **Bò Học Tâm Lý**, **Loc Cao**, **MindBull**.
4. Vào **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Desktop app** → bấm **Create** → tải file `client_secret_*.json`.
5. Mở Dashboard App → bấm **Tự đăng YT/FB → Kết nối kênh** → dán nội dung file JSON đó vào ô YouTube rồi bấm **Lưu cấu hình kênh**.
6. Chọn lần lượt từng kênh (`Loc Cao`, `Bò Học Tâm Lý`, `MindBull`) và bấm **Đăng nhập YouTube** → chọn đúng kênh YouTube tương ứng trên trình duyệt là xong!

> **Lưu ý**: App mới chưa gửi Google xác minh sẽ đăng ở chế độ `Private` (hoặc bạn mở YouTube Studio đổi sang Public mất 1 giây). Khi cần đăng thẳng `Public` tự động, gửi yêu cầu Audit miễn phí trong Google Cloud Console (1 lần duy nhất).

---

## 3. Kết nối Facebook Fanpage Reels (Meta Graph API v21.0)

Hệ thống dùng luồng **Direct Binary Upload** (`rupload.facebook.com`) nên đẩy thẳng file `.mp4` từ máy tính lên Fanpage **không cần thuê server lưu video trung gian**.

1. Mở [Meta for Developers](https://developers.facebook.com/) → **My Apps → Create App** → chọn loại **Business** (hoặc *Other → Business*).
2. Mở [Graph API Explorer](https://developers.facebook.com/tools/explorer/):
   - Chọn App vừa tạo.
   - Thêm quyền: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`.
   - Bấm **Generate Access Token** → chọn các Fanpage của bạn (`Loc Cao`, `Bò Học Tâm Lý`, `MindBull`).
   - Gọi `GET /me/accounts` để lấy **`id`** (Page ID) và **`access_token`** (Page Access Token) cho từng Fanpage.
   - *(Mẹo dùng lâu dài không hết hạn)*: Mở [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/) → bấm **Extend Access Token** để đổi sang **Never-Expiring Page Token**.
3. Mở Dashboard App → bấm **Tự đăng YT/FB → Kết nối kênh** → chọn từng kênh, dán **Page ID** + **Page Access Token** → bấm **Lưu cấu hình kênh**.

---

## 4. Chạy thử bằng lệnh (hoặc bấm trực tiếp trên App)

```powershell
# Kiểm tra Dry-Run (không đăng thật) cho LC-01
python pipeline/publish_dispatcher.py --episode LC-01 --platforms youtube,facebook --dry-run

# Đăng thật + hẹn giờ 19:00 tối mai
python pipeline/publish_dispatcher.py --episode LC-01 --platforms youtube,facebook --publish-at "2026-12-11T19:00:00+07:00"
```
