/** Guards of the `pr`, `workout_summary` and `quick_replies` cards (spec 3.3). */

export interface PrData {
  name: string;
  value: number;
  unit: string;
  achieved_at: string;
  previous?: { value: number; achieved_at: string } | null;
}

export interface WorkoutSummaryData {
  title: string;
  date: string;
  duration_min?: number | null;
  exercises: { name: string; sets_text: string; is_pr?: boolean }[];
  volume_kg?: number | null;
}

export interface QuickRepliesData {
  items: { label: string; message: string }[];
}

type Json = Record<string, unknown>;

const isRecord = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown) => typeof v === "string" && v.length <= 200;
const isNumber = (v: unknown) => typeof v === "number" && Number.isFinite(v);
const isDay = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isMissing = (v: unknown) => v === undefined || v === null;
const isListOf = (v: unknown, max: number, item: (v: Json) => boolean) =>
  Array.isArray(v) && v.length <= max && v.every((i) => isRecord(i) && item(i));

export const isPrData = (d: unknown) =>
  isRecord(d) &&
  isText(d.name) &&
  isNumber(d.value) &&
  isText(d.unit) &&
  isDay(d.achieved_at) &&
  (isMissing(d.previous) ||
    (isRecord(d.previous) &&
      isNumber(d.previous.value) &&
      isDay(d.previous.achieved_at)));

export const isWorkoutSummaryData = (d: unknown) =>
  isRecord(d) &&
  isText(d.title) &&
  isDay(d.date) &&
  (isMissing(d.duration_min) || isNumber(d.duration_min)) &&
  (isMissing(d.volume_kg) || isNumber(d.volume_kg)) &&
  isListOf(d.exercises, 30, (e) => isText(e.name) && isText(e.sets_text));

export const isQuickRepliesData = (d: unknown) =>
  isRecord(d) &&
  Array.isArray(d.items) &&
  d.items.length > 0 &&
  isListOf(d.items, 4, (i) => isText(i.label) && isText(i.message));
