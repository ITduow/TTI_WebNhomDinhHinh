#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — PostgreSQL Restore Script
# Usage: ./scripts/restore-db.sh /var/backups/tti-nhom/tti_nhom_dinh_hinh_YYYYMMDD.sql.gz
# =============================================================================
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <path-to-backup.sql.gz>"
  exit 1
fi

BACKUP_FILE="$1"
APP_DIR="${APP_DIR:-/opt/tti-nhom}"
CONTAINER_NAME="${CONTAINER_NAME:-tti-nhom-postgres}"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "ERROR: Backup file not found: ${BACKUP_FILE}"
  exit 1
fi

if [ -f "${APP_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${APP_DIR}/.env"
  set +a
fi

PG_USER="${POSTGRES_USER:-tti_admin}"
PG_DB="${POSTGRES_DB:-tti_nhom_dinh_hinh}"

echo "WARNING: This will restore ${BACKUP_FILE} into database ${PG_DB} (${CONTAINER_NAME})."
read -r -p "Type YES to continue: " CONFIRM
if [ "${CONFIRM}" != "YES" ]; then
  echo "Aborted."
  exit 0
fi

gunzip -c "${BACKUP_FILE}" | docker exec -i "${CONTAINER_NAME}" psql -U "${PG_USER}" -d "${PG_DB}"
echo "Restore completed successfully!"
