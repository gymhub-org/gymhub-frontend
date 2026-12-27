#!/bin/sh
# Prints the nginx directives for the headers that depend on the runtime configuration:
# Content-Security-Policy and Strict-Transport-Security. entrypoint.sh writes the output to
# a file that security-headers.conf includes.
#
#   CSP_MODE       enforce (default) | report-only
#   HSTS_MAX_AGE   seconds (default 300); 0 sends no header, e.g. when the proxy already does
set -eu

# Prints scheme://host[:port] of an http(s) URL. Only plain host characters pass, so a
# value can never break out of the quoted nginx string. Relative URLs are covered by 'self'.
origin_of() {
  value=$(printf '%s' "$1" | tr -d '[:space:]')
  case "$value" in '' | /*) return 0 ;; esac
  found=$(printf '%s' "$value" |
    sed -nE 's#^(https?://([A-Za-z0-9._-]+|\[[0-9A-Fa-f:.]+\])(:[0-9]+)?)(/.*)?$#\1#p')
  if [ -z "$found" ]; then
    echo "policy-headers: ignoring a URL that is not a plain http(s) URL" >&2
    return 0
  fi
  printf '%s' "$found"
}

# Same fallbacks as env.js and src/config.ts.
api_url="${BACKEND_URL:-${API_URL:-}}"
api_origin=$(origin_of "${api_url:-http://localhost:8000}")
ai_origin=$(origin_of "${AI_URL:-http://localhost:8001}")

google="https://accounts.google.com/gsi/"

policy="default-src 'self'"
policy="$policy; base-uri 'self'"
policy="$policy; object-src 'none'"
policy="$policy; form-action 'self'"
policy="$policy; script-src 'self' ${google}client"
policy="$policy; style-src 'self' 'unsafe-inline' ${google}style"
policy="$policy; font-src 'self'"
# Profile pictures, exercise images and map tiles come from hosts not known in advance.
policy="$policy; img-src 'self' data: https:"
policy="$policy; connect-src 'self'${api_origin:+ $api_origin}${ai_origin:+ $ai_origin} $google"
policy="$policy; frame-src $google https://www.youtube.com https://www.youtube-nocookie.com"

if [ "${CSP_MODE:-}" != "report-only" ]; then
  # Browsers ignore frame-ancestors in a Report-Only policy.
  printf 'add_header Content-Security-Policy "%s; frame-ancestors '\''self'\''" always;\n' "$policy"
else
  printf 'add_header Content-Security-Policy-Report-Only "%s" always;\n' "$policy"
fi

max_age="${HSTS_MAX_AGE:-300}"
case "$max_age" in *[!0-9]*) max_age=300 ;; esac
if [ "$max_age" != "0" ]; then
  printf 'add_header Strict-Transport-Security "max-age=%s" always;\n' "$max_age"
fi
