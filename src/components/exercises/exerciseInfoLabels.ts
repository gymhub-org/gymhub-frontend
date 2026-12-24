import type { ExerciseInfo } from "../../services/exercise";
import type { MessageKey } from "../../i18n";

type T = (key: MessageKey) => string;

const INFO_FIELDS = [
  "level",
  "equipment",
  "mechanic",
  "force",
  "category",
] as const satisfies readonly (keyof ExerciseInfo)[];

const humanise = (code: string) => {
  const text = code.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** `"body only"` -> `body_only`, the form used in the bundle keys. */
const codeKey = (code: string) =>
  code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

/**
 * Translated label for a library code (`exercise.value.<field>.<code>`).
 * A code the bundles do not know falls back to the code itself, humanised.
 */
export function infoValueLabel(
  t: T,
  field: keyof ExerciseInfo,
  code: string,
): string {
  const key = `exercise.value.${field}.${codeKey(code)}` as MessageKey;
  const label = t(key);
  return label === key ? humanise(code) : label;
}

/** The info rows that have a value, in display order. */
export function infoRows(t: T, info: ExerciseInfo) {
  return INFO_FIELDS.filter((field) => !!info[field]).map((field) => ({
    field,
    label: t(`exercise.info.${field}` as MessageKey),
    value: infoValueLabel(t, field, info[field] as string),
  }));
}

export function trackingTypeLabel(t: T, type: string): string {
  const key = `exercise.tracking.${type}` as MessageKey;
  const label = t(key);
  return label === key ? humanise(type) : label;
}

const capitalise = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Capitalised muscle name: the API's `display_name`, else the bundle's. */
export function muscleLabel(
  t: T,
  slug: string,
  displayName?: string | null,
): string {
  const key = `muscle.${slug}` as MessageKey;
  const fromBundle = t(key);
  return capitalise(
    displayName?.trim() || (fromBundle === key ? slug : fromBundle),
  );
}
