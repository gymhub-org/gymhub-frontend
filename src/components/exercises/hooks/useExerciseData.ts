import { useCallback, useMemo, useState } from "react";
import type { Exercise } from "../../../services/exercise";
import type { MaxLift } from "../../../services/analytics";
import {
  useExercisesQuery,
  useMaxLiftsQuery,
} from "../../../hooks/useCachedQueries";

interface UseExerciseDataResult {
  exercises: Exercise[];
  prsMap: Record<string, MaxLift>;
  selectedMuscleId: string | null;
  setSelectedMuscleId: (id: string | null) => void;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

/**
 * The exercise list and the user's records, served from the query cache: a
 * revisit within the stale time shows them instantly, and writes invalidate
 * them. The catalog is required; personal records are optional, so a failed
 * max-lifts request never hides the exercises.
 */
export function useExerciseData(): UseExerciseDataResult {
  const catalog = useExercisesQuery();
  const lifts = useMaxLiftsQuery();
  const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>(null);

  const exercises = useMemo(
    () =>
      [...(catalog.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
    [catalog.data],
  );
  const prsMap = useMemo(
    () => Object.fromEntries((lifts.data ?? []).map((l) => [l.exercise_id, l])),
    [lifts.data],
  );

  const catalogLoading = catalog.data === undefined && catalog.isFetching;
  const recordsLoading =
    catalog.data !== undefined && lifts.data === undefined && lifts.isFetching;

  const { refetch: refetchCatalog } = catalog;
  const { refetch: refetchLifts } = lifts;
  const reload = useCallback(() => {
    void refetchCatalog();
    void refetchLifts();
  }, [refetchCatalog, refetchLifts]);

  return {
    exercises,
    prsMap,
    selectedMuscleId,
    setSelectedMuscleId,
    // Wait for both so the records do not pop in after the list. A retry
    // after an error is "loading" again, not the error screen.
    loading: catalogLoading || recordsLoading,
    error: catalog.isError && catalog.data === undefined && !catalog.isFetching,
    reload,
  };
}
