#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Cấu hình tự động Cloudflare R2 (Lưu trữ ảnh/CAD + Backup 02:00 sáng)
# Đọc trực tiếp R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY từ /opt/tti-nhom/.env
# Usage:
#   sudo bash /opt/tti-nhom/deploy/setup-r2-backup.sh [backup-bucket-name]
# =============================================================================
set -euo pipefail

APP_DIR="/opt/tti-nhom"
BACKUP_BUCKET="${1:-tti-backups}"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "❌ Vui lòng chạy bằng quyền root: sudo bash ${APP_DIR}/deploy/setup-r2-backup.sh"
  exit 1
fi

if [[ ! -f "${APP_DIR}/.env" ]]; then
  echo "❌ Không tìm thấy ${APP_DIR}/.env"
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "${APP_DIR}/.env"
set +a

if [[ -z "${R2_ACCOUNT_ID:-}" || -z "${R2_ACCESS_KEY_ID:-}" || -z "${R2_SECRET_ACCESS_KEY:-}" ]]; then
  echo "❌ Vui lòng điền đủ R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY vào ${APP_DIR}/.env trước."
  exit 1
fi

echo "▶ [1/4] Đảm bảo rclone đã được cài đặt..."
if ! command -v rclone >/dev/null 2>&1; then
  curl -fsSL https://rclone.org/install.sh | bash
fi

echo "▶ [2/4] Tạo cấu hình rclone cho Cloudflare R2 (remote: r2-tti)..."
mkdir -p /root/.config/rclone
cat > /root/.config/rclone/rclone.conf <<EOF
[r2-tti]
type = s3
provider = Cloudflare
access_key_id = ${R2_ACCESS_KEY_ID}
secret_access_key = ${R2_SECRET_ACCESS_KEY}
endpoint = https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com
acl = private
no_check_bucket = true
EOF
chmod 600 /root/.config/rclone/rclone.conf

echo "▶ [3/4] Cập nhật RCLONE_REMOTE vào .env và khởi động lại app để bật R2..."
if grep -q '^RCLONE_REMOTE=' "${APP_DIR}/.env"; then
  sed -i "s|^RCLONE_REMOTE=.*|RCLONE_REMOTE=\"r2-tti:${BACKUP_BUCKET}\"|" "${APP_DIR}/.env"
else
  echo "RCLONE_REMOTE=\"r2-tti:${BACKUP_BUCKET}\"" >> "${APP_DIR}/.env"
fi

# Đảm bảo cron 02:00 sáng đã được cài
chmod +x "${APP_DIR}/scripts/backup-db.sh"
( (crontab -l 2>/dev/null || true) | grep -v 'backup-db.sh' || true; echo "0 2 * * * ${APP_DIR}/scripts/backup-db.sh >> /var/log/tti-backup.log 2>&1" ) | crontab -

cd "${APP_DIR}"
docker compose up -d --force-recreate app

echo "▶ [4/4] Chạy kiểm thử Backup ngay lập tức lên Cloudflare R2 (${BACKUP_BUCKET})..."
bash "${APP_DIR}/scripts/backup-db.sh"

echo ""
echo "✅ HOÀN TẤT 100%! Kiểm tra danh sách file đã đồng bộ trên Cloudflare R2:"
rclone ls "r2-tti:${BACKUP_BUCKET}"
