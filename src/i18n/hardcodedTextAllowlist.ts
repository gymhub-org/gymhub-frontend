/**
 * Escape hatch for `noHardcodedText.test.ts`. Prefer moving text into the
 * bundles; only list here what must stay literal, with the reason.
 */

/** Whole files exempt from the scan (path relative to `src/`). */
export const ALLOWED_FILES = new Set<string>([]);

/** Single literals exempt from the scan, as `path::text`. */
export const ALLOWED_TEXTS = new Set<string>([]);
