import { useOnLocaleChange } from "../../../i18n/useOnLocaleChange";
import { useCallback, useEffect, useRef, useState } from "react";
import { exerciseService } from "../../../services/exercise";
import type { Exercise } from "../../../services/exercise";
import { analyticsService, MaxLift } from "../../../services/analytics";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";

interface UseExerciseDataResult {
  exercises: Exercise[];
  prsMap: Record<string, MaxLift>;
  selectedMuscleId: string | null;
  setSelectedMuscleId: (id: string | null) => void;
  loading: boolean;
  error: boolean;
  reload: () => void;
}

export function useExerciseData(): UseExerciseDataResult {
  const { addToast } = useToast();
  const { t } = useT();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [prsMap, setPrsMap] = useState<Record<string, MaxLift>>({});
  const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // Only the latest request may write state (guards the visibility refetch race).
  const requestId = useRef(0);

  const fetchData = useCallback(
    (background: boolean) => {
      const id = ++requestId.current;
      if (!background) {
        setLoading(true);
        setError(false);
      }
      // The catalog is required; personal records are optional, so a failed
      // max-lifts request must not hide the exercises.
      Promise.allSettled([
        exerciseService.getExercises(),
        analyticsService.getMaxLifts(),
      ])
        .then(([exsRes, liftsRes]) => {
          if (id !== requestId.current) return;
          if (exsRes.status === "rejected") throw exsRes.reason;
          setExercises(
            exsRes.value.sort((a, b) => a.name.localeCompare(b.name)),
          );
          setPrsMap(
            liftsRes.status === "fulfilled"
              ? Object.fromEntries(
                  liftsRes.value.map((l) => [l.exercise_id, l]),
                )
              : {},
          );
          setError(false);
        })
        .catch(() => {
          if (id !== requestId.current) return;
          // A failed background refresh keeps the data already on screen.
          if (background) addToast(t("exercises.refreshError"), "error");
          else setError(true);
        })
        .finally(() => {
          if (id === requestId.current) setLoading(false);
        });
    },
    [addToast, t],
  );

  useEffect(() => {
    fetchData(false);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchData(true);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useOnLocaleChange(() => fetchData(false));

  const reload = useCallback(() => fetchData(false), [fetchData]);

  return {
    exercises,
    prsMap,
    selectedMuscleId,
    setSelectedMuscleId,
    loading,
    error,
    reload,
  };
}
