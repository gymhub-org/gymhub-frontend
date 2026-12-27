#!/bin/sh
# Renders /usr/share/nginx/html/env.js from the container environment, then starts nginx.
# Only public values belong here: the file is served to every visitor.
set -eu

ENV_FILE="/usr/share/nginx/html/env.js"
HEALTH_FILE="/usr/share/nginx/html/health.json"

# Escape a value for use inside a double-quoted JSON/JS string.
json_escape() {
  printf '%s' "$1" | tr -d '\000-\037' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g'
}

cat > "$ENV_FILE" <<JS
window.__ENV__ = {
  BACKEND_URL: "$(json_escape "${BACKEND_URL:-${API_URL:-}}")",
  AI_URL: "$(json_escape "${AI_URL:-}")",
  GOOGLE_CLIENT_ID: "$(json_escape "${GOOGLE_CLIENT_ID:-}")"
};
JS

# Deployed version, served at GET /health (see nginx.conf). Values come from build args.
COMMIT_FULL="${GIT_COMMIT:-local}"
cat > "$HEALTH_FILE" <<JSON
{"status":"ok","service":"gymhub-frontend","version":"$(json_escape "${APP_VERSION:-dev}")","commit":"$(json_escape "$(printf '%s' "$COMMIT_FULL" | cut -c1-7)")"}
JSON

# CSP and HSTS: the allowed hosts are only known now (see policy-headers.sh).
sh /policy-headers.sh > /etc/nginx/runtime/policy-headers.conf

exec nginx -g 'daemon off;'
