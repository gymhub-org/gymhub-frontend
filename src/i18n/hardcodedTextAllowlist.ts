/**
 * Escape hatch for `noHardcodedText.test.ts`. Prefer moving text into the
 * bundles; only list here what must stay literal, with the reason.
 */

/** Whole files exempt from the scan (path relative to `src/`). */
export const ALLOWED_FILES = new Set<string>([
  // Manual catalog CRUD that the exercise library replaces; it is deleted
  // together with the admin catalog UI, so it is not worth translating.
  "components/settings/ExerciseLibrary.tsx",
  // Legal texts: they need a real (reviewed) translation, not a machine one.
  // Tracked as a follow-up; they stay in Spanish until then.
  "pages/PrivacyPolicy.tsx",
  "pages/TermsOfService.tsx",
]);

/** Single literals exempt from the scan, as `path::text`. */
export const ALLOWED_TEXTS = new Set<string>([
  // Native language names are shown in their own language on purpose.
  "components/settings/LanguageSection.tsx::Español",
  // Identifiers, not prose.
  "pages/Workouts.tsx::or",
  "pages/Workouts.tsx::and",
  "components/muscle/MuscleFigure.tsx::front",
  "components/muscle/MuscleFigure.tsx::back",
  "components/ui/ToastContainer.tsx::border-l-accent",
  "components/ui/ToastContainer.tsx::border-l-danger",
  // Intl.DateTimeFormat option values.
  "components/settings/FeedbackPanel.tsx::2-digit",
  "components/settings/FeedbackPanel.tsx::short",
  "components/settings/FeedbackPanel.tsx::numeric",
  // Matching keys for backend muscle names, not displayed.
  "constants/colors.ts::glúteo",
  "constants/colors.ts::glúte",
]);
