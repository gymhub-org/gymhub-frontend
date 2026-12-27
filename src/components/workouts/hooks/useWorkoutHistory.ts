import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_WINDOW_DAYS,
  OLDER_STEP_DAYS,
  useMusclesQuery,
  useWorkoutRangeQuery,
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
  const windowed = useMemo(() => shown?.workouts ?? [], [shown]);

  // A chosen period is asked to the server: it may reach further than the window.
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const hasRange = !!(from || to);
  const invalidRange = !!from && !!to && to < from;
  const range = useWorkoutRangeQuery(from, to, hasRange && !invalidRange);
  const ranged = hasRange && !invalidRange;
  const workouts = useMemo(
    () => (ranged ? (range.data ?? []) : windowed),
    [ranged, range.data, windowed],
  );

  const widening = windowDays > INITIAL_WINDOW_DAYS;
  const loading = ranged
    ? range.data === undefined && range.isFetching
    : shown === undefined && query.isFetching;
  const loadError = ranged
    ? range.isError && range.data === undefined
    : query.isError && !widening && shown === undefined;
  const loadingOlder = widening && query.isFetching;
  const olderError = widening && query.isError;
  const exhausted =
    shown?.complete === true ||
    (countWhenExtended !== null &&
      !query.isPlaceholderData &&
      !query.isFetching &&
      !query.isError &&
      windowed.length <= countWhenExtended);

  const { refetch } = query;
  const { refetch: refetchRange } = range;
  const fetchWorkouts = useCallback(() => {
    if (ranged) {
      void refetchRange();
      return;
    }
    setCountWhenExtended(null);
    if (windowDays === INITIAL_WINDOW_DAYS) void refetch();
    else setWindowDays(INITIAL_WINDOW_DAYS);
  }, [ranged, refetch, refetchRange, windowDays]);
  const loadOlder = useCallback(() => {
    if (query.isError) {
      void refetch();
      return;
    }
    setCountWhenExtended(windowed.length);
    setWindowDays((d) => d + OLDER_STEP_DAYS);
  }, [query.isError, refetch, windowed.length]);
  const [currentPage, setCurrentPage] = useState(1);
  const [healthDataOnly, setHealthDataOnly] = useState(false);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [muscleFilterMode, setMuscleFilterMode] = useState<"and" | "or">("or");

  useEffect(() => {
    setCurrentPage(1);
  }, [healthDataOnly, selectedMuscles, muscleFilterMode, from, to]);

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
    hasOlder: !ranged && !exhausted,
    from,
    setFrom,
    to,
    setTo,
    hasRange,
    invalidRange,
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
