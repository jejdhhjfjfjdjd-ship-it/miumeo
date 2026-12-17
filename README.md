# 📐 Công Thức 9→12 — Hub học tập

Web hub **công thức + bài giảng YouTube + đề thi + lấy gốc** cho 3 môn **Toán – Ngữ văn – Tiếng Anh**, khối **9→12**. Kèm **trang admin** để thêm/sửa/xoá nội dung.

- Node thuần, **0 dependency** — không cần `npm install`
- Dữ liệu lưu **file JSON** (dễ backup, dễ chuyển)
- Có sẵn kho công thức + video + đề + lấy gốc mẫu, bấm 1 nút là nạp

---

## 🚀 Chạy local

```bash
cd edu-formula-web
ADMIN_PIN=123456 node server.js
# mở http://localhost:3000  →  admin tại /admin
```

Biến môi trường (xem `.env.example`):

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `PORT` | Cổng | `3000` |
| `ADMIN_PIN` | PIN vào `/admin` — **đổi ngay khi deploy** | `2026` |
| `APP_SECRET` | Chuỗi ký token (đặt ngẫu nhiên) | suy từ PIN |
| `DATA_DIR` | Nơi lưu `db.json` | `./data` |

---

## 🗂️ Tính năng

### Trang chủ `/`
- **Công thức** — lọc theo **khối (9-12)** + **môn** + ô tìm kiếm; thẻ công thức thu gọn/mở rộng
- **Bài giảng** — video YouTube nhúng thẳng, lọc theo môn/khối
- **Đề thi** — danh sách đề kèm link tải file
- **Lấy gốc** — mục riêng cho 3 môn, chia chủ đề nền tảng
- Giao diện **dark-glass**, responsive

### Admin `/admin`
- Đăng nhập bằng **PIN** (lưu dạng hash scrypt, không lưu PIN thô)
- **Thêm / sửa / xoá** công thức, video, đề, lấy gốc
- **Settings** — tên site, tagline, kênh YouTube, liên hệ
- **Nạp dữ liệu mẫu** (merge giữ dữ liệu cũ, hoặc reset)
- **Log** thao tác gần đây
- Xem nhanh số lượng từng loại nội dung

---

## 🔌 API

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/health` | kiểm tra sống |
| GET | `/api/public/settings` | cấu hình site |
| GET | `/api/public/formulas` | `?grade=&subject=&q=` |
| GET | `/api/public/videos` | `?grade=&subject=&q=` |
| GET | `/api/public/exams` | `?grade=&subject=&q=` |
| GET | `/api/public/foundations` | `?subject=&q=` |
| POST | `/api/admin/login` | `{pin}` → token |
| GET | `/api/admin/overview` | thống kê + log |
| POST/PUT/DELETE | `/api/admin/{formulas,videos,exams,foundations}` | CRUD |
| POST | `/api/admin/settings` | cập nhật cấu hình |
| POST | `/api/admin/seed` | `{mode:"merge"\|"reset"}` |

Tất cả endpoint admin cần header `Authorization: Bearer <token>`.

---

## ☁️ Deploy

### Render (có `render.yaml` sẵn)
1. Đẩy thư mục lên GitHub
2. Render → *New → Blueprint* (đọc `render.yaml`) hoặc *Web Service*
3. Start: `node server.js` — Env: `ADMIN_PIN`, `DATA_DIR=/var/data`
4. ⚠️ **Gắn Persistent Disk** mount `/var/data` — không gắn là mất dữ liệu mỗi lần deploy

### Railway
- Env: `ADMIN_PIN`, `DATA_DIR=/data` — gắn **Volume** mount `/data`

### Vercel (serverless + Redis REST)

Vercel không có ổ cứng bền — dữ liệu phải nằm ở **Upstash Redis** hoặc **Vercel KV**.

1. Tạo Redis miễn phí: Upstash → copy `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
2. Đẩy thư mục lên GitHub → Vercel *Import Project* → framework: **Other**
3. Thêm Environment Variables:
   - `ADMIN_PIN` — mã PIN quản trị (đổi ngay, đừng để `2026`)
   - `AUTH_SECRET` — chuỗi ngẫu nhiên dài
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
4. Deploy → vào `/admin` → nhập PIN → bấm **Nạp dữ liệu mẫu**

> ⚠️ Không đặt Redis = dữ liệu chỉ sống trong 1 instance, mất khi function cold-start. `vercel.json` đã rewrite toàn bộ vào `api/index.js`; `server.js` tự bỏ `listen()` khi `VERCEL=1`.

### Docker / VPS
```bash
docker build -t edu-hub .
docker run -d -p 3000:3000 -v edu-data:/data -e ADMIN_PIN=123456 edu-hub
# hoặc pm2 + nginx + SSL
```

---

## 🧪 Test

```bash
node tests/smoke.mjs    # 25 bước end-to-end
```

---

## 📁 Cấu trúc

```
edu-formula-web/
├─ server.js              # HTTP thuần Node, routing, API
├─ lib/
│  ├─ db.js               # JSON store, ghi atomic, debounce
│  ├─ auth.js             # token HMAC + hash PIN scrypt
│  └─ seed.js             # dữ liệu mẫu 9→12 (Toán/Văn/Anh)
├─ public/
│  ├─ index.html + app.js # trang chủ
│  ├─ admin.html + admin.js
│  ├─ style.css, shared.js, 404.html
├─ tests/smoke.mjs
├─ Dockerfile, render.yaml, Procfile
└─ .env.example
```
