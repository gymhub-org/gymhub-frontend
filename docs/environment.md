# Environment — gymhub-frontend

Copy `.env.example` to `.env`. These are **Vite build-time variables**: they are embedded in the
bundle at build time, not read at runtime.

| Variable | Description |
|---|---|
| `VITE_API_URL` | Public URL of the backend API (`gymhub-backend`), default `http://localhost:8000` |
| `VITE_AI_URL` | Public URL of the AI server (`gymhub-ai`, chat/SSE), default `http://localhost:8001` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID used by the login flow |

Planned (see the org roadmap): read the API URL at runtime (`env.js`) so one image works in every
environment.
