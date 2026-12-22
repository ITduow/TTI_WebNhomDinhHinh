#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Automated Daily PostgreSQL Backup Script
# Cron example (02:00 AM daily):
#   0 2 * * * /opt/tti-nhom/scripts/backup-db.sh >> /var/log/tti-backup.log 2>&1
# =============================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/tti-nhom}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/tti-nhom}"
CONTAINER_NAME="${CONTAINER_NAME:-tti-nhom-postgres}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

# Load credentials from .env if available
if [ -f "${APP_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${APP_DIR}/.env"
  set +a
fi

PG_USER="${POSTGRES_USER:-tti_admin}"
PG_DB="${POSTGRES_DB:-tti_nhom_dinh_hinh}"
TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"
OUT_FILE="${BACKUP_DIR}/${PG_DB}_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -Iseconds)] Starting PostgreSQL backup -> ${OUT_FILE}"
docker exec "${CONTAINER_NAME}" pg_dump -U "${PG_USER}" -d "${PG_DB}" --no-owner --no-acl \
  | gzip -9 > "${OUT_FILE}"

# Verify archive is non-empty and valid gzip
if [ ! -s "${OUT_FILE}" ] || ! gzip -t "${OUT_FILE}"; then
  echo "[$(date -Iseconds)] ERROR: Backup file failed integrity check!"
  rm -f "${OUT_FILE}"
  exit 1
fi

SIZE_KB="$(du -k "${OUT_FILE}" | cut -f1)"
echo "[$(date -Iseconds)] Backup OK (${SIZE_KB} KB)."

# Optional: Off-site sync to Cloudflare R2 / Google Drive via rclone
# Configure once with: rclone config  (remote name e.g. r2-tti)
if [ -n "${RCLONE_REMOTE:-}" ] && command -v rclone >/dev/null 2>&1; then
  echo "[$(date -Iseconds)] Syncing backup to ${RCLONE_REMOTE}..."
  rclone copy "${OUT_FILE}" "${RCLONE_REMOTE}/db-backups/"
  echo "[$(date -Iseconds)] Off-site sync complete."
fi

# Prune local backups older than RETENTION_DAYS
find "${BACKUP_DIR}" -name "${PG_DB}_*.sql.gz" -type f -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -Iseconds)] Pruned local backups older than ${RETENTION_DAYS} days."
