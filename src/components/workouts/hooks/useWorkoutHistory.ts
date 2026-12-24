import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_WINDOW_DAYS,
  OLDER_STEP_DAYS,
  useMusclesQuery,
  useWorkoutWindowQuery,
  type WorkoutWindow,
} from "../../../hooks/useCachedQueries";
import { paginate, splitWorkouts } from "../../../utils/workoutFilters";

export const WORKOUTS_PER_PAGE = 10;

/**
 * Everything the Workouts page needs: the loaded workouts (loading / error /
 * reload), the filter state, and the filtered, paginated history.
 */
export function useWorkoutHistory() {
  // How far back the history reaches; "older" widens it.
  const [windowDays, setWindowDays] = useState(INITIAL_WINDOW_DAYS);
  // The count when the user asked for more: a wider window that brings nothing
  // new means there is nothing older.
  const [countWhenExtended, setCountWhenExtended] = useState<number | null>(
    null,
  );
  const query = useWorkoutWindowQuery(windowDays);
  // The muscle filter chips are optional: without them the list still works.
  const muscles = useMusclesQuery().data ?? [];

  const lastGood = useRef<WorkoutWindow | undefined>(undefined);
  if (query.data && !query.isPlaceholderData) lastGood.current = query.data;
  const shown = query.data ?? lastGood.current;
  const workouts = useMemo(() => shown?.workouts ?? [], [shown]);

  const widening = windowDays > INITIAL_WINDOW_DAYS;
  const loading = shown === undefined && query.isFetching;
  const loadError = query.isError && !widening && shown === undefined;
  const loadingOlder = widening && query.isFetching;
  const olderError = widening && query.isError;
  const exhausted =
    shown?.complete === true ||
    (countWhenExtended !== null &&
      !query.isPlaceholderData &&
      !query.isFetching &&
      !query.isError &&
      workouts.length <= countWhenExtended);

  const { refetch } = query;
  const fetchWorkouts = useCallback(() => {
    setCountWhenExtended(null);
    if (windowDays === INITIAL_WINDOW_DAYS) void refetch();
    else setWindowDays(INITIAL_WINDOW_DAYS);
  }, [refetch, windowDays]);
  const loadOlder = useCallback(() => {
    if (query.isError) {
      void refetch();
      return;
    }
    setCountWhenExtended(workouts.length);
    setWindowDays((d) => d + OLDER_STEP_DAYS);
  }, [query.isError, refetch, workouts.length]);
  const [currentPage, setCurrentPage] = useState(1);
  const [healthDataOnly, setHealthDataOnly] = useState(false);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [muscleFilterMode, setMuscleFilterMode] = useState<"and" | "or">("or");

  useEffect(() => {
    setCurrentPage(1);
  }, [healthDataOnly, selectedMuscles, muscleFilterMode]);

  const { upcoming, history } = useMemo(
    () =>
      splitWorkouts(workouts, {
        selectedMuscles,
        muscleFilterMode,
        healthDataOnly,
      }),
    [workouts, selectedMuscles, muscleFilterMode, healthDataOnly],
  );
  const { pageItems: paginatedHistory, totalPages } = paginate(
    history,
    currentPage,
    WORKOUTS_PER_PAGE,
  );

  return {
    workouts,
    loading,
    loadError,
    reload: fetchWorkouts,
    hasOlder: !exhausted,
    loadingOlder,
    olderError,
    loadOlder,
    muscles,
    upcoming,
    history,
    paginatedHistory,
    totalPages,
    currentPage,
    setCurrentPage,
    healthDataOnly,
    setHealthDataOnly,
    selectedMuscles,
    setSelectedMuscles,
    muscleFilterMode,
    setMuscleFilterMode,
  };
}
