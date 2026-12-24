import { useState, useCallback, useEffect, useRef } from "react";
import { workoutService, Workout } from "../../../services/workout";
import { useOnLocaleChange } from "../../../i18n/useOnLocaleChange";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import {
  monthKey,
  monthWindow,
  spanOfMonths,
  toApiDate,
} from "../../../utils/dateRange";

/**
 * Workouts of the visible month and its neighbours only (the grid shows their
 * spill-over days). Months already loaded are not asked for again when the user
 * navigates; `fetchWorkouts` refreshes the visible window after a write.
 */
export function useCalendarWorkouts(visibleDate: Date = new Date()) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestSequence = useRef(0);
  const loadedMonths = useRef(new Set<string>());
  const visible = useRef(visibleDate);
  visible.current = visibleDate;
  const latestWorkouts = useRef<Workout[]>([]);

  const load = useCallback(
    async (
      options: { force?: boolean; propagateError?: boolean } = {},
    ): Promise<Workout[]> => {
      const wanted = monthWindow(visible.current);
      const missing = options.force
        ? wanted
        : wanted.filter((m) => !loadedMonths.current.has(monthKey(m)));
      if (missing.length === 0) return latestWorkouts.current;

      const { start, end } = spanOfMonths(missing);
      const requestId = ++requestSequence.current;
      setLoading(true);
      setError(false);
      try {
        const fresh = await workoutService.getWorkouts(
          toApiDate(start),
          toApiDate(end),
        );
        if (requestId === requestSequence.current) {
          // A forced refresh replaces everything; a navigation merges the new
          // span into what is already loaded, swapping any overlap.
          const kept = options.force
            ? []
            : latestWorkouts.current.filter((w) => {
                const t = parseWorkoutTime(w.start_time).getTime();
                return t < start.getTime() || t > end.getTime();
              });
          const merged = [...kept, ...fresh];
          latestWorkouts.current = merged;
          setWorkouts(merged);
          if (options.force) loadedMonths.current.clear();
          missing.forEach((m) => loadedMonths.current.add(monthKey(m)));
        }
        return fresh;
      } catch (requestError) {
        if (requestId === requestSequence.current) {
          setError(true);
        }
        if (options.propagateError) throw requestError;
        return [];
      } finally {
        if (requestId === requestSequence.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  const fetchWorkouts = useCallback(
    (options: { propagateError?: boolean } = {}): Promise<Workout[]> =>
      load({ ...options, force: true }),
    [load],
  );

  // Navigating asks only for the months not loaded yet.
  const visibleMonth = monthKey(visibleDate);
  useEffect(() => {
    void load();
  }, [visibleMonth, load]);

  // Exercise and muscle names come back in the request language.
  useOnLocaleChange(() => {
    void fetchWorkouts();
  });

  return { workouts, loading, error, fetchWorkouts };
}
