import { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import { useT } from "../../../i18n/I18nContext";
import { useOnLocaleChange } from "../../../i18n/useOnLocaleChange";
import { displayName, localizedName } from "../../../services/exercise";

export interface UniqueExercise {
  id: string;
  name: string;
  muscle_id: string;
  muscle_name: string;
  /** In the user's language; the stored names stay the keys. */
  display_name?: string | null;
  muscle_display_name?: string | null;
  usage_count: number;
}

const MUSCLE_ORDER = [
  "pecho",
  "espalda",
  "hombro",
  "biceps",
  "triceps",
  "abdomen",
  "gluteos",
  "cuadriceps",
  "femoral",
  "gemelos",
];

/**
 * Everything the standardize screen needs: the unique exercises grouped by
 * muscle, the selection, the canonical name and the merge call.
 */
export function useStandardizeExercises() {
  const { t } = useT();
  const [exercises, setExercises] = useState<UniqueExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [standardName, setStandardName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [activeMuscle, setActiveMuscle] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Opening the screen only reads. It must never write: an automatic
    // cleanup call here once deleted catalog exercises when an admin opened it.
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.get("/exercises/unique");
      setExercises(Array.isArray(res.data) ? res.data : []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useOnLocaleChange(() => {
    fetchExercises();
  });

  /** The muscle in the user's language, from any of its exercises. */
  const muscleLabel = (stored: string): string => {
    const sample = exercises.find((e) => e.muscle_name === stored);
    return localizedName(stored, sample?.muscle_display_name);
  };

  const grouped = useMemo(() => {
    const g: Record<string, UniqueExercise[]> = {};
    for (const ex of exercises) {
      if (!g[ex.muscle_name]) g[ex.muscle_name] = [];
      g[ex.muscle_name].push(ex);
    }
    for (const m of Object.keys(g)) {
      g[m].sort((a, b) => a.name.localeCompare(b.name));
    }
    return g;
  }, [exercises]);

  const muscles = useMemo(() => {
    return Object.keys(grouped).sort((a, b) => {
      const ia = MUSCLE_ORDER.indexOf(a.toLowerCase());
      const ib = MUSCLE_ORDER.indexOf(b.toLowerCase());
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [grouped]);

  useEffect(() => {
    if (!activeMuscle && muscles.length > 0) setActiveMuscle(muscles[0]);
  }, [muscles, activeMuscle]);

  const visibleExercises = useMemo(() => {
    if (!activeMuscle) return [];
    const list = grouped[activeMuscle] || [];
    if (!search.trim()) return list;
    const s = search.toLowerCase();
    return list.filter(
      (ex) =>
        ex.name.toLowerCase().includes(s) ||
        displayName(ex).toLowerCase().includes(s),
    );
  }, [grouped, activeMuscle, search]);

  const selectedExercises = useMemo(
    () => exercises.filter((e) => selectedIds.has(e.id)),
    [exercises, selectedIds],
  );

  const selectedMuscles = useMemo(
    () => new Set(selectedExercises.map((e) => e.muscle_name)),
    [selectedExercises],
  );

  const crossMuscleWarning = selectedMuscles.size > 1;

  const toggleSelect = (ex: UniqueExercise) => {
    const next = new Set(selectedIds);
    if (next.has(ex.id)) {
      next.delete(ex.id);
      if (next.size === 0) setStandardName("");
    } else {
      next.add(ex.id);
      if (next.size === 1) setStandardName(ex.name);
    }
    setSelectedIds(next);
    setMessage(null);
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setStandardName("");
    setMessage(null);
  };

  const handleMerge = async () => {
    if (selectedIds.size < 2) {
      setMessage({ text: t("standardize.pickTwo"), type: "error" });
      return;
    }
    if (!standardName.trim()) {
      setMessage({ text: t("standardize.needName"), type: "error" });
      return;
    }

    const firstSelected = selectedExercises[0];
    if (!firstSelected) return;

    setIsSubmitting(true);
    setMessage(null);

    try {
      const res = await api.post("/exercises/standardize", {
        standard_name: standardName.trim(),
        exercise_ids_to_merge: Array.from(selectedIds),
        muscle_id: firstSelected.muscle_id,
      });
      // clearSelection also clears the message, so it must run first.
      clearSelection();
      const { merged, standard_name, workouts } = res.data.params ?? {};
      setMessage({
        text: t("standardize.merged", {
          merged: merged ?? selectedIds.size,
          name: standard_name ?? standardName.trim(),
          workouts: workouts ?? 0,
        }),
        type: "success",
      });
      await fetchExercises();
    } catch (err: unknown) {
      // The backend's `detail` is already in the request language; the generic
      // message of an Axios error ("Request failed with status code 400") is not.
      const detail = (err as { response?: { data?: { detail?: unknown } } })
        ?.response?.data?.detail;
      setMessage({
        text: typeof detail === "string" ? detail : t("standardize.error"),
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    exercises,
    loading,
    loadError,
    fetchExercises,
    selectedIds,
    selectedExercises,
    standardName,
    setStandardName,
    isSubmitting,
    message,
    activeMuscle,
    setActiveMuscle,
    search,
    setSearch,
    muscles,
    grouped,
    visibleExercises,
    crossMuscleWarning,
    toggleSelect,
    clearSelection,
    handleMerge,
    muscleLabel,
  };
}

export type StandardizeState = ReturnType<typeof useStandardizeExercises>;
