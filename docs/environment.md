# Environment — gymhub-frontend

Configuration is resolved at **runtime** by `src/config.ts`: it reads `window.__ENV__` (from
`env.js`) first and falls back to the Vite `VITE_*` variables. One Docker image therefore serves any
environment. Only public values are allowed: everything here is visible in the browser.

| Runtime variable (container) | Dev fallback (`.env`) | Description | Default |
|---|---|---|---|
| `BACKEND_URL` | `VITE_BACKEND_URL` | Public URL of `gymhub-backend` | `http://localhost:8000` |
| `API_URL` (deprecated) | `VITE_API_URL` (deprecated) | Old name of `BACKEND_URL`; read only when the new one is empty | — |
| `AI_URL` | `VITE_AI_URL` | Public URL of `gymhub-ai` (chat/SSE) | `http://localhost:8001` |
| `GOOGLE_CLIENT_ID` | `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID for login | none (login screen shows a config error) |

Trailing slashes are removed. Empty values fall through to the next source.

## Development

Copy `.env.example` to `.env` and set the `VITE_*` variables. `public/env.js` is empty in
development, so `npm run dev` uses them.

## Docker

`docker/entrypoint.sh` renders `/usr/share/nginx/html/env.js` from `BACKEND_URL` (or the deprecated
`API_URL`), `AI_URL` and `GOOGLE_CLIENT_ID` each time the container starts (values are
JSON-escaped), then starts nginx. Changing a value only needs a container restart, not a rebuild.

```bash
docker run -p 8080:8080 \
  -e BACKEND_URL=https://gymhub-api.ivansevill.com \
  -e AI_URL=https://gymhub-ai.ivansevill.com \
  -e GOOGLE_CLIENT_ID=<client-id> \
  ghcr.io/gymhub-org/gymhub-frontend:latest
```

## Version / health

`GET /health` returns `{"status":"ok","service":"gymhub-frontend","version":"<X.Y.Z>","commit":"<sha7>"}`
(`Cache-Control: no-store`). The values come from the build args `APP_VERSION` (default `dev`) and
`GIT_COMMIT` (default `local`), set by `release.yml`; the entrypoint renders `health.json` at start.
