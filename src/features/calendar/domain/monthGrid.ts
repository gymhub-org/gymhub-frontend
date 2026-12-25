import {
  addDays,
  eachDayOfInterval,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import type { Workout } from "../../../services/workout";

/** Six weeks: every month fits, so the grid keeps its height. */
export const CALENDAR_GRID_SIZE = 42;

/** The Monday-first days shown for the month of `visible`. */
export const buildMonthGrid = (visible: Date): Date[] => {
  const start = startOfWeek(startOfMonth(visible), { weekStartsOn: 1 });
  return eachDayOfInterval({
    start,
    end: addDays(start, CALENDAR_GRID_SIZE - 1),
  });
};

/** Identity of a local calendar day. */
export const dayKey = (day: Date): string => format(day, "yyyy-MM-dd");

/** Workouts by the local day they start on, in the order received. */
export const groupByDay = (workouts: Workout[]): Map<string, Workout[]> => {
  const byDay = new Map<string, Workout[]>();
  for (const workout of workouts) {
    const key = dayKey(parseWorkoutTime(workout.start_time));
    const day = byDay.get(key);
    if (day) day.push(workout);
    else byDay.set(key, [workout]);
  }
  return byDay;
};
