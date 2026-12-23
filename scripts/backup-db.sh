#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Automated Daily Off-Site Backup (PostgreSQL + Uploaded Assets)
# Cron (02:00 AM daily):
#   0 2 * * * /opt/tti-nhom/scripts/backup-db.sh >> /var/log/tti-backup.log 2>&1
# =============================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/tti-nhom}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/tti-nhom}"
PG_CONTAINER="${CONTAINER_NAME:-tti-nhom-postgres}"
WEB_CONTAINER="${WEB_CONTAINER:-tti-nhom-web}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

if [ -f "${APP_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${APP_DIR}/.env"
  set +a
fi

PG_USER="${POSTGRES_USER:-tti_admin}"
PG_DB="${POSTGRES_DB:-tti_nhom_dinh_hinh}"
TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"
DB_OUT="${BACKUP_DIR}/${PG_DB}_${TIMESTAMP}.sql.gz"
UPLOADS_OUT="${BACKUP_DIR}/tti_uploads_${TIMESTAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -Iseconds)] [1/3] Starting PostgreSQL backup -> ${DB_OUT}"
docker exec "${PG_CONTAINER}" pg_dump -U "${PG_USER}" -d "${PG_DB}" --no-owner --no-acl \
  | gzip -9 > "${DB_OUT}"

if [ ! -s "${DB_OUT}" ] || ! gzip -t "${DB_OUT}"; then
  echo "[$(date -Iseconds)] ERROR: Database backup failed integrity check!"
  rm -f "${DB_OUT}"
  exit 1
fi
echo "[$(date -Iseconds)] DB Backup OK ($(du -k "${DB_OUT}" | cut -f1) KB)."

echo "[$(date -Iseconds)] [2/3] Backing up uploaded CAD/images volume -> ${UPLOADS_OUT}"
if docker exec "${WEB_CONTAINER}" tar -czf - -C /app/public uploads > "${UPLOADS_OUT}" 2>/dev/null; then
  echo "[$(date -Iseconds)] Uploads Backup OK ($(du -k "${UPLOADS_OUT}" | cut -f1) KB)."
else
  rm -f "${UPLOADS_OUT}"
  echo "[$(date -Iseconds)] Uploads folder empty or skipped."
fi

# [3/3] Off-site sync to Google Drive (tiptopindustrials@gmail.com) or Cloudflare R2 via rclone
if [ -n "${RCLONE_REMOTE:-}" ] && command -v rclone >/dev/null 2>&1; then
  echo "[$(date -Iseconds)] [3/3] Syncing off-site backup to ${RCLONE_REMOTE}..."
  rclone copy "${DB_OUT}" "${RCLONE_REMOTE}/db-backups/"
  if [ -f "${UPLOADS_OUT}" ]; then
    rclone copy "${UPLOADS_OUT}" "${RCLONE_REMOTE}/uploads-backups/"
  fi
  # Keep last 30 days remotely too so free quota stays tiny
  rclone delete --min-age "${RETENTION_DAYS}d" "${RCLONE_REMOTE}/db-backups/" || true
  rclone delete --min-age "${RETENTION_DAYS}d" "${RCLONE_REMOTE}/uploads-backups/" || true
  echo "[$(date -Iseconds)] Off-site sync complete."
else
  echo "[$(date -Iseconds)] RCLONE_REMOTE not set — local backup only. Run deploy/setup-gdrive-backup.sh to enable Google Drive sync."
fi

# Prune local backups older than RETENTION_DAYS (keep 25GB SSD light)
find "${BACKUP_DIR}" -name "${PG_DB}_*.sql.gz" -type f -mtime +"${RETENTION_DAYS}" -delete
find "${BACKUP_DIR}" -name "tti_uploads_*.tar.gz" -type f -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -Iseconds)] Local pruning complete."
