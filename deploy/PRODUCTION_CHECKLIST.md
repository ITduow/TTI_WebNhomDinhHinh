# Checklist Vận Hành Production & Bảo Hành Lâu Dài — TTI Việt Nam

Tài liệu này tóm tắt 6 bước triển khai chuẩn khi đưa website **Nhôm Định Hình TTI Việt Nam** lên VPS Production để vận hành ổn định và bảo hành nhiều năm.

## 1. Cấu hình biến môi trường bảo mật (`.env` trên VPS)
Sao chép `.env.example` thành `.env` và **bắt buộc đổi 3 giá trị mật khẩu mặc định**:
```bash
# Tạo JWT_SECRET ngẫu nhiên 64 ký tự hex
openssl rand -hex 32
```
- `JWT_SECRET`: dán chuỗi ngẫu nhiên vừa tạo (tối thiểu 32 ký tự).
- `POSTGRES_PASSWORD`: mật khẩu mạnh riêng cho DB trên VPS.
- `ADMIN_PASSWORD`: mật khẩu ban đầu (sau khi đăng nhập, đổi ngay trong `/admin/settings`).
- `COOKIE_SECURE=true` (mặc định khi chạy sau HTTPS).

## 2. Khởi chạy Docker Compose & Đồng bộ 87 mã nhôm
```bash
docker compose up -d --build
docker exec -it tti-nhom-web node ./node_modules/prisma/build/index.js db push
docker exec -it tti-nhom-web node prisma-dist/seed.js
```

## 3. Kích hoạt HTTPS (Nginx + Let's Encrypt hoặc Cloudflare)
1. Copy `deploy/nginx-tti.conf` vào `/etc/nginx/sites-available/nhomdinhhinh.ttivietnam.vn`.
2. Kích hoạt site và cấp chứng chỉ SSL miễn phí tự gia hạn:
   ```bash
   sudo ln -s /etc/nginx/sites-available/nhomdinhhinh.ttivietnam.vn /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d nhomdinhhinh.ttivietnam.vn
   ```
3. Kiểm tra lại header truyền IP thật (`X-Real-IP`, `X-Forwarded-For`) để bộ Rate Limit hoạt động chính xác theo từng khách truy cập.

## 4. Cấu hình Cloudflare R2 & Email Báo Giá (Resend)
- **Cloudflare R2 (Gói Free 10GB):** Tạo bucket `tti-aluminum-assets`, bật Public Development URL hoặc custom domain `cdn.ttivietnam.vn`, điền `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` vào `.env`.
- **Resend Email:** Đăng nhập Resend → Add Domain `ttivietnam.vn` → thêm bản ghi DNS `SPF` & `DKIM` vào Cloudflare DNS → lấy `RESEND_API_KEY` điền vào `.env`.
- Mở `/admin/settings` để xác nhận cả 4 đèn trạng thái (`PostgreSQL`, `Cloudflare R2`, `Resend`, `JWT Session`) đều báo xanh.

## 5. Cài đặt Backup PostgreSQL tự động mỗi đêm
```bash
chmod +x /opt/tti-nhom/scripts/backup-db.sh /opt/tti-nhom/scripts/restore-db.sh
crontab -e
```
Thêm dòng sau (chạy tự động 02:00 sáng hàng ngày, giữ 30 bản nén `.sql.gz`):
```cron
0 2 * * * /opt/tti-nhom/scripts/backup-db.sh >> /var/log/tti-backup.log 2>&1
```
*(Khuyến nghị cài `rclone` và đặt `RCLONE_REMOTE=r2-tti:tti-backups` để tự đẩy bản sao lưu ra ngoài VPS.)*

## 6. Giám sát sống/chết tự động (UptimeRobot) & Quản lý nhân viên
- Tạo tài khoản miễn phí tại **UptimeRobot** → Add Monitor HTTP(s) trỏ về `https://nhomdinhhinh.ttivietnam.vn/api/health` (kiểm tra mỗi 5 phút, báo Email/Telegram ngay khi DB hoặc App gián đoạn).
- Vào **`/admin/settings`** để tạo tài khoản riêng (`STAFF`) cho **Mrs. Châu** và **Mrs. Trầm**, đồng thời đổi mật khẩu định kỳ mà không cần SSH vào máy chủ.
