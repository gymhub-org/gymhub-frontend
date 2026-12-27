/** Guard of the `weekly_plan` card (spec chat-generative-ui 3.3 and 3.4). */

import type { SetValues } from "../../../utils/setModel";

export interface PlanExercise {
  exercise_id: string;
  name: string;
  muscle?: string | null;
  sets: SetValues[];
}

export interface PlanDay {
  date: string;
  start_time: string;
  end_time: string;
  title: string;
  exercises: PlanExercise[];
}

export interface WeeklyPlanData {
  title: string;
  notes?: string | null;
  days: PlanDay[];
}

type Json = Record<string, unknown>;

const isRecord = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown, max = 200) =>
  typeof v === "string" && v.length <= max;
const matches = (v: unknown, pattern: RegExp) =>
  typeof v === "string" && pattern.test(v);
const isListOf = (v: unknown, max: number, item: (v: Json) => boolean) =>
  Array.isArray(v) &&
  v.length >= 1 &&
  v.length <= max &&
  v.every((i) => isRecord(i) && item(i));
const isSet = (s: Json) =>
  ["reps", "weight_kg", "duration_s", "distance_m"].every(
    (f) =>
      s[f] === undefined ||
      s[f] === null ||
      (typeof s[f] === "number" && (s[f] as number) >= 0),
  );

export const isWeeklyPlanData = (d: unknown) =>
  isRecord(d) &&
  isText(d.title) &&
  (d.notes === undefined || d.notes === null || isText(d.notes, 500)) &&
  isListOf(
    d.days,
    7,
    (day) =>
      matches(day.date, /^\d{4}-\d{2}-\d{2}$/) &&
      matches(day.start_time, /^\d{2}:\d{2}$/) &&
      matches(day.end_time, /^\d{2}:\d{2}$/) &&
      isText(day.title) &&
      isListOf(
        day.exercises,
        12,
        (e) =>
          isText(e.exercise_id) &&
          isText(e.name) &&
          (e.muscle === undefined || e.muscle === null || isText(e.muscle)) &&
          isListOf(e.sets, 10, isSet),
      ),
  );
