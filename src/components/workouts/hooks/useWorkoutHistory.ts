import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useMusclesQuery,
  useWorkoutsQuery,
} from "../../../hooks/useCachedQueries";
import { paginate, splitWorkouts } from "../../../utils/workoutFilters";

export const WORKOUTS_PER_PAGE = 10;

/**
 * Everything the Workouts page needs: the loaded workouts (loading / error /
 * reload), the filter state, and the filtered, paginated history.
 */
export function useWorkoutHistory() {
  const query = useWorkoutsQuery();
  // The muscle filter chips are optional: without them the list still works.
  const muscles = useMusclesQuery().data ?? [];
  const workouts = useMemo(() => query.data ?? [], [query.data]);
  const loading = query.data === undefined && query.isFetching;
  const loadError =
    query.isError && query.data === undefined && !query.isFetching;
  const { refetch } = query;
  const fetchWorkouts = useCallback(() => {
    void refetch();
  }, [refetch]);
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
