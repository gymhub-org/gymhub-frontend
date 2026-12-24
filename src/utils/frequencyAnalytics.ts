import type { ExerciseFrequency } from "../services/analytics";
import { localizedName } from "../services/exercise";
import { translateEs, type Translate } from "../i18n";

export function aggregateByMuscle(
  data: ExerciseFrequency[],
  t: Translate = translateEs,
): { name: string; count: number }[] {
  const acc = data.reduce((map: Record<string, number>, curr) => {
    const m = curr.muscle_name
      ? localizedName(curr.muscle_name, curr.muscle_display_name)
      : t("analytics.frequency.other");
    map[m] = (map[m] || 0) + curr.count;
    return map;
  }, {});
  return Object.entries(acc)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function aggregateByExercise(
  data: ExerciseFrequency[],
): { name: string; count: number }[] {
  return data
    .filter((d) => d.exercise_name)
    .slice(0, 10)
    .map((d) => ({
      name: d.muscle_name
        ? `${localizedName(d.muscle_name, d.muscle_display_name)} — ${localizedName(d.exercise_name, d.exercise_display_name)}`
        : localizedName(d.exercise_name, d.exercise_display_name),
      count: d.count,
    }));
}
