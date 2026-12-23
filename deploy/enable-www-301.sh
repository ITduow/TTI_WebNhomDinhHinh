#!/usr/bin/env bash
# =============================================================================
# TTI VIỆT NAM — Ép chuyển hướng 301 từ www.ttivn.com.vn -> https://ttivn.com.vn
# Giúp dồn 100% điểm SEO Google về 1 tên miền chuẩn duy nhất (canonical host)
# Usage: sudo bash /opt/tti-nhom/deploy/enable-www-301.sh
# =============================================================================
set -euo pipefail

DOMAIN="${1:-ttivn.com.vn}"
CONF="/etc/nginx/sites-available/${DOMAIN}"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "❌ Vui lòng chạy bằng quyền root: sudo bash /opt/tti-nhom/deploy/enable-www-301.sh"
  exit 1
fi

if [[ ! -f "${CONF}" ]]; then
  echo "❌ Không tìm thấy file cấu hình Nginx ${CONF}"
  exit 1
fi

if grep -q "return 301 https://${DOMAIN}\$request_uri;" "${CONF}"; then
  echo "✅ Đã có sẵn cấu hình 301 Redirect www.${DOMAIN} -> ${DOMAIN}."
  exit 0
fi

cp "${CONF}" "${CONF}.bak.$(date +%Y%m%d%H%M%S)"

# Chèn rule chuyển hướng ngay trong server block HTTPS (sau dòng server_name ... www.ttivn.com.vn;)
python3 - "${CONF}" "${DOMAIN}" <<'PY'
import sys
conf_path, domain = sys.argv[1], sys.argv[2]
text = open(conf_path, "r", encoding="utf-8").read()
needle = f"server_name {domain} www.{domain};"
replacement = (
    f"server_name {domain} www.{domain};\n"
    f"    if ($host = www.{domain}) {{\n"
    f"        return 301 https://{domain}$request_uri;\n"
    f"    }}"
)
if needle not in text:
    print(f"⚠️ Không khớp chính xác '{needle}' trong {conf_path}. Giữ nguyên file cũ.")
    sys.exit(1)
open(conf_path, "w", encoding="utf-8").write(text.replace(needle, replacement))
print("✅ Đã chèn rule 301 Redirect www -> canonical domain.")
PY

nginx -t
systemctl reload nginx
echo "✅ Hoàn tất! Kiểm tra nhanh:"
curl -sI "https://www.${DOMAIN}" | grep -iE '^(HTTP/|location:)' || true
