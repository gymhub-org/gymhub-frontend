import { useState, useCallback } from "react";
import {
  workoutService,
  Workout,
  ExerciseSet,
  ExerciseSetPayload,
} from "../../../services/workout";
import {
  exerciseService,
  Exercise,
  displayName,
} from "../../../services/exercise";
import { useToast } from "../../../context/ToastContext";
import type { DraftSet } from "../types";
import {
  buildSetFields,
  emptyInputs,
  inputsFromSet,
  isBlank,
  resolveTrackingType,
} from "../../../utils/setModel";
import { useT } from "../../../i18n/I18nContext";

/** What the day modal needs to edit a workout's exercises. */
export type WorkoutEditControls = Pick<
  ReturnType<typeof useWorkoutEdit>,
  | "editingWorkoutId"
  | "draftSets"
  | "isSaving"
  | "enterEditMode"
  | "cancelEdit"
  | "saveEdit"
  | "setDraftSets"
>;

export function useWorkoutEdit(refresh: () => Promise<void>) {
  const { addToast } = useToast();
  const { t } = useT();
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [draftSets, setDraftSets] = useState<DraftSet[]>([]);
  const [muscleExercises, setMuscleExercises] = useState<
    Record<string, Exercise[]>
  >({});
  const [isSaving, setIsSaving] = useState(false);

  const enterEditMode = useCallback(
    async (workout: Workout) => {
      const existingByExId: Record<string, DraftSet[]> = {};
      const storedByExId: Record<string, ExerciseSet[]> = {};
      for (const s of workout.exercise_sets) {
        (storedByExId[s.exercise_id] ??= []).push(s);
      }
      const draft: DraftSet[] = workout.exercise_sets.map((s) => {
        const d: DraftSet = {
          exercise_id: s.exercise_id,
          exercise_name: s.exercise ? displayName(s.exercise) : "",
          muscle_name: s.exercise?.muscle ? displayName(s.exercise.muscle) : "",
          muscle_id: s.exercise?.muscle?.id ?? "",
          tracking_type: resolveTrackingType(
            s.exercise?.tracking_type,
            storedByExId[s.exercise_id],
          ),
          inputs: inputsFromSet(s),
          is_completed: s.is_completed,
        };
        if (!existingByExId[d.exercise_id]) existingByExId[d.exercise_id] = [];
        existingByExId[d.exercise_id].push(d);
        return d;
      });

      const muscleIds = [
        ...new Set(draft.map((s) => s.muscle_id).filter(Boolean)),
      ];
      const cache: Record<string, Exercise[]> = { ...muscleExercises };
      try {
        await Promise.all(
          muscleIds.map(async (mid) => {
            if (!cache[mid])
              cache[mid] = await exerciseService.getExercises(mid);
          }),
        );
      } catch {
        addToast(t("calendar.edit.loadError"), "error");
        return;
      }
      setMuscleExercises(cache);

      // The exercise list is the authority on the tracking type once the API
      // exposes it; keep the inferred one for exercises that do not declare it.
      for (const d of draft) {
        const declared = (cache[d.muscle_id] ?? []).find(
          (e) => e.id === d.exercise_id,
        )?.tracking_type;
        if (declared) d.tracking_type = resolveTrackingType(declared);
      }

      const muscleIdToName: Record<string, string> = {};
      for (const d of draft) {
        if (d.muscle_id && d.muscle_name)
          muscleIdToName[d.muscle_id] = d.muscle_name;
      }

      for (const mid of muscleIds) {
        const muscleName = muscleIdToName[mid];
        if (!muscleName) continue;
        for (const ex of cache[mid] ?? []) {
          if (!existingByExId[ex.id]) {
            draft.push({
              exercise_id: ex.id,
              exercise_name: displayName(ex),
              muscle_name: muscleName,
              muscle_id: mid,
              tracking_type: resolveTrackingType(ex.tracking_type),
              inputs: emptyInputs(),
              is_completed: false,
            });
          }
        }
      }

      setDraftSets(draft);
      setEditingWorkoutId(workout.id);
    },
    [muscleExercises, addToast, t],
  );

  const cancelEdit = useCallback(() => {
    setEditingWorkoutId(null);
    setDraftSets([]);
  }, []);

  const saveEdit = useCallback(
    async (workout: Workout) => {
      // A row is kept when it is completed or has something typed; kept rows
      // must hold every field their tracking type requires.
      const payload: ExerciseSetPayload[] = [];
      for (const s of draftSets) {
        if (!s.is_completed && isBlank(s.inputs)) continue;
        const built = buildSetFields(s.tracking_type, s.inputs);
        if (!built.ok) {
          addToast(
            t("calendar.edit.fillIn", { name: s.exercise_name }),
            "error",
          );
          return;
        }
        payload.push({
          exercise_id: s.exercise_id,
          is_completed: s.is_completed,
          ...built.fields,
        });
      }
      setIsSaving(true);
      try {
        await workoutService.updateWorkout(workout.id, {
          start_time: workout.start_time,
          end_time: workout.end_time,
          title: workout.title,
          exercise_sets: payload,
        });
        await refresh();
        setEditingWorkoutId(null);
        setDraftSets([]);
        addToast(t("calendar.edit.updated"), "success");
      } catch {
        addToast(t("calendar.edit.error"), "error");
      } finally {
        setIsSaving(false);
      }
    },
    [draftSets, refresh, addToast, t],
  );

  return {
    editingWorkoutId,
    draftSets,
    muscleExercises,
    isSaving,
    enterEditMode,
    cancelEdit,
    saveEdit,
    setDraftSets,
  };
}
