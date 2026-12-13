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

## Docs

| File | Contents |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | Pages, components, services |
| [`docs/environment.md`](docs/environment.md) | Environment variables |
| [`docs/UI/`](docs/UI/) | UI/UX principles (4-state lifecycle, analytics chart patterns) |
| [`CLAUDE.md`](CLAUDE.md) | Working rules for coding agents |

## Branching and deploys

Trunk-based on `main`: short branches → pull request → `main`. Production deploys only on a semver
tag (CI/CD is pending).

## License

MIT
