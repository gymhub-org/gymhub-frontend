import type { Workout } from "../../services/workout";
import type { SetInputs, TrackingType } from "../../utils/setModel";

/** Local `HH:mm`; an end earlier than the start falls on the next day. */
export interface TimeEdit {
  start: string;
  end: string;
}

export interface WeeklyAssignment {
  date: string;
  time: string;
  /** One hour after the start when not set. */
  end?: string;
}

export interface DraftSet {
  exercise_id: string;
  exercise_name: string;
  muscle_name: string;
  muscle_id: string;
  /** Decides which inputs the row shows and which fields are saved. */
  tracking_type: TrackingType;
  /** What the user typed, one entry per set-model field. */
  inputs: SetInputs;
  is_completed: boolean;
}

export interface ExerciseGroup {
  id: string;
  name: string;
  sets: import("../../services/workout").ExerciseSet[];
}

export interface MuscleGroup {
  id: string;
  name: string;
  exercises: ExerciseGroup[];
}

export type HealthActivityData = NonNullable<Workout["health_data"]>;

export const WEEKDAY_KEYS = [
  "calendar.weekday.mon",
  "calendar.weekday.tue",
  "calendar.weekday.wed",
  "calendar.weekday.thu",
  "calendar.weekday.fri",
  "calendar.weekday.sat",
  "calendar.weekday.sun",
] as const;
