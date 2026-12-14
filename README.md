# gymhub-frontend

React/Vite/TypeScript frontend of **GymHub**, a personal fitness platform for tracking workouts,
planning routines and visualizing analytics.

- Stack: React, Vite, TypeScript, Tailwind CSS v4, TanStack Query, Recharts, Vitest.
- Talks to `gymhub-backend` (REST) and `gymhub-ai` (chat), both in the
  [`gymhub-org`](https://github.com/gymhub-org) organization.
- **Roadmap, status and project-wide docs:** <https://github.com/gymhub-org/.github>
  (`docs/roadmap.md`).

## Run locally

```bash
cp .env.example .env     # see docs/environment.md
npm ci
npm run dev              # http://localhost:5173
```

## Build and test

```bash
npm run build            # tsc && vite build
npx tsc --noEmit
npm test                 # vitest run
```

## Docker

The image is built once and configured at start through environment variables (`env.js` is
rendered by the entrypoint), so the same image runs in every environment.

```bash
docker build -t gymhub-frontend:local .
docker run -p 8080:8080 \
  -e BACKEND_URL=http://localhost:8000 \
  -e AI_URL=http://localhost:8001 \
  -e GOOGLE_CLIENT_ID=<client-id> \
  gymhub-frontend:local          # http://localhost:8080
```

| Variable | Description |
|---|---|
| `BACKEND_URL` | Public URL of `gymhub-backend` (`API_URL` is a deprecated fallback) |
| `AI_URL` | Public URL of `gymhub-ai` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |

The container runs as non-root and listens on port 8080. Published image:
`ghcr.io/gymhub-org/gymhub-frontend:<X.Y.Z>` (and `:latest`).

## Releases

CI (`ci.yml`) runs on every PR and on `main`: commit lint, `tsc`, tests, build, Trivy report and a
Docker build without push. To release, from an up-to-date `main`:

```bash
git tag vX.Y.Z && git push origin vX.Y.Z
```

`release.yml` validates the tag (semver, on `main`), builds the image, runs a blocking Trivy scan
(CRITICAL/HIGH), publishes `:X.Y.Z` and `:latest` to GHCR and creates the GitHub Release. It then
calls the Dokploy deploy webhook (`DOKPLOY_WEBHOOK_URL` repository secret) after publishing, so Dokploy pulls the new `:latest`. It sends a GitHub-style payload so the Dokploy deployment is titled `vX.Y.Z` instead of `NEW CHANGES`. Images are multi-arch (linux/amd64 + linux/arm64; the VPS is ARM).

## Docs

| File | Contents |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | Pages, components, services |
| [`docs/environment.md`](docs/environment.md) | Environment variables |
| [`docs/UI/`](docs/UI/) | UI/UX principles (4-state lifecycle, analytics chart patterns) |
| [`CLAUDE.md`](CLAUDE.md) | Working rules for coding agents |

## Branching and deploys

Trunk-based on `main`: short branches → pull request → `main`. Versions are semver tags only; an
image is published only when a `vX.Y.Z` tag is pushed.

## License

MIT
