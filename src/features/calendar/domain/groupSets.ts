import type { ExerciseSet } from "../../../services/workout";
import { displayName } from "../../../services/exercise";
import type { Translate } from "../../../i18n";
import type { DraftSet, ExerciseGroup, MuscleGroup } from "../types";

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name);

/** Stored sets by muscle and exercise. Ids decide the groups, names only the order. */
export const groupWorkoutSets = (
  sets: ExerciseSet[],
  t: Translate,
): MuscleGroup[] => {
  const muscles = new Map<string, MuscleGroup>();
  for (const s of sets) {
    if (!s.exercise?.name) continue; // skip sets with missing exercise data
    const muscleId = s.exercise.muscle?.id ?? "";
    let muscle = muscles.get(muscleId);
    if (!muscle) {
      muscle = {
        id: muscleId,
        name: s.exercise.muscle
          ? displayName(s.exercise.muscle)
          : t("calendar.noGroup"),
        exercises: [],
      };
      muscles.set(muscleId, muscle);
    }
    let exercise: ExerciseGroup | undefined = muscle.exercises.find(
      (e) => e.id === s.exercise_id,
    );
    if (!exercise) {
      exercise = {
        id: s.exercise_id,
        name: displayName(s.exercise),
        sets: [],
      };
      muscle.exercises.push(exercise);
    }
    exercise.sets.push(s);
  }
  return [...muscles.values()]
    .sort(byName)
    .map((m) => ({ ...m, exercises: m.exercises.sort(byName) }));
};

export interface DraftMuscleGroup {
  muscle_id: string;
  name: string;
  exercises: Record<string, DraftSet[]>;
}

/** The sets being edited, keyed by muscle id and then exercise id. */
export const groupDraftSets = (sets: DraftSet[]) => {
  const muscles: Record<string, DraftMuscleGroup> = {};
  for (const s of sets) {
    if (!s.muscle_id || !s.exercise_id) continue; // skip incomplete data
    const muscle = (muscles[s.muscle_id] ??= {
      muscle_id: s.muscle_id,
      name: s.muscle_name,
      exercises: {},
    });
    (muscle.exercises[s.exercise_id] ??= []).push(s);
  }
  return muscles;
};
