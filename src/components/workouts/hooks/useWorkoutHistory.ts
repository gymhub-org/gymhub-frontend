import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { subDays } from "date-fns";
import { toApiDate } from "../../../utils/dateRange";
import { workoutService, type Workout } from "../../../services/workout";
import { exerciseService, type Muscle } from "../../../services/exercise";
import { useT } from "../../../i18n/I18nContext";
import { paginate, splitWorkouts } from "../../../utils/workoutFilters";

export const WORKOUTS_PER_PAGE = 10;
/** The history opens with the last 90 days; "older" extends it by 180 at a time. */
export const INITIAL_WINDOW_DAYS = 90;
export const OLDER_STEP_DAYS = 180;

const sinceDate = (days: number) => toApiDate(subDays(new Date(), days));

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

  // How far back the loaded window reaches (null = everything) and whether
  // there is nothing older left to ask for.
  const loaded = useRef(0);
  loaded.current = workouts.length;
  const windowDays = useRef<number | null>(INITIAL_WINDOW_DAYS);
  const [exhausted, setExhausted] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [olderError, setOlderError] = useState(false);

  /** (Re)load the window; `reset` goes back to the opening 90 days. */
  const fetchWorkouts = useCallback(async (reset = true) => {
    if (reset) {
      windowDays.current = INITIAL_WINDOW_DAYS;
      setExhausted(false);
    }
    setOlderError(false);
    setLoading(true);
    setLoadError(false);
    try {
      const days = windowDays.current;
      let list = await workoutService.getWorkouts(
        days === null ? undefined : sinceDate(days),
      );
      // Nothing recent: the user may still have older sessions, so show them
      // instead of a misleading empty state.
      if (list.length === 0 && days !== null) {
        windowDays.current = null;
        list = await workoutService.getWorkouts();
      }
      if (windowDays.current === null) setExhausted(true);
      setWorkouts(list);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  /** Extends the window further back; keeps the list on screen while it loads. */
  const loadOlder = useCallback(async () => {
    const days = windowDays.current;
    if (days === null) return;
    const nextDays = days + OLDER_STEP_DAYS;
    setLoadingOlder(true);
    setOlderError(false);
    try {
      const list = await workoutService.getWorkouts(sinceDate(nextDays));
      windowDays.current = nextDays;
      // An extension that brings nothing new means there is nothing older.
      if (list.length <= loaded.current) setExhausted(true);
      setWorkouts(list);
    } catch {
      setOlderError(true);
    } finally {
      setLoadingOlder(false);
    }
  }, []);

  useEffect(() => {
    // A language switch keeps the window the user has opened.
    void fetchWorkouts(false);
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
    reload: () => fetchWorkouts(true),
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
