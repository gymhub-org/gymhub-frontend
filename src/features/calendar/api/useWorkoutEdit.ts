import { useState, useCallback } from "react";
import {
  workoutService,
  Workout,
  ExerciseSet,
  ExerciseSetPayload,
} from "../../../services/workout";
import { displayName } from "../../../services/exercise";
import { useToast } from "../../../context/ToastContext";
import type { DraftSet } from "../types";
import {
  buildSetFields,
  inputsFromSet,
  isBlank,
  resolveTrackingType,
  storedSetPayload,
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
  | "saveSession"
>;

export function useWorkoutEdit(refresh: () => Promise<void>) {
  const { addToast } = useToast();
  const { t } = useT();
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [draftSets, setDraftSets] = useState<DraftSet[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  /** The draft is the stored sets, nothing else; more are added by searching. */
  const enterEditMode = useCallback((workout: Workout) => {
    const storedByExId: Record<string, ExerciseSet[]> = {};
    for (const s of workout.exercise_sets) {
      (storedByExId[s.exercise_id] ??= []).push(s);
    }
    setDraftSets(
      workout.exercise_sets.map((s) => ({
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
      })),
    );
    setEditingWorkoutId(workout.id);
  }, []);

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

  /** Stores a change that needs no editor: ticked sets or the notes. */
  const saveSession = useCallback(
    async (
      workout: Workout,
      change: { sets?: ExerciseSet[]; notes?: string | null },
    ) => {
      try {
        await workoutService.updateWorkout(workout.id, {
          start_time: workout.start_time,
          end_time: workout.end_time,
          title: workout.title,
          exercise_sets: (change.sets ?? workout.exercise_sets).map(
            storedSetPayload,
          ),
          ...("notes" in change ? { notes: change.notes } : {}),
        });
        await refresh();
        return true;
      } catch {
        addToast(t("calendar.tick.error"), "error");
        return false;
      }
    },
    [refresh, addToast, t],
  );

  return {
    saveSession,
    editingWorkoutId,
    draftSets,
    isSaving,
    enterEditMode,
    cancelEdit,
    saveEdit,
    setDraftSets,
  };
}
