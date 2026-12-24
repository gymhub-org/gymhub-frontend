# Anti-slop UI principles

Binding rules for every UI change in this repository. The owner's verdict on the current UI is that it
"feels like AI slop"; these rules exist so the redesigned screens feel designed by a person. A PR that
breaks one of them is not ready to merge.

The visual identity (palette, font, density) is still being agreed. These rules do not depend on it:
they hold whatever the final look is. Examples use this codebase's Tailwind classes. Tokens live in
`src/index.css` (`@theme`).

For the state of every screen today, see [`screen-audit-2026-12-24.md`](./screen-audit-2026-12-24.md).
Data-loading states are covered separately in [`states-principles.md`](./states-principles.md).

---

## 1. Cards group; they do not decorate

A card exists only to group related content that the user treats as one unit (a chart with its legend, a
form, one workout). Never put a card around a heading, never nest a card inside a card, and separate
sections with space and type before reaching for a border.

```tsx
// Don't: the title is boxed on its own (CalendarHeader) and the content is boxed again below it.
<div className="flex justify-between items-center bg-white/[0.02] border border-white/[0.06] px-4 py-2 rounded-lg">
  <h1>{t("calendar.title")}</h1>
</div>
<div className="glass-card p-6">…grid…</div>

// Do: heading and toolbar sit on the page background; only the grid is a surface.
<header className="flex items-end justify-between">
  <h1 className="text-2xl font-semibold">{t("calendar.title")}</h1>
  <Toolbar />
</header>
<section className="mt-6 glass-card p-6">…grid…</section>
```

Nested cards, same rule: a `glass-card` inside the admin panel's `glass-card` (`AdminPanel` renders
`StandardizeExercisesContent`, which renders more `glass-card`s) becomes one surface with dividers
(`divide-y divide-white/5`) inside.

## 2. A heading opens its section, alone

- No subtitle that restates the heading ("Performance Analysis" / "Data-driven training intelligence").
  A second line is allowed only when it carries information the heading cannot: a date range, a count, a
  sync time, a unit. If you can delete it and lose nothing, delete it.
- No decorative icon tile before or beside a heading. An icon is allowed when it is the only way to
  recognise something (a nav item, a muscle, a button), never as ornament.

```tsx
// Don't
<div className="flex items-center gap-4">
  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center text-accent border border-accent/20">
    <Activity size={22} />
  </div>
  <div>
    <h3 className="font-bold text-white text-lg">Weekly Frequency</h3>
    <p className="text-xs font-bold text-slate-500">Workouts per week</p>
  </div>
</div>

// Do
<h3 className="text-base font-semibold text-white">Weekly Frequency</h3>
```

## 3. One priority per screen

Every screen has one thing the user came for (the calendar grid, the workout list, the weight trend).
That element gets the most size, contrast and space. Everything else is quieter: smaller, grey, or behind
a disclosure. If two blocks both look like the hero, neither is.

- Exactly one primary button (`btn-primary`) per view; the rest are `btn-secondary` or text buttons.
- Accent colour (`text-primary`, `bg-primary`) marks state or the primary action, not each section.
  Don't give every chart its own colour just to differentiate blocks.

## 4. A fixed system before any screen

Use these and nothing else. Anything outside the set needs a token added to `@theme` first, in its own
PR.

| Axis         | Rule                                                                                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type scale   | Five steps: page title, section title, body, secondary, caption. Name them as tokens or shared classes; do not repeat raw `text-xs font-bold tracking-wide` ad hoc. Weight 700 is for titles and key numbers, not for every label. |
| Spacing      | 4 / 8 / 16 / 24 / 32 / 48 only. Page rhythm: 48 between sections, 24 between blocks in a section, 16 inside a group. Gaps come from one parent (`space-y-*` or `gap-*`), never from sibling margins.                               |
| Radius       | Already tokenised: `rounded-md` controls, `rounded-lg` surfaces, `rounded-full` pills/avatars. Nothing else.                                                                                                                       |
| Tracking     | `tracking-tight` for titles, default elsewhere. No arbitrary `tracking-[…em]`, no all-caps spaced labels as a default.                                                                                                             |
| Metric tiles | At most **6** per screen, and only for numbers the user acts on. Each tile is label + value + delta; no icon, no coloured left stripe.                                                                                             |
| Contrast     | Body and secondary text at least 4.5:1. `text-slate-500` on `--color-card` is 3.8:1 and `text-slate-600` is 2.4:1: do not use them for text anyone must read.                                                                      |

```tsx
// Don't: four tiles, each with an icon tile, a coloured stripe, a hover zoom (HealthKpiCards)
<div className="glass-card p-5 border-l-2 border-primary/50">
  <div className="w-9 h-9 bg-primary/10 … hover:scale-110"><Activity size={16} /></div>
  …
</div>

// Do: one quiet row, divided, no per-tile chrome
<dl className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/5">
  <div className="px-4 first:pl-0">
    <dt className="text-sm text-slate-400">Steps / day</dt>
    <dd className="text-2xl font-semibold tabular-nums">8,420</dd>
  </div>
</dl>
```

## 5. No default effects

Effects must earn their place by communicating something (state change, causality), not by looking
"modern".

- No gradients, glassmorphism (`backdrop-blur`), glow, coloured shadows, or decorative rotation.
  Surfaces are flat: `glass-card` is already a flat fill plus a 1px border; keep it that way.
- Shadows only on things that float above the page (menus, toasts, modals), at `shadow-lg` maximum.
- Motion: one short opacity/translate transition on route change and on loading → content
  (`Reveal`). No per-card staggered entrance, no `hover:scale-*`, no `animate-pulse` on text, no pulsing
  dots. Always honour `useReducedMotion`.

```tsx
// Don't
style={{ background: "rgba(8,12,20,0.85)", backdropFilter: "blur(32px)" }}   // Sidebar
className="… rotate-3 hover:rotate-0 transition-transform duration-500"      // Login logo

// Do
className="bg-background border-r border-white/5"
```

## 6. Real content, real labels

- Labels say what the thing is, in the user's words: "Steps per day", not "Daily activity intelligence".
- No taglines, "protocol" footers, marketing adjectives ("advanced", "intelligence", "insights") or
  placeholder copy. If a sentence would fit any app, remove it.
- Empty states say what is missing and the one action that fixes it. No illustration tile, no
  encouragement.
- Numbers are real and formatted for the locale (`useT().number/decimal`); units are always shown.
- All copy goes through i18n; a new key needs every locale.

## 7. Final test

Before opening a UI PR, look at the screen at desktop and mobile width and answer honestly:

> Would a viewer assume an AI made this?

Tells to look for: every block is a rounded card; every heading has an icon and a grey sub-line; five
accent colours; uniform spacing with no hierarchy; everything bold and tiny; hover zoom on things that
do nothing. If you can name two, redo it. Put before/after screenshots in the PR.

---

## Checklist for a UI PR

- [ ] No card around a heading; no card inside a card.
- [ ] Every subtitle carries information the heading does not.
- [ ] No icon tile next to a heading.
- [ ] One clear priority; one `btn-primary`.
- [ ] Only tokens from the fixed system; ≤ 6 metric tiles.
- [ ] No gradient, blur, glow, `hover:scale-*`, staggered entrance.
- [ ] Real labels; 4 states (loading, success, empty, error) still handled.
- [ ] Text contrast ≥ 4.5:1.
- [ ] Screenshots before/after at 1280 px and 390 px.

## Sources

- Dave Rupert, "Pitfalls of Card UIs": <https://daverupert.com/2018/04/pitfalls-of-card-uis>
- Preet Suthar, "Why your dashboard feels heavy": <https://preetsuthar-me.pages.dev/writing/why-your-dashboard-feels-heavy.html>
- Supercharge Design, "60 signs of AI slop in UI design": <https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design>
- daisyUI, "How to make AI UI less generic": <https://trends.daisyui.com/how-to-make-ai-ui-less-generic>
- UX Collective, "How to de-slopify your designs": <https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9>
