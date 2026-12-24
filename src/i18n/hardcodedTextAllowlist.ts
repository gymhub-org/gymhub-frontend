/**
 * Escape hatch for `noHardcodedText.test.ts`. Prefer moving text into the
 * bundles; only list here what must stay literal, with the reason.
 */

/** Whole files exempt from the scan (path relative to `src/`). */
export const ALLOWED_FILES = new Set<string>([
  // Manual catalog CRUD that the exercise library replaces; it is deleted
  // together with the admin catalog UI, so it is not worth translating.
  "components/settings/ExerciseLibrary.tsx",
]);

/** Single literals exempt from the scan, as `path::text`. */
export const ALLOWED_TEXTS = new Set<string>([]);
