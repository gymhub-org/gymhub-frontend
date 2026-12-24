# Screen audit — 2026-12-24

Audit of every screen against [`anti-slop-principles.md`](./anti-slop-principles.md). Read-only: no source
was changed. Line numbers refer to `main` at `473bbc2`. Counts come from `rg` over `src/pages` and
`src/components` (tests excluded). "Card-per-title" means a heading wrapped in its own bordered/filled box.

The visual identity is not final, so each screen below gives the **structure** it should have, not final
styling.

## 0. What the whole app has in common

| Finding                                                                                                                                                                                                                                                                                                                                               | Evidence                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| No type scale. 70 % of all text is `text-xs` (359 of 509 size classes), almost always `font-bold tracking-wide`; titles jump between `text-4xl` (6 pages), `text-xl`, `text-lg`, `text-sm`.                                                                                                                                                           | `rg "text-(xs\|sm\|…)"`                                                                   |
| Three unrelated heading recipes for the same job: page title `text-4xl font-bold` (Analytics, Health, Workouts, Exercises, Settings, Standardize), card title `font-bold text-lg` (Analytics cards), section title `text-sm font-bold tracking-tighter` (Settings cards), plus `text-xl` (Calendar, Weight) and `text-base` (Health `SectionHeader`). | see per-screen                                                                            |
| Every page title has a grey restating subtitle (`text-xs font-bold text-slate-500 mt-2`) except Calendar and legal.                                                                                                                                                                                                                                   | `en.ts:21,204,392,547,583,869`                                                            |
| An icon tile (`w-8…w-12 h-… bg-X/10 rounded border border-X/20`) in front of almost every heading: more than 30 occurrences.                                                                                                                                                                                                                          | `rg "items-center justify-center" src/pages src/components`                               |
| Illegible secondary text: `text-slate-600` is used 84 times (2.4:1 on the card colour) and `text-slate-700` 11 times (1.8:1). `text-slate-500` (186 times) is 3.8:1. WCAG AA needs 4.5:1.                                                                                                                                                             | contrast computed from `index.css` tokens                                                 |
| Motion everywhere: staggered `motion.div` entrance on KPI tiles, charts, exercise cards, hover zoom on icon tiles.                                                                                                                                                                                                                                    | `ChartCard.tsx:19`, `HealthKpiCards.tsx:137`, `Exercises.tsx:176,198`, `KPICards.tsx:107` |
| Tracking is inconsistent: 179 × `tracking-wide`, 36 × `tracking-tight`, 11 × `tracking-tighter`, plus five one-off `tracking-[…em]` values.                                                                                                                                                                                                           | `Login.tsx:63,112`, `CalendarGrid.tsx:33`, `CalendarHeader.tsx:50`, `KpiCard.tsx:34`      |
| Radius is already under control (tokens cap everything at 12 px): 179 `rounded-md`, 87 `rounded-lg`, 38 `rounded-full`, 15 bare `rounded`, 2 `rounded-sm`. The bare `rounded` and `rounded-sm` are the only strays.                                                                                                                                   | `index.css:29-34`                                                                         |
| Shadows: 20 × `shadow-lg`, 3 × `shadow-xl`, many on non-floating elements (buttons, tabs, avatars).                                                                                                                                                                                                                                                   | §1                                                                                        |
| `glass-card` is already flat (`index.css:68-72`); the name lies, and it is used 36 times, so nearly everything is a card.                                                                                                                                                                                                                             | `rg -c glass-card`                                                                        |

## 1. Screens

### App shell and sidebar — `Layout.tsx`, `Sidebar.tsx`

Priority: the page content. The shell should disappear.

| Pattern                                                                                                                               | Where                                |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Glassmorphism: `backdropFilter: blur(32px)` on a translucent sidebar                                                                  | `Sidebar.tsx:38-44`                  |
| Mobile top bar blur                                                                                                                   | `Layout.tsx:61` (`backdrop-blur-sm`) |
| Logo in a tinted tile with border                                                                                                     | `Sidebar.tsx:50-57`                  |
| Every nav item has its own icon tile (`w-8 h-8 rounded-md`) inside a pill, plus a dot indicator: three markers for one "active" state | `Sidebar.tsx:78-109`                 |
| User card with border, version below it                                                                                               | `Sidebar.tsx:116-148`                |
| Chat FAB with `shadow-lg` + `hover:scale-105`                                                                                         | `Layout.tsx:117`                     |
| Dot-grid page background                                                                                                              | `Layout.tsx:56`, `index.css:97-103`  |
| Mobile logo repeated in a tile                                                                                                        | `Layout.tsx:69-74`                   |

Redesign: flat sidebar (`bg-background border-r`), text labels with a 16 px icon, active state = one
cue (text colour or a 2 px left rule), no tiles, no blur, no dot. Drop the dot-pattern. FAB loses the
shadow and the scale.

### Health — `HealthPage.tsx` and `components/health/*`

Priority: today's trend (is sleep/activity/weight moving the right way?) and the weight log.

**Why the headers overlap the content (reproduced; exact cause).**
The page root is `space-y-8` (`HealthPage.tsx:77`), but it only spaces its _direct_ children: the header
block and `<Reveal>` (`:101`). Inside `Reveal` the four sections are siblings in a bare fragment
(`:144-157`):

```tsx
<>
  <HealthKpiCards …/>        // grid
  <ActivityCharts …/>        // div.space-y-6 → SectionHeader + charts
  <SleepCharts …/>           // div.space-y-6 → SectionHeader + charts
  <WeightSection />          // section.space-y-4 → h3 header + …
</>
```

`Reveal` renders a single `motion.div` (`ui/Reveal.tsx:18`) with no layout class, so these four have
**zero** vertical gap. Measured in the running app (1024 px wide, mock data): KPI grid bottom = Activity
top = 357 px; Activity bottom = Sleep top = 1122 px; Sleep bottom = Weight top = 2177 px. Each section
header ("Physical Activity", "Sleep", "Body weight") therefore sits glued to the bottom edge of the chart
card above it, which reads as the header overlapping the previous block. The "Body weight" `h3` also
renders at `text-xl` while the other two headers are `text-base` `SectionHeader`s, so it is the most
visibly crammed one (`WeightSection.tsx:97`).

Cheapest correct fix (belongs to the Health PR): give the fragment's parent the spacing, e.g. replace
`<>…</>` with `<div className="space-y-12">…</div>` (or add `className` to `Reveal`). Do not add margins
to the individual sections.

Other findings:

| Pattern                                                                                                        | Where                                                                          |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Restating subtitle "Sleep · Activity · Heart rate" under "Health"                                              | `HealthPage.tsx:84-86`, `en.ts:392`                                            |
| Sync status as a third line under the subtitle                                                                 | `HealthPage.tsx:87`, `SyncStatusDisplay.tsx:14`                                |
| Icon tile + title + hairline for each section header                                                           | `SectionHeader.tsx:10-14`, `ActivityCharts.tsx:27-33`, `SleepCharts.tsx:28-34` |
| Icon tile inside a card header (card title in its own tile)                                                    | `SleepLastEntry.tsx:62-71`                                                     |
| 4 KPI tiles, each with icon tile, coloured left stripe, hover zoom, staggered entrance                         | `HealthKpiCards.tsx:137-154` (stripe `:141`, icon tile `:144`)                 |
| 3–4 more tiles in the weight section: **7–8 tiles on one screen** (limit 6)                                    | `WeightSection.tsx:158-195`, `KpiCard.tsx`                                     |
| Tile label `tracking-[0.25em]` in a per-tile colour                                                            | `KpiCard.tsx:34`                                                               |
| Two different `KpiCard` components with the same name                                                          | `HealthKpiCards.tsx:93` vs `health/components/KpiCard.tsx`                     |
| Every chart wrapped in `ChartCard` with staggered entrance, then wrapped again in a `motion.div`               | `ChartCard.tsx:17-26`, `SleepLastEntry.tsx:56-60`                              |
| Inline title + subtitle ("Manual log · last 90 days") + its own period selector duplicating the page-level one | `WeightSection.tsx:96-119`                                                     |
| Skeleton is 4 identical `h-16` bars, not the shape of the content                                              | `HealthPage.tsx:104-110`                                                       |
| Empty `<p>` with centred grey text when one half has no data                                                   | `ActivityCharts.tsx:19-23`, `SleepCharts.tsx:19-23`                            |

Redesign outline:

1. Title row: `Health` + period selector + one quiet "Updated 24 Dec" text (replaces subtitle and sync line).
2. One metric strip (4 values max: steps/day, resting HR or calories, sleep h, sleep efficiency), plain
   `dl` with dividers, deltas in text. No icons.
3. Three sections spaced 48 px apart, each opened by a plain `h2`: Activity, Sleep, Weight. Charts sit on
   the page background where possible; a surface only around a chart plus its legend.
4. Weight: current value + delta as inline text above the chart; "Add entry" as a secondary button that
   opens the form inline. One period selector (the page's).
5. Merge the two `KpiCard`s into the shared `MetricStrip`/`StatTile`.

### Analytics — `Analytics.tsx` and `components/analytics/*`

Priority: the user's training trend, i.e. volume and frequency over the selected period.

| Pattern                                                                                                                                                                               | Where                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title "Performance Analysis" + subtitle "Data-driven training intelligence" (marketing copy; also the title wraps to two lines at 1024 px because of `text-4xl` next to the selector) | `Analytics.tsx:62-67`, `en.ts:203-204`                                                                                                                                                         |
| 4 KPI tiles with a 48 px icon tile, a coloured left stripe, `group-hover:scale-110`, `AnimatedNumber`                                                                                 | `KPICards.tsx:100-125`, stripe `:104`, tile `:107`                                                                                                                                             |
| Every chart card: 48 px icon tile + `text-lg` title + grey subtitle + right-aligned stat, i.e. title is a three-part block                                                            | `WorkoutFrequencyChart.tsx:45-67`, `VolumeTrendChart.tsx:68-90`, `MuscleBalanceChart.tsx:80`, `DurationHistogram.tsx:62-78`, `WeightProgressCard.tsx:71-75`, `FrequencyAnalysisCard.tsx:74-78` |
| Chart subtitles restate titles ("Weekly Frequency" / "Workouts per week"; "Muscle Balance" / "Weekly volume per muscle group"; "Frequency Analysis" / "Training distribution")        | `en.ts:153-201`                                                                                                                                                                                |
| Per-chart accent colour (accent, primary, secondary, emerald) with no meaning                                                                                                         | icon tiles above                                                                                                                                                                               |
| Section labels ("Trends", "Composition and consistency") in grey `text-xs` over a grid of equally-sized cards: no hierarchy, 6 equal cards                                            | `Analytics.tsx:14-20,104,125`                                                                                                                                                                  |
| `activeClass="bg-secondary shadow-lg "` on a selector                                                                                                                                 | `FrequencyAnalysisCard.tsx:91,100`                                                                                                                                                             |
| `PeriodSelector` default `shadow-xl` on the active pill                                                                                                                               | `PeriodSelector.tsx:19`                                                                                                                                                                        |

Redesign outline: title `Analytics` + period selector, nothing else. Metric strip of 4 (workouts,
volume, avg duration, PRs). Then one hero chart (volume trend) full width, and below it the remaining
charts as a plain two-column grid with a text title each, no icon, no subtitle, units in the axis. Load
performance (per-exercise) moves under a disclosure or its own tab.

### Calendar — `Calendar.tsx` and `components/calendar/*`

Priority: the month grid. (Another session is editing `DayDetailModal.tsx`; this audit does not list it.)

| Pattern                                                                                         | Where                                    |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Header is a bordered bar-card holding the title, month, icon tile and actions: card-per-title   | `CalendarHeader.tsx:36`                  |
| Icon tile before the title                                                                      | `CalendarHeader.tsx:39-41`               |
| Title hidden on mobile, month shown twice in different weights (`text-white sm:text-slate-500`) | `CalendarHeader.tsx:43-50`               |
| Sync phase text pulsing with `animate-pulse` and `tracking-[0.12em]`                            | `CalendarHeader.tsx:50`                  |
| Grid card `glass-card p-4 md:p-6` containing 42 bordered day boxes (cards inside a card)        | `CalendarGrid.tsx:28`, cells `:41,67-74` |
| Today/selected cell has `ring-2 … shadow-lg`                                                    | `CalendarGrid.tsx:69`                    |
| Weekday header `tracking-[0.1em]`                                                               | `CalendarGrid.tsx:33`                    |
| Legend is its own card between header and grid                                                  | `CalendarLegend.tsx:8`                   |
| Three stacked boxes (header bar, legend card, grid card) with `space-y-4`                       | `Calendar.tsx:138`                       |

Redesign outline: month title as `h1` with prev/next/today beside it, actions as icon buttons on the right,
all on the page background. Grid without an outer card; days separated by 1 px grid lines, not boxes;
today = filled number, event days = dots. Legend as one inline text row under the grid, or removed if the
dots are self-explanatory.

### Workouts (history) — `Workouts.tsx`, `components/workouts/*`

Priority: the most recent sessions, scannable.

| Pattern                                                                                                                                               | Where                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Subtitle "Session history — synced from Google Calendar" under "Workouts"                                                                             | `Workouts.tsx:93-95`, `en.ts:583`                |
| Section header ("Upcoming 3", "History 40") is a pill card with border, icon and a count badge inside it: the owner's "title in its own card" exactly | `Workouts.tsx:24-52`, used `:262,279`            |
| Icon tile + `text-xl` title + body in empty states                                                                                                    | `Workouts.tsx:217-223,238-243`                   |
| Each workout is a `glass-card` with a 44 px icon tile in its header                                                                                   | `WorkoutCard.tsx:27`, `WorkoutCardHeader.tsx:37` |
| Filter chips with their own borders/fills next to a filter button                                                                                     | `Workouts.tsx:105-130`                           |

Redesign outline: `Workouts` + filter button. Group the list by month with a plain text month heading
and a count in the same line ("December · 8"). A workout is a row (date, name, muscles, duration), not a
card; expand in place for details. The "Upcoming" group uses the same row with a quieter date.
(Coordinate with whoever edits `WorkoutCardBody.tsx`.)

### Exercises — `Exercises.tsx`, `components/exercises/*`

Priority: finding an exercise by muscle/name.

| Pattern                                                                                       | Where                              |
| --------------------------------------------------------------------------------------------- | ---------------------------------- |
| Subtitle "Exercise library with personal records and media"                                   | `Exercises.tsx:74-79`, `en.ts:547` |
| A search toggle button inside the title block, then a card with a grey hint line when opened  | `Exercises.tsx:80-90,91-95`        |
| Every muscle group header = icon tile (same dumbbell icon for all) + title + hairline + count | `Exercises.tsx:163-181`            |
| Every exercise = a `glass-card` with another icon tile (the same dumbbell again)              | `Exercises.tsx:210-215`            |
| Staggered scale-in entrance per card (`initial scale 0.97`, `delay`)                          | `Exercises.tsx:192`                |
| Empty state with 64 px icon tile                                                              | `Exercises.tsx:148-155`            |
| "Request exercise" CTA is a card with icon tile + heading + body                              | `RequestExerciseCTA.tsx:39-50`     |

Redesign outline: `Exercises` with the search field always visible (it is the priority). Below, groups
by muscle as a heading + simple list/grid of names with the PR value on the right; no per-item card or
icon. The request CTA becomes one text link at the end of the list.

### Settings — `Settings.tsx`, `components/settings/*`

Priority: language and integrations (the things a user actually changes).

| Pattern                                                                                                                                                                                                        | Where                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Subtitle "Account and integrations"                                                                                                                                                                            | `Settings.tsx:22-24`, `en.ts:21`                                                                                                                                                          |
| Eight stacked `glass-card` sections, each with an icon tile + `text-sm` title + grey description                                                                                                               | `GoogleCalendarSection.tsx:58-71`, `HealthConnectionSection.tsx:85-95`, `LanguageSection.tsx:35`, `FeedbackSection.tsx:42-48`, `ExerciseRequestSection.tsx:47-53`, `AdminPanel.tsx:85-93` |
| Profile card: 80 px avatar with `border-4`, `shadow-lg`, floating verified badge (`rounded-full bg-accent border-4 shadow-lg`), height field in a bordered box, `relative overflow-hidden group` for no reason | `ProfileSection.tsx:48-72`                                                                                                                                                                |
| Section titles are `text-sm font-bold tracking-tighter` while the page title is `text-4xl`: nothing in between                                                                                                 | `Settings.tsx:19`, sections above                                                                                                                                                         |
| Admin panel nests `StandardizeExercisesContent` which has its own `glass-card`s: cards inside a card                                                                                                           | `AdminPanel.tsx:82,126`, `StandardizeMergePanel.tsx:26`, `StandardizeExerciseList.tsx:23`                                                                                                 |
| Hard-coded `border-[#0f172a]` colour that is not a token                                                                                                                                                       | `ProfileSection.tsx:62`                                                                                                                                                                   |

Redesign outline: one column, `max-w-2xl`. Sections separated by 48 px of space and an `h2`, rows inside
as label / control pairs divided by hairlines (one surface per section at most, or none). Profile =
avatar + name + email in a line, no badge. Admin and request sections stay at the bottom, collapsed.

### Standardize exercises — `StandardizeExercises.tsx` and `components/exercises/standardize/*`

Priority: the merge operation (pick duplicates → merge). Only reachable as a tab inside `AdminPanel`
(`AdminPanel.tsx:126`); the page component is not routed.

| Pattern                                                                                    | Where                                                                                              |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Title + restating subtitle (and a second set of headings once embedded in the admin panel) | `StandardizeExercises.tsx:44-50`                                                                   |
| Three adjacent columns (muscle nav, list, merge panel), two of them `glass-card`           | `StandardizeExercises.tsx:28-32`, `StandardizeExerciseList.tsx:23`, `StandardizeMergePanel.tsx:26` |
| Card inside the admin `glass-card`                                                         | `AdminPanel.tsx:82`                                                                                |

Redesign outline: drop the page wrapper (keep `StandardizeExercisesContent`); two panes with a divider,
no card; the merge panel becomes a sticky footer or right pane that appears once something is selected.

### Login — `Login.tsx`

Priority: the sign-in button.

| Pattern                                                                                  | Where                          |
| ---------------------------------------------------------------------------------------- | ------------------------------ |
| Centred card with `shadow-lg`, `p-10 md:p-14`                                            | `Login.tsx:52-55`              |
| Logo in an 80 px tile rotated 3° that straightens on hover                               | `Login.tsx:57`                 |
| `text-5xl` wordmark, then tagline "Advanced training intelligence" at `tracking-[0.4em]` | `Login.tsx:60-65`, `en.ts:656` |
| Three feature bullets with coloured icons below the button                               | `Login.tsx:97-107`             |
| Footer "Protocol v2.0 • 2026" at `tracking-[0.5em]` (no meaning)                         | `Login.tsx:112`, `en.ts:659`   |
| Google logo scales on hover; button `active:scale-95`                                    | `Login.tsx:90,81`              |
| Error is a tinted box with `tracking-wide`                                               | `Login.tsx:68-74`              |

Redesign outline: no card. Wordmark, one sentence saying what the app does, the Google button, privacy
and terms links. Delete tagline, feature list, "protocol" line, rotation.

### Legal pages — `PrivacyPolicy.tsx`, `TermsOfService.tsx`, `components/legal/LegalPage.tsx`

Priority: readable long text.

| Pattern                                                                                                                                             | Where                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Uses a different palette (`bg-neutral-950`, `text-neutral-*`, `text-blue-400` links) from the rest of the app (`bg-background`, `slate`, `primary`) | `LegalPage.tsx:58,16,60-68` |
| Title `text-3xl`, section `text-xl semibold`: a third heading recipe                                                                                | `LegalPage.tsx:62,76`       |
| Fixed `<div className="mb-8" />` spacer instead of spacing from the parent                                                                          | `LegalPage.tsx:73`          |

Good: no cards, no icons, no effects. Redesign outline: align tokens only (background, text, link colour),
keep the measure (`max-w-3xl`) and add a sticky "back" link. Smallest PR of the set.

### Health result — `HealthResult.tsx`

Not in the list but routed (`/health-success`, `/health-error`): a centred `text-xl` message
(`HealthResult.tsx:16,40`) plus `NotConnectedState` (`NotConnectedState.tsx:27`). Fold into the Health
PR; check for an icon tile around the message.

## 2. Shared pieces whose change fixes many screens

| Piece                                   | Today                                                                                                                                                                                        | Change                                                                                                                                                                                                                                                                                                         | Screens fixed                                                 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `src/index.css` `@theme`                | Radius and surface tokens only                                                                                                                                                               | Add type scale (page title, section title, body, secondary, caption), spacing rhythm (section 48 / block 24 / group 16), a readable muted text token replacing `slate-500/600/700` for text, remove `tracking-[…]` and bare `rounded`/`rounded-sm`. Rename `.glass-card` → `.surface` (alias for one release). | all                                                           |
| **`PageHeader`** (new)                  | Copy-pasted at 6 pages: `h1/h2 text-4xl` + subtitle `<p>` (`Analytics.tsx:60`, `HealthPage.tsx:79`, `Workouts.tsx:90`, `Exercises.tsx:73`, `Settings.tsx:18`, `StandardizeExercises.tsx:44`) | Component with `title`, optional `meta` (date/count, not a sentence), `actions`. No subtitle prop for prose.                                                                                                                                                                                                   | Analytics, Health, Workouts, Exercises, Settings, Standardize |
| **`Section`** (new)                     | Four recipes: Health `SectionHeader.tsx`, Workouts `SectionHeader` (`Workouts.tsx:24`), Analytics `SectionLabel` (`Analytics.tsx:14`), Exercises inline (`Exercises.tsx:166`)                | One `Section` = `h2` + optional count/action, owns the vertical gap to its content and to the next section (this is also what fixes the Health overlap). Delete the other three.                                                                                                                               | Health, Workouts, Analytics, Exercises, Settings              |
| **`MetricStrip`/`StatTile`** (new)      | `KPICards.tsx`, `HealthKpiCards.tsx` (`KpiCard`), `health/components/KpiCard.tsx`                                                                                                            | One strip, max 6 items enforced by props type, label + value + delta, no icon, no stripe.                                                                                                                                                                                                                      | Analytics, Health                                             |
| `ChartCard` / chart card headers        | `ChartCard.tsx` (Health) and six copy-pasted headers in `components/analytics/*` (icon tile + title + subtitle + stat)                                                                       | One `ChartPanel` with `title`, optional `value` (right), optional `unit`; surface optional.                                                                                                                                                                                                                    | Analytics, Health                                             |
| `Card`/`.glass-card` usage              | 36 uses                                                                                                                                                                                      | Decide per use: surface only for grouped content; headings and list items lose it. Ban nesting in review.                                                                                                                                                                                                      | all                                                           |
| `PeriodSelector`                        | `shadow-xl` on active, `transition-all`, `activeClass` prop used to pass shadows                                                                                                             | Flat active state; remove the `activeClass` escape hatch.                                                                                                                                                                                                                                                      | Analytics, Health                                             |
| `EmptyState` (new, beside `ErrorState`) | Three hand-rolled 64 px icon-tile empty states (`Workouts.tsx:217,238`, `Exercises.tsx:148`)                                                                                                 | Text + one action, no tile. `ErrorState.tsx:54` also has a 56 px tile: same treatment.                                                                                                                                                                                                                         | Workouts, Exercises, Health, Analytics                        |
| `Sidebar.tsx`                           | blur, tiles                                                                                                                                                                                  | see §1                                                                                                                                                                                                                                                                                                         | all (shell)                                                   |
| `Reveal.tsx` / motion helpers           | Fine as is (opacity only).                                                                                                                                                                   | Keep; delete the per-card `motion.div` staggers in `ChartCard`, `KpiCard`, `Exercises`.                                                                                                                                                                                                                        | Health, Analytics, Exercises                                  |
| `tailwind.config.js`                    | Empty (`theme.extend: {}`); the project uses Tailwind v4 `@theme` in CSS                                                                                                                     | Leave; the file is dead and can be removed in the tokens PR.                                                                                                                                                                                                                                                   | n/a                                                           |

## 3. Proposed order of PRs

Dependencies first, then screens by how visible the problem is. One PR per line; each ≤ ~400 changed
lines where possible (split primitives from the CSS tokens if it grows).

1. **Tokens + primitives**: `@theme` type/spacing/colour tokens, `PageHeader`, `Section`, `MetricStrip`,
   `ChartPanel`, `EmptyState`, flat `PeriodSelector`. No screen changes yet except what is needed to prove
   them in a test or one story-like usage. Waits for the owner's identity decision for the final values,
   but the structure can be merged before.
2. **App shell and sidebar**: flat sidebar, one active cue, no blur/tiles, mobile top bar, FAB. Touches
   every screen visually, so it lands before them.
3. **Health** (first screen, as requested): fixes the overlap (`Section` spacing), removes subtitle,
   icon tiles, stripes, merges the two `KpiCard`s, ≤ 6 metrics, one period selector. Includes
   `HealthResult`/`NotConnectedState`.
4. **Analytics**: reuses `PageHeader`, `MetricStrip`, `ChartPanel`; one hero chart; drops six icon tiles
   and subtitles.
5. **Workouts**: grouped rows instead of cards, no pill section headers. After the session editing
   `WorkoutCardBody.tsx` has merged.
6. **Exercises**: always-visible search, plain groups, no per-item cards.
7. **Settings** (+ Standardize inside the admin tab): one column, sections without cards. Standardize
   rides along because it is only rendered here.
8. **Calendar**: header and grid without cards. Last of the data screens because `DayDetailModal.tsx` is
   being changed by another session and the modal should be redone together with it.
9. **Login + legal pages**: independent of the shell; small. Can be done any time after PR 1.

Each screen PR must include before/after screenshots at 1280 px and 390 px and tick the checklist in
`anti-slop-principles.md`.

## 4. Method and limits

- Static pass over `src/pages/*.tsx` and the components they render, plus a live run of `/salud` against a
  local mock API (dev server and mock were stopped afterwards; nothing in the repo changed besides these
  two docs). Other screens were audited from source, not from screenshots.
- Line numbers are from `473bbc2`; they will drift as PRs land, so treat file + pattern as the stable
  reference.
- Contrast ratios were computed from the Tailwind slate hex values against `--color-card` (`#0e1524`).
