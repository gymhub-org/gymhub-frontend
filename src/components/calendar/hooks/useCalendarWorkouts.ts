import { useCallback, useMemo } from "react";
import type { Workout } from "../../../services/workout";
import { useWorkoutMonthQueries } from "../../../hooks/useCachedQueries";
import { monthKey, monthWindow } from "../../../utils/dateRange";

/**
 * Workouts of the visible month and its neighbours (the grid shows their
 * spill-over days), one cached query per month: navigating asks only for the
 * months not seen yet, and a write invalidates them all. `fetchWorkouts`
 * refreshes the visible window and resolves with the fresh list.
 */
export function useCalendarWorkouts(visibleDate: Date = new Date()) {
  const visibleMonth = monthKey(visibleDate);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const months = useMemo(() => monthWindow(visibleDate), [visibleMonth]);
  const queries = useWorkoutMonthQueries(months);

  // Months arrive in order; a month with no data yet contributes nothing.
  const workouts = useMemo(
    () => queries.flatMap((q) => q.data ?? []),
    // `data` identities change only when a month's data does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queries.map((q) => q.dataUpdatedAt).join(",")],
  );
  const loading = queries.some((q) => q.data === undefined && q.isFetching);
  const error = queries.some((q) => q.isError);

  const refetchers = queries.map((q) => q.refetch);
  const fetchWorkouts = useCallback(
    async (options: { propagateError?: boolean } = {}): Promise<Workout[]> => {
      const results = await Promise.all(refetchers.map((refetch) => refetch()));
      const failed = results.find((r) => r.isError);
      if (failed) {
        if (options.propagateError) throw failed.error;
        return [];
      }
      return results.flatMap((r) => r.data ?? []);
    },
    // The refetch functions are stable per query observer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visibleMonth],
  );

  return { workouts, loading, error, fetchWorkouts };
}
