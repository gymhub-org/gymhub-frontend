import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import { subDays } from "date-fns";
import { useT } from "../i18n/I18nContext";
import { exerciseService } from "../services/exercise";
import { analyticsService } from "../services/analytics";
import { workoutService, type Workout } from "../services/workout";
import { monthKey, spanOfMonths, toApiDate } from "../utils/dateRange";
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

/**
 * The workouts of each month in `months`, one cached query per month: the
 * calendar asks for the visible month and its neighbours, and a month already
 * seen is served from the cache when the user navigates back to it.
 */
export function useWorkoutMonthQueries(months: Date[]) {
  const { locale } = useT();
  return useQueries(
    {
      queries: months.map((month) => {
        const { start, end } = spanOfMonths([month]);
        return {
          queryKey: [queryKeys.workouts, locale, "month", monthKey(month)],
          queryFn: () =>
            workoutService.getWorkouts(toApiDate(start), toApiDate(end)),
        };
      }),
    },
    queryClient,
  );
}

/** The workouts between two days (`yyyy-MM-dd`); either end may be open. */
export function useWorkoutRangeQuery(
  from: string,
  to: string,
  enabled: boolean,
) {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.workouts, locale, "range", from, to],
      queryFn: () =>
        workoutService.getWorkouts(from || undefined, to || undefined),
      enabled,
    },
    queryClient,
  );
}

/** The history opens with the last 90 days; "older" extends it by 180 at a time. */
export const INITIAL_WINDOW_DAYS = 90;
export const OLDER_STEP_DAYS = 180;

export interface WorkoutWindow {
  workouts: Workout[];
  /** The window reached back to the very first workout. */
  complete: boolean;
}

/**
 * Workouts since `windowDays` ago, upcoming ones included. The previous window
 * stays on screen while a wider one loads. An empty recent window widens to
 * everything, so a user with only old sessions never sees a misleading empty
 * state.
 */
export function useWorkoutWindowQuery(windowDays: number) {
  const { locale } = useT();
  return useQuery(
    {
      queryKey: [queryKeys.workouts, locale, "window", windowDays],
      queryFn: async (): Promise<WorkoutWindow> => {
        const since = toApiDate(subDays(new Date(), windowDays));
        const recent = await workoutService.getWorkouts(since);
        if (recent.length > 0 || windowDays !== INITIAL_WINDOW_DAYS) {
          return { workouts: recent, complete: false };
        }
        return { workouts: await workoutService.getWorkouts(), complete: true };
      },
      placeholderData: keepPreviousData,
    },
    queryClient,
  );
}
