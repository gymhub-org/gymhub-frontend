# CLAUDE.md

Behavioral guidance for Claude Code. Reference docs live in `docs/`.

**Start here:** read the roadmap in
[`gymhub-org/.github/docs/roadmap.md`](https://github.com/gymhub-org/.github/blob/main/docs/roadmap.md)
before picking up work. It holds the current status, the ordered phases and the decisions already
taken; update it when a PR is merged.

---

## Project

**gymhub-frontend** — React/Vite/TypeScript frontend of GymHub, a personal fitness platform (workouts, routines, analytics). Talks to `gymhub-backend` and `gymhub-ai` over HTTP. Sibling repos: `gymhub-backend`, `gymhub-ai`.

---

## Commands

```bash
npm ci            # or npm install
npm run dev
npm run build     # tsc && vite build
npm test          # vitest run
npx prettier --write <file>
npx tsc --noEmit
```

Node version: see `.nvmrc`.

---

## Mandatory Post-Edit Verification

**Never finish a turn without running these:**

| File type | Command |
|---|---|
| `.ts` / `.tsx` / `.js` / `.jsx` | `npx prettier --write <file>` |
| After significant changes | `npx tsc --noEmit` |
| Behavior changes | `npm test` |

If a check fails, investigate and fix autonomously — do not leave a failing state.

---

## Git Workflow

Trunk-based development on `main`.

- Every change — regardless of type or size — goes through a PR into `main`. No direct commits.
- Short-lived branches, prefix follows the commit type: `feat/`, `fix/`, `refactor/`, `chore/`, `docs/`, `perf/`, `style/`.
- Merges use `--no-ff` to preserve branch history. Never squash or rebase.
- Branches are deleted after merge.
- `main` is the only long-lived branch. CI (`ci.yml`) runs only on PRs; merges to `main` run nothing, because `main` has a branch rule: pull request required, required check `ci-ok`, and branches must be up to date before merging.
- Versions are semver tags only (`vX.Y.Z`) on `main`. Pushing the tag runs `release.yml`: validation, blocking Trivy image scan, publish `ghcr.io/gymhub-org/gymhub-frontend:X.Y.Z` and `:latest`, GitHub Release. It then calls the Dokploy deploy webhook (`DOKPLOY_WEBHOOK_URL` repository secret) after publishing, so Dokploy pulls the new `:latest`. Images are multi-arch (linux/amd64 + linux/arm64; the VPS is ARM).
- Release: `git tag vX.Y.Z && git push origin vX.Y.Z` from an up-to-date `main`.

---

## Versioning

Semantic Versioning (`MAJOR.MINOR.PATCH`), tagged on `main`:

| Change | Version bump |
|---|---|
| New feature, bug fix, chore, docs | patch |
| Significant refactor (restructures a core area) | minor (patch resets to 0) |
| Breaking change | major |

---

## Commit Style

**Conventional Commits:** `<type>(<scope>): <short description>`

| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Restructure without behavior change |
| `test` | Adding or fixing tests |
| `chore` | Deps, config, tooling, CI |
| `perf` | Performance improvement |
| `revert` | Reverts a previous commit |

---

## Pull Request Structure

Every PR description must include:

```markdown
## Summary
- Bullet list of what changed and why.

## Test plan
- [ ] Specific thing to verify
```

Additional sections when relevant: **Screenshots** (UI changes), **Related Issues** (`Closes #123`).
Keep PRs small and focused.

---

## Key Conventions

- All comments and identifiers in **English**.
- SOLID principles and Clean Code are mandatory.
- Never hardcode secrets, and never put them in the frontend: configuration is public. Read it only through `src/config.ts` (runtime `window.__ENV__` with `import.meta.env` fallback; see `docs/environment.md`), never `import.meta.env` directly.
- External image URLs rendered in `<img src>` must be validated to start with `https://` before use.
- **4-state component lifecycle (mandatory):** every component that loads data from the server must handle `loading`, `success`, `empty`, and `error`. See `docs/UI/`.
- Scopes for commits: `auth`, `workouts`, `exercises`, `analytics`, `calendar`, `health`, `ui`, `ci`.

---

## End-of-Session Checklist

- Update `docs/architecture.md` to reflect any new files, routes, components or modules added during the session.

---

## Reference Docs

| Doc | Purpose |
|---|---|
| `docs/architecture.md` | Pages, components, services |
| `docs/environment.md` | Environment variables |
| `docs/UI/` | UI/UX principles — consult before building any interface component |
| `docs/UI/anti-slop-principles.md` | Binding UI rules (cards, headings, tokens, effects); every UI PR must follow them |
| `docs/UI/screen-audit-2026-12-24.md` | Per-screen slop audit and the order of the redesign PRs |
| `docs/new-implementations/` | Specs for pending frontend refactors |
| [Roadmap](https://github.com/gymhub-org/.github/blob/main/docs/roadmap.md) | Status, phases, decisions log (org-wide) |
| [TODO](https://github.com/gymhub-org/.github/blob/main/docs/TODO.md) | Pending work by area (org-wide) |

