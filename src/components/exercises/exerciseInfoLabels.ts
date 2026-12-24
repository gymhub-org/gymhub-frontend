import type { ExerciseInfo } from "../../services/exercise";

/**
 * English labels for the library codes shown in the exercise detail. One map,
 * shaped as `field -> code -> label`, so moving it to the i18n bundles is
 * mechanical. Unknown codes fall back to the code itself, humanised.
 */
export const INFO_FIELD_LABELS: Record<keyof ExerciseInfo, string> = {
  level: "Level",
  equipment: "Equipment",
  mechanic: "Mechanic",
  force: "Force",
  category: "Category",
};

export const INFO_VALUE_LABELS: Record<
  keyof ExerciseInfo,
  Record<string, string>
> = {
  level: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    expert: "Expert",
  },
  equipment: {
    barbell: "Barbell",
    dumbbell: "Dumbbell",
    cable: "Cable",
    machine: "Machine",
    kettlebells: "Kettlebell",
    "body only": "Body only",
    bands: "Bands",
    "e-z curl bar": "EZ bar",
    "exercise ball": "Exercise ball",
    "foam roll": "Foam roll",
    "medicine ball": "Medicine ball",
    other: "Other",
  },
  mechanic: { compound: "Compound", isolation: "Isolation" },
  force: { push: "Push", pull: "Pull", static: "Static" },
  category: {
    strength: "Strength",
    powerlifting: "Powerlifting",
    "olympic weightlifting": "Olympic weightlifting",
    strongman: "Strongman",
    cardio: "Cardio",
    stretching: "Stretching",
    plyometrics: "Plyometrics",
  },
};

const humanise = (code: string) => {
  const text = code.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const infoValueLabel = (
  field: keyof ExerciseInfo,
  code: string,
): string => INFO_VALUE_LABELS[field][code.toLowerCase()] ?? humanise(code);

/** The info rows that have a value, in display order. */
export function infoRows(info: ExerciseInfo) {
  return (Object.keys(INFO_FIELD_LABELS) as (keyof ExerciseInfo)[])
    .filter((field) => !!info[field])
    .map((field) => ({
      field,
      label: INFO_FIELD_LABELS[field],
      value: infoValueLabel(field, info[field] as string),
    }));
}

/** English labels of the tracking types, for the detail header. */
export const TRACKING_TYPE_LABELS: Record<string, string> = {
  weight_reps: "Weight × reps",
  reps: "Reps",
  duration: "Duration",
  weight_duration: "Weight × duration",
  cardio: "Cardio",
};

export const trackingTypeLabel = (type: string): string =>
  TRACKING_TYPE_LABELS[type] ?? humanise(type);
