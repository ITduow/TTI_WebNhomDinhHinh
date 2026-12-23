#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Cài đặt Backup Tự Động Ra Google Drive Công Ty (Miễn phí 15GB)
# Chạy 1 lần duy nhất sau khi đã chạy setup-bkns-vps.sh:
#   sudo bash /opt/tti-nhom/deploy/setup-gdrive-backup.sh
# =============================================================================
set -euo pipefail

APP_DIR="/opt/tti-nhom"
REMOTE_NAME="gdrive-tti"
REMOTE_FOLDER="TTI-Web-Backups"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "❌ Vui lòng chạy bằng quyền root: sudo bash ${APP_DIR}/deploy/setup-gdrive-backup.sh"
  exit 1
fi

echo "▶ [1/3] Cài đặt rclone..."
if ! command -v rclone >/dev/null 2>&1; then
  curl -fsSL https://rclone.org/install.sh | bash
fi

echo ""
echo "====================================================================="
echo "▶ [2/3] Kết nối Google Drive công ty (tiptopindustrials@gmail.com)"
echo "   Làm theo các bước sau trong rclone config:"
echo "   - gõ 'n' (New remote)"
echo "   - name: ${REMOTE_NAME}"
echo "   - Storage: chọn số tương ứng 'drive' (Google Drive)"
echo "   - client_id / client_secret: bấm Enter để trống"
echo "   - scope: gõ '1' (Full access)"
echo "   - service_account_file: bấm Enter"
echo "   - Edit advanced config: gõ 'n'"
echo "   - Use web browser to automatically authenticate?: gõ 'n' (vì đang trên VPS không có trình duyệt)"
echo "   - Làm theo lệnh 'rclone authorize \"drive\"' hiện ra trên máy Windows rồi dán token vào VPS"
echo "   - Configure as Shared Drive?: gõ 'n' -> 'y' -> 'q'"
echo "====================================================================="
rclone config

echo "▶ [3/3] Lưu RCLONE_REMOTE vào ${APP_DIR}/.env và chạy test backup ngay..."
if grep -q '^RCLONE_REMOTE=' "${APP_DIR}/.env"; then
  sed -i "s|^RCLONE_REMOTE=.*|RCLONE_REMOTE=\"${REMOTE_NAME}:${REMOTE_FOLDER}\"|" "${APP_DIR}/.env"
else
  echo "RCLONE_REMOTE=\"${REMOTE_NAME}:${REMOTE_FOLDER}\"" >> "${APP_DIR}/.env"
fi

bash "${APP_DIR}/scripts/backup-db.sh"

echo ""
echo "✅ HOÀN TẤT! Mở Google Drive (tiptopindustrials@gmail.com) → thư mục '${REMOTE_FOLDER}'"
echo "   Bạn sẽ thấy ngay file backup DB + uploads đầu tiên. Từ nay hệ thống tự sao lưu lúc 02:00 sáng mỗi ngày!"
