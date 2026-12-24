<!-- Test audit of gymhub-frontend. Dated 2026-12-23. Report below is the original, unedited. -->

# Test audit — status (2026-12-23)

Findings closed by PR `fix/audit-phase1-regressions` (phase 1), each with a regression test written first:

- [x] **H1** — `ExerciseModal` renders `image_url` only through `safeImageUrl`; YouTube ids are validated (`youtubeEmbedId`); video links must be https.
- [x] **C1 (detail)** — queued requests are marked `_retry`, so a retried 401 no longer starts a second refresh.
- [x] **C2 (detail)** — `AuthContext.logout` typed `() => Promise<void>` and awaited in `refreshUser`.
- [x] **H2 (partial)** — error state with retry in `Workouts`, `Exercises` (`useExerciseData`) and the request list of `ExerciseRequestSection`.
- [x] **M3 (detail)** — `deleteMemoryItem` rejects on non-OK, and `ChatPanel` keeps the memory when the delete fails.

Findings closed by PR `test/auth-routes-services` (phase 2):

- [x] **C1** — full `api.ts` interceptor set (retry with the new header, redirect to `/login` on refresh failure, concurrent 401s, 401 on `/auth/refresh`, 401 on `/login`, pass-through of 403/404/422/500, Bearer from `tokenStore`).
- [x] **C2** — `ProtectedRoute` and route table (`App.test.tsx`: spinner without redirect, `/login`, `CalendarSetup`, layout, unknown route → `/`); `useAuth` outside the provider. `ProtectedRoute` and `AppRoutes` are now exported so they can run under a `MemoryRouter`.
- [x] **C3** — root vs normal: `is_root` is `int` (0/1) in the backend `User` schema and `bool` in the AI server's `/chat/usage`; both frontend types were already correct, and the UI only treats the integer `1` as root (a boolean `true` is not). Pair-wise set of 12 cases over role × health × calendar × data for `Settings` (`Settings.test.tsx`, which also checks that the 12 cases cover all pairs) and role × usage for `ChatPanel` (`ChatPanel.roles.test.tsx`).
- [x] **M1** — contract tests for every service in `services/` except `chat.ts` and `syncDiagnostics.ts` (`contracts.test.ts`); `chat.ts` talks to gymhub-ai with `fetch` and keeps its own tests.
- [x] **H2 (rest)** — error state with retry in `AdminPanel` (requests tab), `ExerciseLibrary`, `StandardizeExercises` and `WeightSection`; `Settings` already had it (retry button now has an accessible name).

Real bugs found and fixed (each with its regression test, own commit):

- `/weight` and `/feedback` were called without the trailing slash the backend registers (307 redirect on every call).
- `setCalendar` interpolated the calendar id raw into the URL (`#` in holiday calendar ids cut the query string).
- `StandardizeExercises` called `POST /exercises/cleanup-unused` on mount (a write on open: in production it deleted catalog exercises). The screen now only reads; the call is gone.

Noted, not changed: `ChatUsage.limit` is typed `number` but the AI server sends `null` for root users (root short-circuits before `limit` is used, so no runtime effect); `AdminPanel` still swallows a failed muscle list load for the edit form.

Still open: H3–H5, M2–M7, timezone cases, E2E smoke.

---

# gymhub-frontend — Test audit (read-only)

Base: `main` @ `ccb5562` (clean clone). `npm ci`, vitest 4.1.11 + `@vitest/coverage-v8@4.1.11` (installed with `--no-save` only in the scratch copy; the repo has no coverage provider and no `coverage` config, so CI cannot measure this today). `.claude/**` excluded. Nothing was edited, committed or pushed.

## 1. Baseline

7 test files, 31 tests, all green, ~6 s. 119 source files (.ts/.tsx). Coverage with `--coverage.all` over `src/**`:

| Metric | Covered | % |
|---|---|---|
| Statements | 190 / 3147 | **6.03** |
| Branches | 99 / 1999 | **4.95** |
| Functions | 33 / 996 | **3.31** |
| Lines | 184 / 2892 | **6.36** |

Per area:

| Area | Stmts % | Notes |
|---|---|---|
| `services/` | 14.4 | only `syncDiagnostics.ts` (82%) is really covered; `api.ts`, `auth.ts`, `chat.ts`, `workout.ts`, `analytics.ts`, `health.ts`, `exercise.ts`, `exerciseRequests.ts`, `tokenStore.ts` = **0%** |
| `context/` | 0 | AuthContext, ToastContext, ExerciseModalContext |
| `pages/` | 17.3 | only `Calendar.tsx` (66%). Login, Settings, Workouts, Exercises, HealthPage, Analytics, StandardizeExercises, CalendarSetup = 0% |
| `components/` (all subfolders) | ~0 | Only `useCalendarWorkouts.ts` (100%) and `calendar/helpers.ts` (20%) |
| `utils/` | 17.5 | `dateUtils` 67% and `healthReasons` tested; `url.ts`, formatters, analytics and filter utils = 0% |
| `App.tsx`, `main.tsx` | 0 | routing/guards untested |
| `config.ts` | 100 | good |

Existing tests: `config` (5), `useCalendarWorkouts` (2), `Calendar` sync orchestration (8), `HealthResult` (3), `healthConnection` service (3), `syncDiagnostics` (~8), `healthReasons` (~3). They are decent in quality for what they cover; the problem is breadth, not depth.

## 2. Findings ranked by risk

### CRITICAL

**C1. Token refresh + 401 interceptor — `src/services/api.ts:13-71` (0%)**. This is the single piece every request depends on. Missing cases:
- 401 → refresh OK → original request retried with new `Authorization` and returns data.
- 401 → refresh fails → token cleared, redirect to `/login`, original rejects.
- 3 concurrent 401s → exactly **one** `/auth/refresh` call; the other two are queued and retried with the new token.
- Refresh fails while requests are queued → all queued promises reject (no hang).
- 401 on `/auth/refresh` itself, 401 while already on `/login`, and a retried request that 401s again (no infinite loop). Note: queued requests never get `_retry` set (`api.ts:41-46`), so a second 401 on a queued retry triggers another refresh — a test would expose this.
- Non-401 errors (403/500/network) pass through untouched.
- Bearer header is attached from `tokenStore` and omitted when null.
Effort: **M (3–4 h)**, with `axios-mock-adapter` or a custom adapter; no extra mocks of `api.ts`.

**C2. AuthContext + ProtectedRoute — `src/context/AuthContext.tsx:21-52`, `src/App.tsx:31-69` (0%)**. Cases:
- Mount: `refreshSession` OK → user set, token stored, `loading=false`; rejects → logged out, `loading=false` (never stuck).
- `ProtectedRoute`: loading → spinner (no redirect flash); no user → `/login`; `has_calendar=false` → `CalendarSetup`; ok → `Layout` + children.
- `logout` clears token/user even if `serverLogout` rejects. Bug to pin: `logout` is `async` but typed `() => void` and `refreshUser`'s catch calls it without `await` (`AuthContext.tsx:51`).
- `refreshUser` failure logs the user out.
- Unknown route → `/`; `useAuth` outside provider throws.
Effort: **M (3 h)**.

**C3. Permission-dependent UI (root vs normal) — `src/pages/Settings.tsx:160,319,322,325`, `ChatPanel.tsx:291,381,431`**. Zero tests. Cases: `is_root===1` sees AdminPanel and not ExerciseRequest/Feedback sections; `is_root===0` the inverse; `is_root` undefined/`true` (type says `number`, chat usage says `boolean`) — decide and pin; chat usage counter hidden for root. There is **no route-level guard** for root-only pages (all gating is inline `is_root` checks and, presumably, backend enforcement); a regression here exposes admin UI. Effort: **S–M (2 h)**.

### HIGH

**H1. External image URL validation is inconsistent — `src/components/ExerciseModal.tsx:135-147`** renders `media.image_url` directly in two `<img>`, violating the CLAUDE.md `https://` rule (`safeImageUrl` is only used for `picture_url` in Layout/Sidebar/Settings). No test for `utils/url.ts:1-3` either. Tests: `safeImageUrl` for `https://`, `http://`, `javascript:`, `data:`, `//cdn`, `null`, `undefined`, `""`, `HTTPS://` (case); ExerciseModal with `http://evil/x.png` renders no `<img>`; Layout/Sidebar/Settings fall back to initials. Effort: **S (1 h)** (+ a one-line fix to be decided separately). YouTube embed (`ExerciseModal.tsx:164`) builds the iframe src from `url.split("v=")` — test `youtu.be/…`, missing `v=`, `v=abc&t=1`, malicious id with `/` or `?`.

**H2. 4-state violations in data-loading components** (state 'error' is missing, so a failed load looks like "empty"):
- `pages/Workouts.tsx:86-95` — catch → toast only; page then renders the empty list. No retry.
- `components/exercises/hooks/useExerciseData.ts:22-35` (page `Exercises.tsx`) — same; also `visibilitychange` refetch has no cancel/stale guard (race: older response can overwrite newer).
- Also swallowing errors: `Settings.tsx`, `AdminPanel.tsx`, `ExerciseLibrary.tsx`, `ExerciseRequestSection.tsx`, `WeightSection.tsx`, `StandardizeExercises.tsx` (many `.catch(() => {})`).
`ErrorState` is only used in 6 files (Analytics, Calendar, Health, Login, ChatPanel, CreateEventModal). Tests needed per component: loading skeleton → success list → empty message → error + retry button re-fetches. Effort: **M per page (1.5–2 h each; ~8 h)** — write tests first, they will fail and document the gap.

**H3. Health page + `useHealthData` — `components/health/hooks/useHealthData.ts:53-90`, `pages/HealthPage.tsx:36-60`** (0%):
- Races: change `days` 30→90→365 quickly; slow 30d response must not overwrite 90d data (no cancel flag here, unlike `useAnalyticsData`/`useCalendarWorkouts`). Unmount during fetch.
- Fetch window: `d<365` fetches `2d`, `>=365` as-is.
- First load with `has_data` triggers background `sync()` once, not on period change; sync failure is silent and data remains.
- Error → ErrorState + reload; `loading` → skeleton; not-connected → `NotConnectedState`; connected with zero rows → empty state.
- **Timezone**: `cutoff.toISOString().slice(0,10)` (`HealthPage.tsx:53`) is UTC while `date` fields are local calendar dates; at 00:30 local (UTC+2) the cutoff is off by a day. Same pattern in `WeightSection.tsx:21` (`today()`), `CreateEventModal.tsx:61,102`, `useTimeEdit.ts:49`. Tests with fake timers + `TZ=Europe/Madrid` / `America/Los_Angeles` around midnight and DST change days.
- Manual sync: success toast, error toast, spinner released.
Effort: **M–L (5 h)**.

**H4. Google Health connection flow — `components/settings/HealthConnectionSection.tsx`, `services/health.ts`, `HealthResult.tsx`**. Service layer has 3 happy-path tests only. Missing: status loading/error/empty(not connected)/connected states; `reconnect_required` UI; connect → redirects to returned URL (and rejects non-https/unknown host? decide); connect API error toast; disconnect confirm + failure; `GOOGLE_HEALTH_API_DISABLED` reason path through the real page, not only the lookup table; `HealthResult` with missing `reason` query. Effort: **M (3 h)**.

**H5. Calendar & workout editing — `components/calendar/*` (EventModal 536 lines, DayDetailModal 391, CreateEventModal, useWorkoutEdit, useTimeEdit, useCardioSync)**: all 0%. `Calendar.test.tsx` mocks 10 child modules/hooks (see §3), so none of the real editing is exercised. Missing: create-event form validation (end ≤ start, empty title, missing date), UTC conversion (`toISOString().slice(0,19)` — scenario: 23:30 local on DST day → expected backend string), edit time keeps duration, delete confirmation, save failure keeps modal open with toast, double-submit blocked, cardio upload (bad file type, parse error, success), month navigation with slow responses (only the "latest request wins" case is tested for the hook). Effort: **L (8–10 h)**; do `useTimeEdit` + `CreateEventModal` validation first (**M, 3 h**).

### MEDIUM

**M1. `services/workout.ts` (264 lines), `analytics.ts`, `exercise.ts`, `exerciseRequests.ts`, `health.ts` — all 0%.** Cheap contract tests: URL/method/params/body per call, response mapping (e.g. `workout.ts` transformations), error propagation, empty arrays. Effort: **M (3 h)**.

**M2. Analytics — `useAnalyticsData.ts:44-91` (partly good code, 0 tests).** Cases: all 6 requests reject → error state (not empty dashboard); one rejects → rest renders; unmount/`globalDays` change while loading (`cancelled`); `formattedDate` uses `parseISO` + `es` locale — test `2026-03-01` stays the 1st in non-UTC TZ; charts with `[]` render empty state, with one point, with huge values; KPI division by zero. Effort: **M (4 h)**.

**M3. Chat — `services/chat.ts:124-210`, `ChatPanel.tsx` (747 lines)**: `streamChat` is a pure async generator and very testable: no token → error event; no user message; `fetch` throws; non-OK with JSON `detail` / non-JSON body; SSE split across chunks (`data:` line cut mid-JSON); malformed line ignored; stream ends without `done` → synthetic error; `done`/`error` terminates; `messages.slice(-10)`; 429 usage limit. No abort support exists (no `AbortController`): closing panel mid-stream or unmount cannot cancel — worth a test documenting behavior. ChatPanel: render loading/empty history/error, root vs normal usage counter, memory CRUD errors (`deleteMemoryItem` ignores `res.ok`, `chat.ts:101`). Effort: service **S–M (2–3 h)**, panel **L (5 h)**.

**M4. Exercise catalog / admin / standardize — `ExerciseLibrary.tsx` (703), `AdminPanel.tsx` (446), `StandardizeExercises.tsx` (385), `ExerciseRequestSection.tsx`, `RequestModals.tsx`, `RequestExerciseCTA.tsx`**: 0%. Cases: request form validation (empty name, duplicate, too long, whitespace trim), submit success/failure toast, request list loading/empty/error, admin approve/reject (optimistic update rollback on error), standardize preview → confirm → partial failure, search/filter with accents, pagination boundaries (`ITEMS_PER_PAGE=10`, 0, 10, 11 items). Effort: **L (8–10 h)** total; request section + CTA first (**M, 3 h**).

**M5. Media modal — `context/ExerciseModalContext.tsx:46-62`, `ExerciseModal.tsx`**: cache hit vs miss, `hasContent` false → "configure API keys" message, fetch error, close while loading, rapid open of A then B (stale response for A must not render in B), `onError` of `<img>` hides container, no videos. Effort: **M (3 h)**.

**M6. Sync diagnostics** is the best-tested area (82%); remaining lines `syncDiagnostics.ts:76-80,205,213,219` — **S (0.5 h)**.

**M7. `env.js` / runtime config**: `config.ts` is well covered (only line 40 branch). Missing: `docker/entrypoint.sh` escaping (quotes, backslash, `<`, newline in env var → valid JS, `</script>` can't break out), empty values, `API_URL` fallback. Shell test via `sh entrypoint.sh` with a temp `ENV_FILE` is awkward (paths hard-coded), so use the Docker image in CI: build, `docker run -e BACKEND_URL='a"b'`, `curl /env.js`, eval in node. Effort: **M (2 h)**. Also `App.tsx:150` throws when no Google client ID — test that the error surfaces rather than a white screen (**S**).

### LOW

- `Login.tsx` (Google code → `loginWithGoogle`, error state, redirect when already logged in) — **S (1.5 h)**.
- `Layout.tsx:30-44` AI health badge with `AbortSignal.timeout` (healthy/unhealthy/timeout) and `BackendWakeup.tsx` (retry until OK, timeout message, cancel on unmount) — **S (1.5 h)**.
- `ToastContext` (auto-dismiss with fake timers, stacking) — **S**.
- Pure utils at 0%: `utils/*Formatters.ts`, `*Analytics.ts`, `*Filters.ts`, `calendar/helpers.ts` (20%), `chartUtils.ts`, `WheelPicker` — table tests, **S (2 h)** total, best ROI per line.
- Chart components (Recharts) — render with empty/one/many points only as smoke tests; do not assert SVG internals.
- `Skeleton`, `ErrorState`, `PeriodSelector`, `FilterButton` trivial components — skip or one test each.
- Accessibility: no test uses `getByRole` consistently for forms; add as part of the above.

## 3. Tests that assert too little / over-mock

- `pages/Calendar.test.tsx:13-80` mocks **10 collaborators** (header, grid, legend, both modals, DayDetailModal, ErrorState, `useWorkoutEdit`, `useCalendarModals`, ToastContext). It validates the sync orchestration logic well (correlation IDs, step order, StrictMode replay) but would stay green if the grid, modals or toast wiring broke. Keep it, but add one integration-style test with real children.
- `services/healthConnection.test.ts:3-39` mocks `api` and asserts URL only: it cannot catch interceptor/auth behavior; no error-path test (4xx/5xx/network).
- `useCalendarWorkouts.test.tsx` tests latest-wins and refresh failure; no unmount, no `AbortError`, no date-range arguments assertion.
- `HealthResult.test.tsx` and `healthReasons.test.ts` check a lookup table; fine, but the router/query-string integration with `HealthPage` is untested.
- No test uses MSW or a fake adapter, so **no test goes through real axios**; every service is mocked at module level. Recommended: add MSW (or `axios-mock-adapter`) once and reuse it for C1, M1, H2–H4.
- Vitest config has no `coverage` block and no threshold; `setup.ts` is the only shared setup. Recommend adding `@vitest/coverage-v8` and a ratcheting threshold (e.g. start at 10% and raise as tests land), and running it in `ci.yml` so the number is visible.

## 4. Cross-cutting missing scenarios

- **Slow/aborted requests**: only `BackendWakeup`/`Layout` use `AbortSignal`; axios calls have no timeout or abort anywhere (`api.ts:7-11`). Tests: request exceeding timeout shows error, not infinite spinner.
- **Race on fast navigation**: guarded in `useAnalyticsData`, `useCalendarWorkouts`; **not** guarded in `useHealthData`, `useExerciseData` (visibility refetch), `Workouts.tsx`, `ExerciseModalContext`.
- **Dates/timezones**: ~25 `new Date(...)` sites; four `toISOString().slice(...)` patterns on local dates (see H3). Run the suite additionally with `TZ=America/Los_Angeles` and `TZ=Pacific/Auckland` in CI.
- **Form validation**: height (`updateProfile`), weight entry, exercise request, feedback, create event, memory key/value — all untested.

## 5. Would an E2E smoke suite (Playwright) help?

Yes, for things unit tests structurally cannot catch:
1. The real cookie-based refresh flow (`withCredentials`, `SameSite`, CORS to the backend, `/auth/refresh` returning an HttpOnly cookie) — jsdom has no real cookies/CORS.
2. The Docker image: `env.js` generated by `entrypoint.sh`, nginx SPA fallback for deep links (`/salud`, `/health-success`), security headers/CSP actually allowing the YouTube iframe, OSM tiles and Google script.
3. OAuth redirect round trip for Google Health (`/health-success`, `/health-error?reason=…`) and Google login popup.
4. Route guards with real navigation: logged-out deep link → `/login`, normal user cannot reach admin UI, `has_calendar=false` setup path.
5. Layout/responsive breakage and Recharts rendering in a real browser (jsdom has no layout; ResponsiveContainer renders 0×0).
It would not replace C1–C3/H-level unit tests (it cannot force refresh races or 500s cheaply). Suggested smoke set (not built): login stub → dashboard loads; deep link reload; 401 → refresh → page still loads (stubbed backend); root vs non-root Settings; health-error page. Effort to build later: ~1–2 days incl. CI.

## 6. Suggested order

1. C1, C2, C3 (≈ 9 h) — biggest blast radius.
2. H1 (+ `url.ts`) and H2 (error states) — fix-then-test, small diffs.
3. H3, H4, M3 service part, M1 — mostly mechanical once MSW is in.
4. Coverage provider + threshold in CI; then M2, M4, M5, H5.
5. E2E smoke after C1–C3 land.

## 7. Mapping to course notes (EGC, chapter 4 "Pruebas de software")

**Test oracles (4.2.1).** A test is input + observed output + oracle. Several existing tests have a weak oracle: `healthConnection.test.ts` asserts only the URL called, never the returned value on error; `Calendar.test.tsx` asserts call order but not what the user sees. For the new tests, state the oracle explicitly: the *rendered* state (loading → list → empty message → error + retry) for H2/H3, and the *outgoing request* (Authorization header, one `/auth/refresh`) for C1. CRUD (4.4.4) gives the oracle for M4: read back after create/approve/delete, plus disallowed operations (delete twice, update nonexistent, read without permission).

**Levels and pyramid (4.3, 4.3.7).** The suite is an inverted pyramid with no base: 31 tests, 6% coverage, and the only broad test (`Calendar.test.tsx`) is a pseudo-integration test. Base first: pure units (`url.ts`, formatters, filters, `streamChat`, `useTimeEdit`). Middle: services through a fake HTTP adapter (C1, M1) and pages with real children (C2, H2–H4). Top, few and slow: E2E/system smoke (section 5) for what only the whole system shows: cookies/CORS, nginx + `env.js`, OAuth redirects. The notes' CI idea applies: fast tiers on every PR, the E2E tier after them.

**Test doubles (4.3.6).** The notes warn that a double only proves what our code does when the collaborator answers X; it "does not replace integration tests". That is exactly the over-mocking in §3: `healthConnection.test.ts` mocks `api`, so the interceptor never runs, and `Calendar.test.tsx` mocks 10 collaborators. Rule for the new work: double only the network boundary (MSW or axios adapter, plus fake timers/clock), never our own components or hooks.

**Equivalence partitions and boundaries (4.4.1, 4.4.2).**
- `safeImageUrl` (H1): partitions {https, http, other scheme, protocol-relative, empty/null}; boundaries `https://` exactly, `HTTPS://`, `https:/`.
- Event form (H5): end < start, end = start, end = start + 1 min; empty vs 1-char vs max-length title.
- `useHealthData` windows (H3): `days` 364/365/366 (the `d < 365` branch), plus `ITEMS_PER_PAGE` 9/10/11 in Workouts.
- Dates: 23:59/00:00 local on a DST day and a month end; this is the known-error technique of 4.4.5 (time zones), already visible in four `toISOString().slice()` sites.

**Pair-wise (4.4.3).** Permission × state is where the app branches. Parameters: role {root, normal}, health {not connected, connected, reconnect_required}, calendar {has, none}, data {loading, empty, error, ok}. Full product is 2×3×2×4 = 48; a pair-wise set covers every pair in ~12 cases. Use it for Settings/HealthPage/ProtectedRoute (C2, C3, H4) instead of 48 hand-written tests.

**Coverage as false security (4.4.6).** Both directions of the notes apply. 6% with `api.ts` at 0% is the "critical function at 0%" signal, which justifies C1–C3. But the target must not be a percentage: `useCalendarWorkouts.ts` shows 100% and still misses unmount/abort. So: add the coverage provider as a map of unexercised code, use delta coverage on PRs, and do not set a high global gate. Quality check on new tests: each asserts an oracle (4.2.1), not just executes lines.

**Re-ranking.**
- **H1 → Critical/quick win:** a documented rule (CLAUDE.md) is violated and the fix is a boundary-value test + one line; known-error class (4.4.5).
- **Timezone/date part of H3 and H5 → raised** to High-first within those items: cheap boundary tests, historically bug-prone, and no pyramid base catches them.
- **E2E smoke:** stays after C1–C3 (it needs the base), but its Docker/`env.js` check (M7) is raised to Medium-high because no unit level can see it.
- **Chart/trivial component tests:** lowered; they raise coverage without a meaningful oracle.
- **M1 (service contract tests) → High:** with a fake adapter they are the middle tier of the pyramid and also serve as oracle for C1.
