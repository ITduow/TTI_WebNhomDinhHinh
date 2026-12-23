#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Cập nhật nhanh bản mới từ GitHub trên BKNS Cloud VPS
# Usage: sudo bash /opt/tti-nhom/deploy/update-bkns-vps.sh
# =============================================================================

set -euo pipefail

APP_DIR="/opt/tti-nhom"
cd "$APP_DIR"

echo "▶ [1/4] Kéo mã nguồn mới nhất từ GitHub..."
git pull origin main

echo "▶ [2/4] Rebuild & khởi động lại ứng dụng..."
docker compose up -d --build

echo "▶ [3/4] Cập nhật schema & đồng bộ dữ liệu..."
set -a
# shellcheck disable=SC1091
source "${APP_DIR}/.env"
set +a

docker run --rm --network container:tti-nhom-postgres \
  -e DATABASE_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/${POSTGRES_DB}?schema=public" \
  -v "${APP_DIR}/prisma:/app/prisma" -w /app \
  node:22-alpine sh -c "apk add --no-cache openssl >/dev/null 2>&1 && npx --yes prisma@6.19.3 db push --skip-generate"

docker exec tti-nhom-web node prisma-dist/seed.js

echo "▶ [4/4] Dọn dẹp image cũ tiết kiệm SSD 25GB..."
docker image prune -f >/dev/null 2>&1 || true

echo "✅ Cập nhật hoàn tất! Health:"
curl -fsS http://127.0.0.1:3000/api/health && echo ""
