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
docker exec tti-nhom-web node ./node_modules/prisma/build/index.js db push
docker exec tti-nhom-web node prisma-dist/seed.js

echo "▶ [4/4] Dọn dẹp image cũ tiết kiệm SSD 25GB..."
docker image prune -f >/dev/null 2>&1 || true

echo "✅ Cập nhật hoàn tất! Health:"
curl -fsS http://127.0.0.1:3000/api/health && echo ""
