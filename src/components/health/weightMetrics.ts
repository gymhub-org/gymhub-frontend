import type { MessageKey } from "../../i18n";
import type { WeightLogEntry } from "../../services/health";

export const todayIso = (): string => new Date().toISOString().slice(0, 10);

export const bmiCategoryKey = (b: number): MessageKey =>
  b < 18.5
    ? "health.weight.bmi.under"
    : b < 25
      ? "health.weight.bmi.normal"
      : b < 30
        ? "health.weight.bmi.over"
        : "health.weight.bmi.obese";

export interface WeightMetrics {
  latest: WeightLogEntry | undefined;
  weightDelta: number | null;
  fatDelta: number | null;
  bmi: number | null;
  bmiDelta: number | null;
  leanMass: number | null;
  leanDelta: number | null;
}

/**
 * KPIs of a weight log: the latest entry and its change since the first entry
 * of the period; BMI needs the user's height, lean mass needs body fat.
 */
export function computeWeightMetrics(
  logs: WeightLogEntry[],
  heightM: number | null,
): WeightMetrics {
  const latest = logs.at(-1);
  const first = logs.length > 1 ? logs[0] : null;
  const weightDelta =
    latest && first ? latest.weight_kg - first.weight_kg : null;
  const fatDelta =
    latest?.body_fat_pct != null && first?.body_fat_pct != null
      ? latest.body_fat_pct - first.body_fat_pct
      : null;

  const bmi = heightM && latest ? latest.weight_kg / heightM ** 2 : null;
  const bmiFirst = heightM && first ? first.weight_kg / heightM ** 2 : null;
  const bmiDelta = bmi != null && bmiFirst != null ? bmi - bmiFirst : null;

  const leanMass =
    latest?.body_fat_pct != null
      ? latest.weight_kg * (1 - latest.body_fat_pct / 100)
      : null;
  const leanMassFirst =
    first?.body_fat_pct != null
      ? first.weight_kg * (1 - first.body_fat_pct / 100)
      : null;
  const leanDelta =
    leanMass != null && leanMassFirst != null ? leanMass - leanMassFirst : null;

  return { latest, weightDelta, fatDelta, bmi, bmiDelta, leanMass, leanDelta };
}
