import type { MessageKey } from "../i18n";
/**
 * Set model helpers: tracking types, the inputs each one needs, the payload a
 * set is saved with and how a set is displayed. Mirrors the backend rules
 * (`app/set_model.py`) so the form never offers a field the API would reject.
 */

export type TrackingType =
  "weight_reps" | "reps" | "duration" | "weight_duration" | "cardio";

export type SetField = "reps" | "weight_kg" | "duration_s" | "distance_m";

export const SET_FIELDS: SetField[] = [
  "reps",
  "weight_kg",
  "duration_s",
  "distance_m",
];

export const DEFAULT_TRACKING_TYPE: TrackingType = "weight_reps";

const TRACKING_TYPES: TrackingType[] = [
  "weight_reps",
  "reps",
  "duration",
  "weight_duration",
  "cardio",
];

export interface FieldSpec {
  field: SetField;
  /** A required field must be filled in for the set to be saved. */
  required: boolean;
}

/** Inputs per tracking type, in display order (spec 2.5). */
export const FIELDS_BY_TYPE: Record<TrackingType, FieldSpec[]> = {
  weight_reps: [
    { field: "weight_kg", required: true },
    { field: "reps", required: true },
  ],
  reps: [
    { field: "reps", required: true },
    { field: "weight_kg", required: false },
  ],
  duration: [{ field: "duration_s", required: true }],
  weight_duration: [
    { field: "weight_kg", required: true },
    { field: "duration_s", required: true },
  ],
  cardio: [
    { field: "duration_s", required: false },
    { field: "distance_m", required: false },
  ],
};

export const FIELD_LABELS: Record<
  SetField,
  { labelKey: MessageKey; unit: string }
> = {
  reps: { labelKey: "set.field.reps", unit: "reps" },
  weight_kg: { labelKey: "set.field.weight", unit: "kg" },
  duration_s: { labelKey: "set.field.duration", unit: "s" },
  distance_m: { labelKey: "set.field.distance", unit: "m" },
};

/** The set-model part of a stored set; every field may be absent. */
export interface SetValues {
  reps?: number | null;
  weight_kg?: number | null;
  duration_s?: number | null;
  distance_m?: number | null;
}

export interface LegacySetValues {
  value?: string | null;
  measurement?: string | null;
}

export const isTrackingType = (value: unknown): value is TrackingType =>
  typeof value === "string" && TRACKING_TYPES.includes(value as TrackingType);

const has = (n: number | null | undefined): n is number =>
  typeof n === "number" && Number.isFinite(n);

/** True when the set carries any set-model field (as opposed to legacy only). */
export const hasSetFields = (set: SetValues): boolean =>
  SET_FIELDS.some((f) => has(set[f]));

/** Best-effort tracking type for sets whose exercise does not declare one. */
export function inferTrackingType(
  sets: (SetValues & LegacySetValues)[],
): TrackingType {
  const seen = new Set<SetField>();
  for (const s of sets) {
    for (const f of SET_FIELDS) if (has(s[f])) seen.add(f);
  }
  if (seen.has("distance_m")) return "cardio";
  if (seen.has("weight_kg") && seen.has("duration_s")) return "weight_duration";
  if (seen.has("weight_kg")) return "weight_reps";
  if (seen.has("duration_s")) return "duration";
  if (seen.has("reps")) return "reps";
  const unit = sets.find((s) => s.measurement)?.measurement;
  if (unit === "reps") return "reps";
  if (unit === "s" || unit === "min") return "duration";
  return DEFAULT_TRACKING_TYPE;
}

/** Declared type first, then what the stored sets look like, then the default. */
export function resolveTrackingType(
  declared: unknown,
  sets: (SetValues & LegacySetValues)[] = [],
): TrackingType {
  return isTrackingType(declared) ? declared : inferTrackingType(sets);
}

/* ── Editing ── */

/** Text the user is typing, one entry per field. */
export type SetInputs = Record<SetField, string>;

export const emptyInputs = (): SetInputs => ({
  reps: "",
  weight_kg: "",
  duration_s: "",
  distance_m: "",
});

const toText = (n: number | null | undefined): string =>
  has(n) ? String(n) : "";

/**
 * Legacy-only rows (no set-model fields) are mapped by their unit so the user
 * can still edit them; anything that does not map cleanly is left blank.
 */
function inputsFromLegacy(legacy: LegacySetValues): SetInputs {
  const inputs = emptyInputs();
  const n = Number(legacy.value);
  // "0" is the placeholder legacy rows used for "done, nothing recorded".
  if (!legacy.value || !Number.isFinite(n) || n <= 0) return inputs;
  if (legacy.measurement === "kg") inputs.weight_kg = String(n);
  else if (legacy.measurement === "reps" && Number.isInteger(n))
    inputs.reps = String(n);
  else if (legacy.measurement === "s") inputs.duration_s = String(n);
  else if (legacy.measurement === "min") inputs.duration_s = String(n * 60);
  return inputs;
}

export function inputsFromSet(set: SetValues & LegacySetValues): SetInputs {
  if (!hasSetFields(set)) return inputsFromLegacy(set);
  return {
    reps: toText(set.reps),
    weight_kg: toText(set.weight_kg),
    duration_s: toText(set.duration_s),
    distance_m: toText(set.distance_m),
  };
}

export const isBlank = (inputs: SetInputs): boolean =>
  SET_FIELDS.every((f) => inputs[f].trim() === "");

const parse = (text: string): number | null => {
  if (text.trim() === "") return null;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};

export type SetPayloadFields = Partial<Record<SetField, number>>;

export type BuildResult =
  { ok: true; fields: SetPayloadFields } | { ok: false; missing: SetField[] };

/**
 * Turns what was typed into the fields the API accepts for `type`: required
 * fields must be valid numbers, optional ones are sent only when filled and
 * fields the type does not use are never sent.
 */
export function buildSetFields(
  type: TrackingType,
  inputs: SetInputs,
): BuildResult {
  const fields: SetPayloadFields = {};
  const missing: SetField[] = [];
  for (const { field, required } of FIELDS_BY_TYPE[type]) {
    const n = parse(inputs[field]);
    if (n === null) {
      if (required) missing.push(field);
    } else if (Number.isNaN(n) || (field === "reps" && !Number.isInteger(n))) {
      missing.push(field);
    } else {
      fields[field] = n;
    }
  }
  if (type === "cardio" && Object.keys(fields).length === 0) {
    missing.push("duration_s");
  }
  return missing.length > 0 ? { ok: false, missing } : { ok: true, fields };
}

/**
 * Payload of an already stored set: its set-model fields when it has them,
 * otherwise the legacy pair (the API accepts one shape, never both).
 */
export function payloadFromStoredSet(
  set: SetValues &
    LegacySetValues & { exercise_id: string; is_completed: boolean },
) {
  const base = { exercise_id: set.exercise_id, is_completed: set.is_completed };
  if (!hasSetFields(set)) {
    return {
      ...base,
      value: set.value ?? "0",
      measurement: set.measurement ?? "kg",
    };
  }
  const fields: SetPayloadFields = {};
  for (const f of SET_FIELDS) {
    const n = set[f];
    if (has(n)) fields[f] = n;
  }
  return { ...base, ...fields };
}

/* ── Display ── */

const num = (n: number): string => String(Math.round(n * 100) / 100);

function formatDuration(seconds: number): string {
  if (seconds >= 120 && seconds % 60 === 0) return `${num(seconds / 60)}min`;
  return `${num(seconds)}s`;
}

function formatDistance(metres: number): string {
  return metres >= 1000 ? `${num(metres / 1000)}km` : `${num(metres)}m`;
}

/** One set in the new shape: `40x10`, `20s`, `10kgx30s`, `5km`. Null when empty. */
export function formatSetValues(set: SetValues): string | null {
  const { reps, weight_kg: kg, duration_s: sec, distance_m: m } = set;
  const parts: string[] = [];
  if (has(kg) && has(reps)) parts.push(`${num(kg)}x${num(reps)}`);
  else if (has(kg) && has(sec))
    parts.push(`${num(kg)}kgx${formatDuration(sec)}`);
  else if (has(reps)) parts.push(`${num(reps)} reps`);
  else if (has(kg)) parts.push(`${num(kg)}kg`);
  else if (has(sec)) parts.push(formatDuration(sec));
  if (has(m)) parts.push(formatDistance(m));
  if (parts.length === 0) return null;
  return parts.join(" · ");
}

/**
 * Chips for the sets of one exercise: `["40x10", "45x10"]`. Consecutive
 * identical timed sets collapse (`3x20s`); rows without set-model fields fall
 * back to the legacy `value` + `measurement` (and zero values are skipped).
 */
export function formatExerciseSets(
  sets: (SetValues & LegacySetValues)[],
): string[] {
  const chips: { text: string; timed: boolean; count: number }[] = [];
  for (const set of sets) {
    const timedOnly =
      has(set.duration_s) &&
      !has(set.weight_kg) &&
      !has(set.reps) &&
      !has(set.distance_m);
    let text: string | null;
    if (hasSetFields(set)) text = formatSetValues(set);
    else if (set.value && set.value !== "0")
      text = `${set.value}${set.measurement ?? ""}`;
    else text = null;
    if (text === null) continue;
    const last = chips[chips.length - 1];
    if (timedOnly && last?.timed && last.text === text) last.count += 1;
    else chips.push({ text, timed: timedOnly, count: 1 });
  }
  return chips.map((c) => (c.count > 1 ? `${c.count}x${c.text}` : c.text));
}
