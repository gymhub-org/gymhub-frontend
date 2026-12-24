import { useCallback } from "react";
import type { Workout } from "../../../services/workout";
import { useWorkoutsQuery } from "../../../hooks/useCachedQueries";

/**
 * The calendar's workouts, served from the query cache. `fetchWorkouts`
 * refetches on demand (after a sync or an edit) and resolves with the fresh
 * list; concurrent calls share the latest request.
 */
export function useCalendarWorkouts() {
  const { data, isFetching, isError, refetch } = useWorkoutsQuery();

  const fetchWorkouts = useCallback(
    async (options: { propagateError?: boolean } = {}): Promise<Workout[]> => {
      const result = await refetch();
      if (result.isError) {
        if (options.propagateError) throw result.error;
        return [];
      }
      return result.data ?? [];
    },
    [refetch],
  );

  return {
    workouts: data ?? [],
    // Only the first load is "loading": a refresh keeps the list on screen.
    loading: data === undefined && isFetching,
    error: isError,
    fetchWorkouts,
  };
}
