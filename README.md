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

CI (`ci.yml`) runs only on PRs to `main`: commit lint, `tsc`, tests, build, Trivy filesystem
report and, when the Dockerfile, `package*.json` or `docker/**` change, a Docker build with a
report-only Trivy image scan (no push). A `changes` job skips the checks on documentation-only PRs.
The single required status check is `ci-ok`. Nothing runs on pushes to `main`: `main` has a branch rule: pull request required, required check `ci-ok`, and branches must be up to date before merging. Commit lint, Trivy and Docker CI are reusable workflows from
`gymhub-org/.github` (see its `docs/ci-cd.md`), pinned to a commit SHA. To release, from an up-to-date `main`:

```bash
git tag vX.Y.Z && git push origin vX.Y.Z
```

`release.yml` calls the reusable release workflow: it validates the tag (semver, on `main`), does not
repeat the tests (the branch rule already guarantees them), builds each platform on a native
runner (amd64 and arm64, no QEMU), runs a blocking Trivy scan per platform (CRITICAL/HIGH) and
publishes `:X.Y.Z` and `:latest` to GHCR as one multi-arch manifest. It then creates the GitHub
Release and calls the Dokploy deploy webhook (`DOKPLOY_WEBHOOK_URL` repository secret), so Dokploy
pulls the new `:latest` (the VPS is ARM). Dependabot updates the pinned actions weekly.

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
