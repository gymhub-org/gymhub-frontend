import { Workout } from "../services/workout";
import { parseWorkoutTime } from "./dateUtils";

export function filterByMuscle(
  workouts: Workout[],
  selectedMuscles: string[],
  filterMode: "or" | "and",
): Workout[] {
  if (selectedMuscles.length === 0) return workouts;
  return workouts.filter((workout) => {
    const muscleIds = new Set(
      workout.exercise_sets
        .map((s) => s.exercise?.muscle?.id)
        .filter((id): id is string => Boolean(id)),
    );
    return filterMode === "and"
      ? selectedMuscles.every((id) => muscleIds.has(id))
      : selectedMuscles.some((id) => muscleIds.has(id));
  });
}

export function filterByHealthData(
  workouts: Workout[],
  showOnlyHealthData: boolean,
): Workout[] {
  if (!showOnlyHealthData) return workouts;
  return workouts.filter((w) => w.health_data != null);
}

export function filterByDateRange(
  workouts: Workout[],
  startDate: string,
  endDate: string,
): Workout[] {
  return workouts.filter((w) => {
    const t = w.start_time;
    return t >= startDate && t <= endDate;
  });
}

export interface WorkoutFilters {
  selectedMuscles: string[];
  muscleFilterMode: "or" | "and";
  healthDataOnly: boolean;
}

/**
 * Splits workouts into the planned ones (in the future) and the history.
 * The muscle filter applies to both; the health-data filter only to history.
 */
export function splitWorkouts(
  workouts: Workout[],
  { selectedMuscles, muscleFilterMode, healthDataOnly }: WorkoutFilters,
  now: Date = new Date(),
): { upcoming: Workout[]; history: Workout[] } {
  const isUpcoming = (w: Workout) => parseWorkoutTime(w.start_time) > now;
  return {
    upcoming: filterByMuscle(
      workouts.filter(isUpcoming),
      selectedMuscles,
      muscleFilterMode,
    ),
    history: filterByHealthData(
      filterByMuscle(
        workouts.filter((w) => !isUpcoming(w)),
        selectedMuscles,
        muscleFilterMode,
      ),
      healthDataOnly,
    ),
  };
}

/** One 1-based page of `items`, and how many pages there are. */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): { pageItems: T[]; totalPages: number } {
  return {
    pageItems: items.slice((page - 1) * pageSize, page * pageSize),
    totalPages: Math.ceil(items.length / pageSize),
  };
}
