# Architecture — gymhub-frontend

React/Vite/TypeScript single-page app. It consumes the REST API of `gymhub-backend` and the chat
endpoints of `gymhub-ai`. Project-wide docs: <https://github.com/gymhub-org/.github>.

## Packaging and delivery

- **`public/env.js`** — Loaded by `index.html` before the app; sets `window.__ENV__`. Empty in development.
- **`Dockerfile`** — Multi-stage: Node build, then `nginx-unprivileged` (non-root, port 8080) serving `dist/` with SPA fallback.
- **`docker/`** — `nginx.conf` (cache policy, gzip, SPA fallback), `security-headers.conf`, `entrypoint.sh` (renders `env.js` from `BACKEND_URL` (fallback `API_URL`), `AI_URL`, `GOOGLE_CLIENT_ID` and `health.json` served at `GET /health` from `APP_VERSION`/`GIT_COMMIT`, then starts nginx).
- **`.github/workflows/`** — `ci.yml` (PRs to `main` only: changes filter, Node checks, reusable commit lint / Trivy / Docker CI, `ci-ok` aggregator), `release.yml` (semver tag: calls the org reusable release workflow), `dependabot.yml` (weekly action updates).

## Source (`src/`)

- **`App.tsx`** — React Router setup with `ProtectedRoute` (redirects to `/login` if unauthenticated; a Google Calendar is optional and is connected from Settings, including creating a new one via `components/settings/CreateCalendarForm.tsx`). `ProtectedRoute` and `AppRoutes` are exported for tests. `CALENDAR_CACHE_KEY` constant exported here.
- **`config.ts`** — Single source of runtime configuration (`config.apiUrl`, `config.aiUrl`, `config.googleClientId`). Reads `window.__ENV__` first, falls back to `import.meta.env.VITE_*`. Never read `import.meta.env` anywhere else.
- **`context/AuthContext.tsx`** — Auth state: JWT in `localStorage`, `useAuth()` hook.
- **`context/ToastContext.tsx`** — Global toast notifications with optional per-toast duration, `useToast()` hook.
- **`context/ExerciseModalContext.tsx`** — Global exercise detail modal with in-memory cache, 4 states (loading/success/empty/error), `useExerciseModal()` hook.
- **`services/`** — Axios-based API clients: `api.ts` (base client + 401 interceptor), `auth.ts`, `healthConnection.ts` (Google Health OAuth: `/auth/health`, `/auth/health/status`), `health.ts` (provider-neutral `/health/*` data routes), `workout.ts`, `exercise.ts`, `analytics.ts`. `syncDiagnostics.ts` validates correlation IDs, normalizes Google Calendar, Google Health (`GOOGLE_HEALTH_*` and `HEALTH_*` codes), persistence, HTTP, and UI sync failures, prioritizes issues, and selects safe Spanish copy.
- **`test/setup.ts`** — Shared Vitest/jsdom cleanup for React Testing Library.
- **`test/fakeHttp.ts`** — `installFakeHttp(handler)` swaps the transport of the real axios instance (network boundary) so tests exercise interceptors and services unmocked. Records method, url, params, body, `Authorization` and `X-Correlation-ID` of each request.
- **`utils/setModel.ts`** — set model helpers: tracking types, the inputs each one needs (`FIELDS_BY_TYPE`), `buildSetFields` (typed text → API fields), `payloadFromStoredSet` (re-send a stored set in the shape it has) and `formatExerciseSets` (card chips: `40x10`, `3x20s`, legacy `value`+`measurement` fallback). `EditBody` renders one row per set with the inputs of the exercise's `tracking_type` (declared, else inferred from its sets, else `weight_reps`). `analytics.getVolumeTrend` annotates `volume_kind` (`legacy`|`load`) and `VolumeTrendChart` draws them as separate series.
- **`components/settings/LanguageSection.tsx`** — language select (`PUT /users/me/locale`, then `refreshUser` so the select shows the stored value); **`PendingMappingPanel.tsx`** — admin tab "Pendientes": `GET /exercises/pending` with approve (`POST /exercises/{id}/approve`) and merge (existing `POST /exercises/standardize`), four states.
- **`components/muscle/`** — `MuscleFigure` (props `primary`, `secondary`, `labels`, `initialView`): body figure with a front/back toggle (`aria-pressed`), text list + `aria-label` with the roles, drawing `aria-hidden`; a group that is primary is never drawn as secondary. `muscleFigureMap.tsx` is the only file that knows `react-muscle-highlighter` (bundled, no CDN; `noExternalUrls.test.ts` enforces it). Not wired into `ExerciseModal` yet (phase 6c).
- **`i18n/`** — own tiny `t()` with typed bundles (`es.ts` is the reference and the fallback, `en.ts` is `Partial` but must cover every `es` key). `translate(locale, key, vars)` replaces `{name}` placeholders; `I18nProvider` (inside `AuthProvider`) uses the profile `locale`, `es` when none/unsupported; `useT()` gives `{t, locale, date, relative, number, shortDate}` and renders Spanish without a provider (`StaticI18nProvider` fixes a locale in tests). `format.ts` (`makeFormatters`) is the only place importing `date-fns/locale` or calling `toLocale*String` with a locale; everything else goes through `useT()`. Plain (non-hook) helpers take an optional `t: Translate = translateEs`; constants hold `labelKey: MessageKey` instead of text. Add a key to `es.ts` first, then `en.ts`. **Every user-visible string in the app is in the bundles**, including the legal pages. Exercise and muscle names come from the API `display_name`.
- **`i18n/legal.ts` + `components/legal/LegalPage.tsx`** — the Privacy Policy and Terms of Service are data per language (`legalDocument(locale, kind)`: title, date, sections of paragraphs/lists with `**bold**` and `[label](url)` markup), rendered whole by `LegalPage`; `PrivacyPolicy` and `TermsOfService` are thin wrappers. English is the authoritative text; the Spanish one carries the note "Esta es una traducción; prevalece la versión en inglés." Edit both languages together (a test checks they keep the same shape and links).
- **`i18n/noHardcodedText.test.ts`** — TypeScript-AST scan of `src/**` that fails on JSX text, text-bearing attributes (`aria-label`, `title`, `placeholder`, `alt`, `label`), text-like object properties (`label`, `title`, `message`, …), toast/`setError`-style calls, any literal that reads as Spanish prose, and any `date-fns/locale` import or `toLocale*String` outside `i18n/`. Exceptions live in `i18n/hardcodedTextAllowlist.ts` (`ALLOWED_FILES`, `ALLOWED_TEXTS` as `path::text`), each with a reason. `i18n.test.tsx` checks that `es` and `en` have the same keys and placeholders.
- **`components/exercises/ExerciseSearch.tsx`** (+ `hooks/useExerciseSearch.ts`, `hooks/useMuscleLabels.ts`) — search and browse over the whole catalog through `GET /exercises/search` (`q`, `muscle`, `limit`, `offset`; names and aliases in any language, accent-insensitive). Search box (debounced, a newer request cancels the previous one) + muscle filter chips (from `GET /muscles`, optional: search still works without them) + results with `display_name`, the muscle in the user's language, and an "also «alias»" hint when `matched_name` differs. Four states: skeleton, results with "show more" paging, empty, error with retry. `pending` exercises and `excludeIds` are never offered. Used by `EditBody` ("Añadir ejercicio" adds an empty set of the picked exercise, or one more set when it is already in the workout), the `Exercises` page ("Buscar en la biblioteca" opens the detail modal) and the admin `CatalogPanel`. `displayName(x)` in `services/exercise.ts` is the localized name with the stored one as fallback.
- **`components/exercises/ExerciseDetail.tsx`** — rendered inside `ExerciseModal` above the (unchanged) media block (the modal header owns the title): `GET /exercises/{id}` → muscle chips + tracking type, then a compact row with a small `MuscleFigure` on the left and info badges + numbered steps on the right (stacked on mobile). Four states: layout-mirroring skeleton, success, empty (legacy exercise: small centred figure + "no instructions yet" line), error with retry. All texts and enum labels come from the `exercise.detail.*`, `exercise.info.*`, `exercise.value.*` and `exercise.tracking.*` bundle keys through `exerciseInfoLabels.ts` (pure functions taking `t`).
- **`utils/url.ts`** — `safeHttpsUrl` / `safeImageUrl` (https-only) and `youtubeEmbedId` (validated 11-char id), used by `ExerciseModal`, `Layout`, `Sidebar`, `Settings`. Calendar diagnostics are covered at pure service, race-safe hook, and page orchestration boundaries.

### Pages (all protected unless noted)

| Route             | Page                 | Purpose                                                                                                                             |
| ----------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | `Analytics.tsx`      | Dashboard with KPI cards, charts, health section                                                                                    |
| `/workouts`       | `Workouts.tsx`       | Workout history with muscle/health-data filters and pagination                                                                      |
| `/calendar`       | `Calendar.tsx`       | Monthly calendar synced with Google Calendar                                                                                        |
| `/ejercicios`     | `Exercises.tsx`      | Exercise library with muscle filter pills and media cards                                                                           |
| `/health-success` | `HealthResult.tsx`   | Landing page after the Google Health consent succeeds                                                                               |
| `/health-error`   | `HealthResult.tsx`   | Landing page after a failed consent; `?reason=<CODE>` is mapped to a fixed message by `utils/healthReasons.ts` (never rendered raw) |
| `/salud`          | `HealthPage.tsx`     | Google Health data: activity, sleep, heart rate charts                                                                              |
| `/settings`       | `Settings.tsx`       | Account, integrations, exercise management, admin panel                                                                             |
| `/login`          | `Login.tsx`          | Google OAuth sign-in _(public)_                                                                                                     |
| `/privacy`        | `PrivacyPolicy.tsx`  | Privacy policy _(public)_                                                                                                           |
| `/terms`          | `TermsOfService.tsx` | Terms of service _(public)_                                                                                                         |

### Key Components

- **`Layout.tsx`** — Wraps all authenticated pages; sidebar + main content area.
- **`Sidebar.tsx`** — Navigation links, user avatar, logout.
- **`BackendWakeup.tsx`** — Pings the backend health endpoint on load and shows an overlay while it is unreachable.
- **`OnboardingTutorial.tsx`** — First-run guided tour.
- **`ExerciseModal.tsx`** — Overlay with exercise media (Pexels image + 2 YouTube iframes); triggered via `ExerciseModalContext`.
- **`components/chat/`** — `ChatPanel` (layout, messages, streaming) composed from `hooks/useAiWakeup` (ai-server cold-start health polling, retry, failure window), `hooks/useChatUsage` (message allowance + reset countdown) and `ChatMemoryPanel` (remembered facts: list, add/edit/delete).
- **`components/analytics/`** — KPICards, WeightProgressCard, FrequencyAnalysisCard, WorkoutFrequencyChart, VolumeTrendChart, DurationHistogram, MuscleBalanceChart.
- **`components/calendar/`** — CalendarGrid, CalendarHeader, DayDetailModal, CreateEventModal, CardioUploadModal, WorkoutBodies, WorkoutIndicator, RouteMap.
- **`components/health/`** — HealthKpiCards, ActivityCharts, SleepCharts, StepsChart, CaloriesHeartRateChart, and sub-components.
- **`components/workouts/`** — WorkoutCard (header + body + icon), HealthMetricsCompact, HealthMetricsGrid, HealthZonesBar.
- **`components/exercises/`** — FilterButton, RequestExerciseCTA (request-an-exercise/muscle entry point at the bottom of the Ejercicios page), ExerciseRequestModals (shared request modals, also imported by Settings' ExerciseRequestSection).
- **`components/settings/`** — HealthConnectionSection (connect / reconnect / missing scopes / disconnect, driven by `/auth/health/status`), CatalogPanel (read-only catalog search for the admin "Biblioteca" tab; the manual create/rename/delete UI and the database wipe are gone, the library is the standard catalog), DataResetPanel (calendar reformat only), AdminPanel (tabs: library, standardize, pending mapping, requests, data, feedback), ExerciseRequestSection.
- **`components/ui/`** — ToastContainer, Skeleton, PeriodSelector, ErrorState (shared error view with a retry CTA, used across Analytics, Salud and Calendar).

Key libraries: TanStack Query (server state), Recharts v3 (charts), Framer Motion (animations), Tailwind CSS v4, Lucide React (icons).
