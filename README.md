# Nhôm Định Hình Công Nghiệp — CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM

Website B2B chuyên biệt giới thiệu **Nhôm Định Hình Công Nghiệp 6063-T5 & Phụ Kiện Lắp Ráp Đồng Bộ**, tích hợp **Công cụ Lập Bảng Cắt Mini-Excel**, **Tính mét dài / ước lượng cây 6m / trọng lượng**, **Gửi báo giá Email Resend & Copy Zalo**, cùng **Trang Quản Trị Nội Bộ `/admin`**.

## Thông tin doanh nghiệp
- **Công ty:** CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM
- **MST:** `3603753506`
- **Địa chỉ:** Số 29, Tổ 23, Khu Phố Ông Hường, Phường Trảng Dài, TP. Biên Hòa, Đồng Nai, Việt Nam
- **Hotline / Zalo:** `0879 176 529` (Mrs. Châu) | `0905 107 529` (Mrs. Trầm)
- **Email báo giá:** `tiptopindustrials@gmail.com` | **Hóa đơn điện tử:** `hoadondientutti018@gmail.com`

## Hướng dẫn chạy Local (Development)

```bash
# 1. Cài đặt dependencies
npm install

# 2. Tạo file biến môi trường .env
cp .env.example .env
# (Cập nhật DATABASE_URL, JWT_SECRET, RESEND_API_KEY nếu có)

# 3. Khởi chạy nhanh PostgreSQL bằng Docker (nếu máy chưa cài Postgres local)
docker compose up -d postgres

# 4. Generate Prisma Client, tạo bảng DB và nạp dữ liệu mẫu chuẩn TTI
npx prisma generate
npx prisma db push
npm run db:seed

# 5. Khởi chạy server phát triển
npm run dev
```

Mở trình duyệt:
- Trang khách hàng: `http://localhost:3000`
- Trang quản trị: `http://localhost:3000/admin/login` (mặc định `admin@ttivietnam.vn` / `TTI@Admin2026`)

## Hướng dẫn Deploy lên VPS 2GB RAM bằng Docker Compose

```bash
# 1. Tạo file .env trên VPS
cp .env.example .env
nano .env   # Đổi JWT_SECRET, POSTGRES_PASSWORD, ADMIN_PASSWORD, RESEND_API_KEY, NEXT_PUBLIC_SITE_URL

# 2. Build và khởi chạy app + PostgreSQL
docker compose up -d --build

# 3. Đồng bộ schema Prisma và seed dữ liệu khởi tạo (chỉ chạy lần đầu)
docker compose exec app npx prisma db push
docker compose exec app node prisma-dist/seed.js
```
