# Frontend refactor audit — 2026-12-24

Scope: `src/` at `origin/main` `2cbcba8`. Goal: smaller, single-purpose modules with **no behaviour change**.
Rules for every item: tests stay green, characterization tests first where coverage is missing, ~400 changed lines per PR.

## 1. God components and pages (non-test lines)

| Lines | File | What it mixes |
|---:|---|---|
| 897 | `components/chat/ChatPanel.tsx` | AI cold-start polling, usage countdown, memory CRUD form, history load, SSE streaming, bubbles and layout — 17 `useState`, 5 effects |
| 596 | `components/calendar/CreateEventModal.tsx` | date picker, single-event form, weekly split planner, payload builders, validation. **No test file** |
| 521 | `components/settings/AdminPanel.tsx` | tab shell + `RequestsPanel` + `AdminEditForm` + a private `MuscleDropdown` |
| 472 | `components/health/WeightSection.tsx` | data loading, form state, chart, KPI cards |
| 441 | `components/settings/ExerciseRequestSection.tsx` | three request lists, inline edit form, load/error state ×2 |
| 419 | `pages/StandardizeExercises.tsx` | data loading, selection state, merge call, list and merge panel |
| 409 | `components/calendar/DayDetailModal.tsx` | shell, view/edit/delete/time-edit modes; 12 props |
| 376 | `pages/Calendar.tsx` | sync orchestration (4-phase) inside the page |
| 364 | `pages/Workouts.tsx` | data loading, filter state, filtering logic, pagination, list |
| 357 | `pages/Settings.tsx` | calendar list/selection/sync, height form, sections |

## 2. Logic that belongs in hooks or services

- `pages/Workouts.tsx`: fetch + filter + pagination in the page → `useWorkoutHistory` + pure `filterWorkouts` (testable).
- `pages/Settings.tsx`: calendar loading, selection and sync (`useState<any[]>`) → `useGoogleCalendars` with a typed `GoogleCalendar`.
- `ChatPanel.tsx`: wake-up polling → `useAiWakeup`; usage + countdown → `useChatUsage`; memories → `useChatMemory`.
- `CreateEventModal.tsx`: `buildEventTimes`, `buildSingleEvent`, `buildWeeklyEvents`, validators are pure and untested → `eventBuilders.ts`.
- `pages/Calendar.tsx`: the multi-phase sync sequence → `useCalendarSync` (pass 2).
- `WeightSection.tsx`, `StandardizeExercises.tsx`, `ExerciseRequestSection.tsx`: fetch + list state inline → hooks (pass 2).

## 3. Duplicated UI to share (atomic design)

- `MuscleDropdown` exists twice (`AdminPanel.tsx`, `ExerciseRequestModals.tsx`), same behaviour, different size → one `exercises/MuscleSelect`.
- Collapsible "approved/rejected" request lists repeated in `ExerciseRequestSection` and `AdminPanel` (pass 2).
- Confirm-then-act button pairs (`DataResetPanel`, `HealthConnectionSection`, `ExerciseRequestSection`) → `ui/ConfirmButton` (pass 2).
- Ad-hoc skeletons: `ExerciseDetail.DetailSkeleton`, one `animate-pulse` div in `Settings.tsx`; the rest use `ui/Skeleton` (pass 2).

## 4. Dead code

- `components/health/chartUtils.ts#fmtTime` — never referenced.
- `constants/colors.ts#AZM_ZONES` — never referenced.
- Exported but only used inside their own file (de-export, no behaviour change): `useExerciseSearch` constants and types, `muscleFigureMap` `FIGURE_*` (kept: used internally), type-only exports listed by `ts-prune` style scan (low value, left alone).

## 5. Fitbit leftovers

None remain in code: no `useFitbitHealthData`, `services/fitbit` or `pages/FitbitHealth`. The only mentions are `docs/pending-work.md` history, and test fixtures. The sync-diagnostics `stage` values (`ServerSyncStage`) are **backend codes**, provider-neutral, not leftovers.

## 6. Inconsistent states (4-state rule: loading / success / empty / error)

- Silent `catch {}` / `.catch(() => {})`: 10 places (`ExerciseSearch` muscles, `useMuscleLabels`, `useCalendarWorkouts`, `AdminPanel` pending badge, …). Most are deliberate (optional data); each needs a comment, the rest a visible error (pass 2).
- `ExerciseRequestSection` shows two inline amber banners, other lists use `ErrorState` → unify on one error component (pass 2).
- `window.confirm` in `ExerciseRequestSection` vs inline confirm panels elsewhere (pass 2).

## 7. Prop drilling

- `Calendar` → `DayDetailModal` → `EditBody`: 12 props through three levels (`draftSets`, `onDraftChange`, edit/save/cancel). Introduce a small `DayEditContext` or move edit mode into `useWorkoutEdit` consumed by the modal (pass 2).

## 8. Pass 1 plan (this PR series, each from the latest `origin/main`)

1. `chore/remove-dead-code` — section 4, plus de-export of internal-only symbols.
2. `refactor/chat-panel-hooks` — `useAiWakeup`, `useChatUsage`, `useChatMemory`, `ChatMemoryPanel`; existing ChatPanel tests are the safety net.
3. `refactor/create-event-modal` — characterization tests for the builders, then split into `DatePicker`, `SingleEventPanel`, `WeeklySplitPanel`, `eventBuilders.ts`.
4. `refactor/admin-panel` — shared `MuscleSelect`, `AdminRequestsPanel`, `AdminEditForm` in their own files; AdminPanel keeps only the tab shell.
5. `refactor/workout-history-hook` — `useWorkoutHistory` + pure `filterWorkouts` (+ tests) out of `pages/Workouts.tsx`.
6. `refactor/settings-calendars-hook` — `useGoogleCalendars` with typed calendars out of `pages/Settings.tsx`.

## 9. Left for pass 2

`useCalendarSync`, `DayDetailModal` modes + prop drilling, `WeightSection`, `StandardizeExercises`, `ExerciseRequestSection` hooks, shared `ConfirmButton` and collapsible request list, error-state unification, silent catches, `Settings.tsx` section split.

## 10. Pass 2 result

Each item was one behavior-preserving branch from `origin/main`; existing tests were the safety net and new tests were added where the extracted piece had none.

| Item | Branch | Outcome |
| --- | --- | --- |
| Fallback literals ("Sin grupo", "Otro", 2 toasts) | `feat/i18n-fallback-literals` | i18n keys; the hard-coded text scan now catches bare literals in `addToast`/`set*Error` calls and prose-like ternary/`??` branches |
| `useCalendarSync` | `refactor/use-calendar-sync` | `Calendar.tsx` 376 → 209 lines |
| `DayDetailModal` prop drilling | `refactor/day-detail-context` | 11 props → 5; the edit controls travel as one `WorkoutEditControls` object (composition, not Context: only two levels) |
| `WeightSection` | `refactor/weight-section` | 472 → 205; `WeightEntryForm`, `WeightChart`, `KpiCard`, pure `weightMetrics.ts` |
| `StandardizeExercises` | `refactor/standardize-exercises` | 419 → 57; `useStandardizeExercises` + three presentational parts |
| `ExerciseRequestSection` | `refactor/exercise-request-section` | 441 → 286; `useExerciseRequests`, `RequestSummary` (was copied 3 times), `RequestInlineEditForm` |
| Collapsible list | `refactor/collapsible-list` | `ui/CollapsibleSection`; `AdminRequestsPanel` never had one, the only consumers were the approved/rejected lists |
| `ConfirmButton` | `refactor/confirm-button` | `ui/ConfirmButton`, used by `HealthConnectionSection` |
| Error state + silent catches | `refactor/error-state-and-catches` | `ErrorState variant="inline"`; 3 silent catches now toast, 3 more commented as deliberate, the rest already were |
| `Settings.tsx` + skeletons | `refactor/settings-sections` | 313 → 49; `ProfileSection`, `GoogleCalendarSection`; ad-hoc `animate-pulse` blocks replaced by `SkeletonBlock` |

### Deliberately skipped

- `DataResetPanel` has no confirmation step at all (a single click). Adding one is a product decision, not a refactor.
- `ExerciseRequestSection` still uses `window.confirm` for deleting a request; swapping it for `ConfirmButton` changes the interaction.
- Skeletons that are `glass-card` + `rounded-2xl` (`WeightSection`, `HealthPage`) were not moved to `SkeletonBlock`: its default `rounded-xl` would fight the class order.
- `TimeEditView` in `DayDetailModal` still calls `groupWorkoutSets` without `t`; a one-line follow-up once the fallback-literals branch is merged.
