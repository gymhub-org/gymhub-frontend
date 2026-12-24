/**
 * Escape hatch for `noHardcodedText.test.ts`. Prefer moving text into the
 * bundles; only list here what must stay literal, with the reason.
 */

/** Whole files exempt from the scan (path relative to `src/`). */
export const ALLOWED_FILES = new Set<string>([]);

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
  // Developer-facing errors (misconfiguration, hook used outside its provider):
  // they are never shown to a user, so they stay in English.
  "App.tsx::Missing Google client ID — set GOOGLE_CLIENT_ID in the container environment (or VITE_GOOGLE_CLIENT_ID in .env for local dev)",
  "context/AuthContext.tsx::useAuth must be used within an AuthProvider",
  "context/ToastContext.tsx::useToast must be used within ToastProvider",
  // Matching keys for backend muscle names, not displayed.
  "constants/colors.ts::glúteo",
  "constants/colors.ts::glúte",
]);
