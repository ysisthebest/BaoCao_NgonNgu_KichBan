# TechStore — Website Bán Đồ Công Nghệ Tích Hợp Trợ Lý AI

Đồ án nhóm sinh viên lớp **D18CNPM5** — Khoa Công nghệ Thông tin, **Trường Đại học Điện Lực (EPU)**:
- **Nguyễn Thanh Tịnh** (`23810310439`) — Trưởng nhóm
- **Ngô Xuân Trường** (`23810310345`) — Thành viên
- **Nguyễn Hoàng Việt** (`23810310438`) — Thành viên

---

## 1. Giới thiệu nhanh

**TechStore** là hệ thống web Full-Stack 3 tầng (**Nginx + Node.js/Express + PostgreSQL 16**) đóng gói hoàn chỉnh bằng **Docker Compose**, chạy mượt **100% offline** (toàn bộ 36 ảnh sản phẩm và banner đều đã lưu cục bộ trong `frontend/assets/`).

### Các tính năng nổi bật
- **Storefront Khách hàng (9 trang):**
  - Trang chủ có Banner khuyến mãi, quảng cáo nổi 2 bên, sticker nhận mã giảm giá `SETUP200K`, thanh tìm kiếm nhanh, dải danh mục ngang và sản phẩm nổi bật.
  - Tìm kiếm thông minh tiếng Việt không dấu (chịu lỗi gõ sai), gợi ý tức thì, tìm bằng **giọng nói (STT)** và quét chữ từ ảnh (**OCR**).
  - **Trợ lý AI Chatbot** tư vấn theo ngân sách (VD: *"Chuột dưới 3tr"*), so sánh sản phẩm, hỏi chính sách bảo hành/trả góp, tra cứu **mã giảm giá thật** từ CSDL và hỗ trợ đọc phản hồi bằng giọng nói (**TTS**).
  - Giỏ hàng + gợi ý mua kèm (**Cross-sell**), áp mã khuyến mãi (`TECH50K`, `SINHVIEN10`, `SETUP200K`), đặt hàng có **Transaction khóa tồn kho**, theo dõi đơn hàng, xem/in hóa đơn, lưu yêu thích và đánh giá sao.
- **Admin Dashboard (7 phân hệ, giao diện Dark Mode Adminator):**
  - Tổng quan KPI + **2 biểu đồ đường doanh thu SVG** (14 ngày & theo tháng), cảnh báo hàng sắp hết, Top bán chạy.
  - Quản lý Sản phẩm (**11 chức năng CRUD** + Copy nhiều + **Import/Export Excel, JSON, XML**).
  - Quản lý Danh mục, Đơn hàng (**tự động hoàn kho khi hủy đơn**), Mã giảm giá, Khách hàng và Tin nhắn phản hồi.
- **Bảo mật phiên:** Mật khẩu băm `bcrypt`, JWT gắn `SERVER_BOOT_ID` lưu ở **Session Cookie** (đóng trình duyệt hoặc khởi động lại server sẽ tự đăng xuất).

---

## 2. Yêu cầu cài đặt trước

Chỉ cần cài **1 thứ duy nhất**:
- **Docker Desktop** (khuyên dùng — đã có sẵn Docker Compose, không cần tự cài PostgreSQL hay Node.js).
  - Tải tại: https://www.docker.com/products/docker-desktop/
  - Nhớ mở **Docker Desktop** cho chạy xanh trước khi gõ lệnh!

---

## 3. Hướng dẫn chạy nhanh (3 bước)

### Bước 1: Mở thư mục dự án trong Terminal / PowerShell
```powershell
cd DB_project
```

### Bước 2: Tạo file `.env` từ file mẫu `.env.example`
Nếu chưa có file `.env` ở thư mục gốc, chạy lệnh:
```powershell
Copy-Item .env.example .env
```
Sau đó mở file `.env` và kiểm tra/sửa các dòng cơ bản (giữ nguyên mặc định cũng chạy được, chỉ cần đổi `change-me` thành mật khẩu bất kỳ):
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=techstore
DB_LOGGING=false

PORT=3000
JWT_SECRET=techstore-secret-key-2026
CLIENT_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,http://localhost:5500

ADMIN_EMAIL=admin@techstore.local
ADMIN_PASSWORD=admin123

# (Không bắt buộc) Để trống vẫn chạy Trợ lý AI nội bộ bình thường
AI_API_URL=
AI_API_KEY=
AI_MODEL=gpt-4o-mini
```

### Bước 3: Khởi chạy toàn bộ hệ thống bằng Docker Compose
```powershell
docker compose up -d --build
```
Đợi khoảng **10–20 giây** cho PostgreSQL khởi tạo xong và Backend tự động nạp dữ liệu mẫu (10 danh mục, 36 sản phẩm, 8 khách hàng, 5 mã giảm giá, 14+ đơn hàng, 20 đánh giá, 6 phản hồi).

Kiểm tra container đang chạy:
```powershell
docker compose ps
```
Khi thấy đủ 3 container `techstore_postgres`, `techstore_backend`, `techstore_frontend` đều trạng thái **Up / healthy** là xong!

---

## 4. Địa chỉ truy cập & Tài khoản demo

| Thành phần | Đường dẫn |
| --- | --- |
| **Trang chủ Cửa hàng (Khách hàng)** | http://localhost:8080 |
| **Trang Quản trị (Admin Dashboard)** | http://localhost:8080/admin/index.html |
| **Backend API Health Check** | http://localhost:3000/api/health |

### Tài khoản đăng nhập sẵn
| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| **Quản trị viên (Admin)** | `admin@techstore.local` *(theo `ADMIN_EMAIL` trong `.env`)* | Theo `ADMIN_PASSWORD` trong `.env` |
| **Khách hàng mẫu 1** | `khachhang1@gmail.com` | `123456` |
| **Khách hàng mẫu 2** | `minhduc.dev@gmail.com` | `123456` |

### Mã giảm giá có sẵn để test khi Thanh toán
- `TECH50K` — Giảm 50.000₫ cho đơn từ 500.000₫
- `SINHVIEN10` — Giảm 10% (tối đa 300.000₫) cho đơn từ 1.500.000₫
- `SETUP200K` — Giảm 200.000₫ cho đơn từ 3.000.000₫

---

## 5. Các lệnh Docker hay dùng khi demo / sửa code

- **Xem log backend (kiểm tra lỗi API / seed dữ liệu):**
  ```powershell
  docker compose logs -f backend
  ```
- **Tắt hệ thống (vẫn giữ nguyên dữ liệu DB):**
  ```powershell
  docker compose down
  ```
- **Khởi động lại sau khi sửa code backend:**
  ```powershell
  docker compose up -d --build
  ```
- **Reset sạch toàn bộ Database về dữ liệu mẫu ban đầu:**
  ```powershell
  docker compose down -v
  docker compose up -d --build
  ```

> **Mẹo:** Khi chỉ sửa file trong `frontend/` (HTML/CSS/JS), **không cần rebuild Docker**, chỉ cần nhấn **`Ctrl + F5`** trên trình duyệt để xóa cache.

---

## 6. Xử lý nhanh các lỗi thường gặp

1. **Lỗi `port is already allocated` (trùng cổng 5432 / 3000 / 8080):**
   - Nếu máy đã cài PostgreSQL cục bộ chiếm cổng `5432`, mở file `.env` đổi `DB_PORT=5433` rồi chạy lại `docker compose up -d`.
2. **Mở web thấy giao diện cũ hoặc chưa cập nhật:**
   - Nhấn **`Ctrl + F5`** (Hard Reload) trên trình duyệt.
3. **Vừa restart Docker mà bị văng đăng nhập:**
   - Đây là **tính năng bảo mật** (`SERVER_BOOT_ID` + Session Cookie), chỉ cần đăng nhập lại là bình thường.
4. **Backend báo thiếu `DB_PASSWORD` hoặc `JWT_SECRET`:**
   - Kiểm tra lại Bước 2: đảm bảo đã tạo file `.env` ở thư mục gốc (cùng cấp với `docker-compose.yml`).

---

## 7. Cấu trúc thư mục & Tài liệu báo cáo

```text
DB_project/
├── backend/                 # API Node.js + Express + Sequelize + AI SmartSearch
├── frontend/                # Giao diện Storefront & Admin (16 trang HTML, ảnh offline)
│   └── assets/products/     # 36 ảnh sản phẩm SP001.jpg -> SP036.jpg + banner-hero.jpg
├── database/
│   └── init.sql             # Script khởi tạo 10 bảng PostgreSQL
├── docs/
│   ├── Bao_Cao_De_Tai_TechStore.docx   # Báo cáo Word chuẩn ĐH Điện Lực
│   └── diagrams/                       # 12 biểu đồ UML (.drawio + PNG) & Đặc tả Use Case
├── docker-compose.yml       # Cấu hình 3 container (postgres, backend, frontend)
├── .env.example             # File biến môi trường mẫu
└── README.md                # Hướng dẫn cài đặt & chạy đồ án
```
