import { isFuture } from "date-fns";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import type { Workout, WorkoutKind } from "../../../services/workout";

/**
 * The backend decides what a workout is. Without `kind` (an older backend) only the start
 * time is trusted: the provider activity name is not a reliable way to tell cardio apart.
 */
export const classifyWorkout = (
  w: Pick<Workout, "kind" | "start_time">,
): WorkoutKind =>
  w.kind ?? (isFuture(parseWorkoutTime(w.start_time)) ? "planned" : "strength");
