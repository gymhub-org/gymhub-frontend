import { useQuery } from "@tanstack/react-query";
import { useT } from "../i18n/I18nContext";
import { exerciseService } from "../services/exercise";
import { analyticsService } from "../services/analytics";
import { workoutService } from "../services/workout";
import {
  queryClient,
  queryKeys,
  SLOW_STALE_TIME,
} from "../services/queryClient";

// Names come back in the request language, so the locale is part of the key:
// switching language reads (and caches) the other language's entry on its own.

/** The exercise catalog (`GET /exercises`). */
export function useExercisesQuery() {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.exercises, locale],
      queryFn: () => exerciseService.getExercises(),
      staleTime: SLOW_STALE_TIME,
    },
    queryClient,
  );
}

/** Muscle names (`GET /muscles`). */
export function useMusclesQuery() {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.muscles, locale],
      queryFn: () => exerciseService.getMuscles(),
      staleTime: SLOW_STALE_TIME,
    },
    queryClient,
  );
}

/** Personal records per exercise (`GET /analytics/max-lifts`). */
export function useMaxLiftsQuery() {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.maxLifts, locale],
      queryFn: () => analyticsService.getMaxLifts(),
    },
    queryClient,
  );
}

/** The user's workouts (`GET /workouts`). */
export function useWorkoutsQuery() {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.workouts, locale],
      queryFn: () => workoutService.getWorkouts(),
    },
    queryClient,
  );
}
