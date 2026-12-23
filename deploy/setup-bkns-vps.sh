#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Automated Deploy Script for BKNS Cloud VPS (VPS MMO2: 1 Core / 2GB RAM / 25GB SSD)
# OS: Ubuntu 22.04 / 24.04 or Debian 12 (run as root)
# Usage:
#   sudo bash deploy/setup-bkns-vps.sh ttivn.com.vn tiptopindustrials@gmail.com
# =============================================================================

set -euo pipefail

DOMAIN="${1:-ttivn.com.vn}"
SSL_EMAIL="${2:-tiptopindustrials@gmail.com}"
APP_DIR="/opt/tti-nhom"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "❌ Vui lòng chạy script bằng quyền root (sudo bash deploy/setup-bkns-vps.sh ttivn.com.vn)."
  exit 1
fi

if [[ -z "$DOMAIN" ]]; then
  read -rp "🌐 Nhập tên miền website (VD: ttivn.com.vn): " DOMAIN
fi

if [[ -z "$DOMAIN" ]]; then
  echo "❌ Tên miền không được để trống."
  exit 1
fi

echo "====================================================================="
echo "🚀 TRIỂN KHAI TTI VIỆT NAM LÊN BKNS CLOUD VPS"
echo "   Domain : https://${DOMAIN}"
echo "   Thư mục: ${APP_DIR}"
echo "====================================================================="

# 1. Tạo 2GB Swap (bắt buộc cho VPS 2GB RAM khi build Next.js 15)
if ! swapon --show | grep -q '/swapfile'; then
  echo "▶ [1/8] Tạo 2GB Swap tối ưu cho VPS 2GB RAM..."
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl vm.swappiness=10 >/dev/null || true
else
  echo "▶ [1/8] Swap đã tồn tại, bỏ qua."
fi

# 2. Cài gói nền tảng: Docker, Nginx, Certbot, UFW
echo "▶ [2/8] Cài đặt Docker, Nginx, Certbot & Firewall..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y ca-certificates curl gnupg git nginx certbot python3-certbot-nginx ufw openssl

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
fi

# 3. Cấu hình tường lửa UFW (tự động nhận diện đúng Port SSH hiện tại + mở 80, 443)
echo "▶ [3/8] Cấu hình tường lửa UFW (SSH + HTTP 80 + HTTPS 443)..."
DETECTED_SSH_PORT="$(awk 'tolower($1)=="port"{print $2}' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null | tail -n1 || true)"
CURRENT_CONN_PORT="$(echo "${SSH_CONNECTION:-}" | awk '{print $4}' || true)"
ufw allow 22/tcp >/dev/null 2>&1 || true
if [[ -n "$DETECTED_SSH_PORT" && "$DETECTED_SSH_PORT" =~ ^[0-9]+$ ]]; then
  echo "   ↳ Giữ mở Port SSH cấu hình: ${DETECTED_SSH_PORT}/tcp"
  ufw allow "${DETECTED_SSH_PORT}/tcp" >/dev/null 2>&1 || true
fi
if [[ -n "$CURRENT_CONN_PORT" && "$CURRENT_CONN_PORT" =~ ^[0-9]+$ ]]; then
  echo "   ↳ Giữ mở Port SSH phiên hiện tại: ${CURRENT_CONN_PORT}/tcp"
  ufw allow "${CURRENT_CONN_PORT}/tcp" >/dev/null 2>&1 || true
fi
ufw allow 80/tcp >/dev/null 2>&1
ufw allow 443/tcp >/dev/null 2>&1
ufw --force enable >/dev/null 2>&1 || true

# 4. Chuẩn bị thư mục code & tạo .env bảo mật nếu chưa có
echo "▶ [4/8] Chuẩn bị file cấu hình .env..."
cd "$APP_DIR"

if [[ ! -f .env ]]; then
  PG_PASS="$(openssl rand -hex 16)"
  JWT_KEY="$(openssl rand -hex 32)"
  ADMIN_PASS="TTI@$(openssl rand -hex 6)"

  cat > .env <<EOF
NEXT_PUBLIC_SITE_URL="https://${DOMAIN}"
GOOGLE_SITE_VERIFICATION=""

POSTGRES_USER="tti_admin"
POSTGRES_PASSWORD="${PG_PASS}"
POSTGRES_DB="tti_nhom_dinh_hinh"
DATABASE_URL="postgresql://tti_admin:${PG_PASS}@postgres:5432/tti_nhom_dinh_hinh?schema=public"

JWT_SECRET="${JWT_KEY}"
COOKIE_SECURE="true"

ADMIN_EMAIL="admin@ttivietnam.vn"
ADMIN_PASSWORD="${ADMIN_PASS}"

RESEND_API_KEY=""
RESEND_FROM_EMAIL="TTI Báo Giá <baogia@${DOMAIN}>"
QUOTE_RECEIVER_EMAIL="tiptopindustrials@gmail.com"
QUOTE_CC_EMAIL="hoadondientutti018@gmail.com"

R2_ACCOUNT_ID=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET_NAME="tti-aluminum-assets"
R2_PUBLIC_URL=""

RCLONE_REMOTE=""
EOF
  chmod 600 .env
  echo "✅ Đã tạo .env mới với mật khẩu bảo mật ngẫu nhiên."
  echo "   👉 Lưu lại thông tin đăng nhập Admin lần đầu:"
  echo "      Email   : admin@ttivietnam.vn"
  echo "      Password: ${ADMIN_PASS}"
else
  echo "✅ Giữ nguyên file .env hiện có."
fi

# 5. Build & khởi chạy Docker Compose (PostgreSQL + Next.js App)
echo "▶ [5/8] Build & khởi chạy Docker containers (mất ~2–4 phút trên VPS 1 Core)..."
docker compose up -d --build

echo "⏳ Chờ ứng dụng sẵn sàng..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

# 6. Đồng bộ Schema & Seed 87 mã nhôm + 17 phụ kiện + tài khoản Admin
echo "▶ [6/8] Đồng bộ PostgreSQL Schema & Seed 87 mã nhôm định hình..."
set -a
# shellcheck disable=SC1091
source "${APP_DIR}/.env"
set +a

docker run --rm --network container:tti-nhom-postgres \
  -e DATABASE_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/${POSTGRES_DB}?schema=public" \
  -v "${APP_DIR}/prisma:/app/prisma" -w /app \
  node:22-alpine sh -c "apk add --no-cache openssl >/dev/null 2>&1 && npx --yes prisma@6.19.3 db push --skip-generate"

docker exec tti-nhom-web node prisma-dist/seed.js

# 7. Cấu hình Nginx Reverse Proxy & cấp SSL Let's Encrypt tự gia hạn
echo "▶ [7/8] Cấu hình Nginx cho ${DOMAIN}..."
NGINX_SITE="/etc/nginx/sites-available/${DOMAIN}"
cat > "$NGINX_SITE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} www.${DOMAIN};

    client_max_body_size 15M;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;
    gzip_min_length 1024;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /images/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=604800";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
}
EOF

ln -sf "$NGINX_SITE" "/etc/nginx/sites-enabled/${DOMAIN}"
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "🔒 Đang cấp chứng chỉ SSL miễn phí (Let's Encrypt) cho ${DOMAIN} & www.${DOMAIN}..."
if certbot --nginx -d "${DOMAIN}" -d "www.${DOMAIN}" --non-interactive --agree-tos -m "${SSL_EMAIL}" --redirect; then
  echo "✅ Đã bật HTTPS thành công cho https://${DOMAIN} (và www.${DOMAIN})"
elif certbot --nginx -d "${DOMAIN}" --non-interactive --agree-tos -m "${SSL_EMAIL}" --redirect; then
  echo "✅ Đã bật HTTPS thành công cho https://${DOMAIN}"
else
  echo "⚠️  Chưa cấp được SSL (có thể bản ghi A DNS của ${DOMAIN} chưa trỏ về IP VPS này)."
  echo "    Sau khi trỏ DNS xong, chỉ cần chạy lại:"
  echo "    sudo certbot --nginx -d ${DOMAIN} -d www.${DOMAIN} --redirect"
fi

# 8. Cài cron backup DB 02:00 sáng & dọn cache Docker tiết kiệm SSD 25GB
echo "▶ [8/8] Cài đặt sao lưu PostgreSQL tự động 02:00 hàng ngày & dọn cache Docker..."
chmod +x "${APP_DIR}/scripts/backup-db.sh" "${APP_DIR}/scripts/restore-db.sh" "${APP_DIR}/deploy/update-bkns-vps.sh" "${APP_DIR}/deploy/setup-gdrive-backup.sh"
( (crontab -l 2>/dev/null || true) | grep -v 'backup-db.sh' || true; echo "0 2 * * * ${APP_DIR}/scripts/backup-db.sh >> /var/log/tti-backup.log 2>&1" ) | crontab -
docker image prune -f >/dev/null 2>&1 || true

echo ""
echo "====================================================================="
echo "🎉 TRIỂN KHAI HOÀN TẤT!"
echo "   Website : https://${DOMAIN}"
echo "   Admin   : https://${DOMAIN}/admin"
echo "   Health  : $(curl -fsS http://127.0.0.1:3000/api/health || echo 'Check docker logs tti-nhom-web')"
echo "====================================================================="
