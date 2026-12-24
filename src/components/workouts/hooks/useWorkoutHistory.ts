import { useCallback, useEffect, useMemo, useState } from "react";
import { workoutService, type Workout } from "../../../services/workout";
import { exerciseService, type Muscle } from "../../../services/exercise";
import { useT } from "../../../i18n/I18nContext";
import { paginate, splitWorkouts } from "../../../utils/workoutFilters";

export const WORKOUTS_PER_PAGE = 10;

/**
 * Everything the Workouts page needs: the loaded workouts (loading / error /
 * reload), the filter state, and the filtered, paginated history.
 */
export function useWorkoutHistory() {
  const { locale } = useT();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [healthDataOnly, setHealthDataOnly] = useState(false);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [muscleFilterMode, setMuscleFilterMode] = useState<"and" | "or">("or");

  const fetchWorkouts = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setWorkouts(await workoutService.getWorkouts());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkouts();
    // The muscle filter chips are optional: without them the list still works.
    exerciseService
      .getMuscles()
      .then(setMuscles)
      .catch(() => {});
    // Names come back in the request language: refetch when it changes.
  }, [fetchWorkouts, locale]);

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
