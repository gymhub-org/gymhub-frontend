#!/bin/sh
# Renders /usr/share/nginx/html/env.js from the container environment, then starts nginx.
# Only public values belong here: the file is served to every visitor.
set -eu

ENV_FILE="/usr/share/nginx/html/env.js"

# Escape a value for use inside a double-quoted JSON/JS string.
json_escape() {
  printf '%s' "$1" | tr -d '\000-\037' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g'
}

cat > "$ENV_FILE" <<JS
window.__ENV__ = {
  API_URL: "$(json_escape "${API_URL:-}")",
  AI_URL: "$(json_escape "${AI_URL:-}")",
  GOOGLE_CLIENT_ID: "$(json_escape "${GOOGLE_CLIENT_ID:-}")"
};
JS

exec nginx -g 'daemon off;'
