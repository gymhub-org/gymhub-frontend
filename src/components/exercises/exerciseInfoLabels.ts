import type { ExerciseInfo } from "../../services/exercise";

/**
 * Spanish labels (the app's current UI language) for the library codes shown
 * in the exercise detail. One map, shaped as `field -> code -> label`, so
 * moving it to the i18n bundles is mechanical. Unknown codes fall back to the
 * code itself, humanised.
 */
export const INFO_FIELD_LABELS: Record<keyof ExerciseInfo, string> = {
  level: "Nivel",
  equipment: "Material",
  mechanic: "Mecánica",
  force: "Fuerza",
  category: "Categoría",
};

export const INFO_VALUE_LABELS: Record<
  keyof ExerciseInfo,
  Record<string, string>
> = {
  level: {
    beginner: "Principiante",
    intermediate: "Intermedio",
    expert: "Experto",
  },
  equipment: {
    barbell: "Barra",
    dumbbell: "Mancuerna",
    cable: "Polea",
    machine: "Máquina",
    kettlebells: "Kettlebell",
    "body only": "Peso corporal",
    bands: "Bandas",
    "e-z curl bar": "Barra Z",
    "exercise ball": "Fitball",
    "foam roll": "Rodillo",
    "medicine ball": "Balón medicinal",
    other: "Otro",
  },
  mechanic: { compound: "Compuesto", isolation: "Aislado" },
  force: { push: "Empuje", pull: "Tirón", static: "Estático" },
  category: {
    strength: "Fuerza",
    powerlifting: "Powerlifting",
    "olympic weightlifting": "Halterofilia",
    strongman: "Strongman",
    cardio: "Cardio",
    stretching: "Estiramientos",
    plyometrics: "Pliometría",
  },
};

/** Static texts of the detail view (Spanish for now; i18n PR moves them). */
export const DETAIL_TEXT = {
  instructions: "Instrucciones",
  noInstructions: "Este ejercicio aún no tiene instrucciones.",
  loadError: "No se pudo cargar el detalle del ejercicio",
  retry: "Reintentar",
} as const;

/** Muscle names used only when the API sends no `display_name`. */
const MUSCLE_FALLBACK_LABELS: Record<string, string> = {
  chest: "Pecho",
  shoulders: "Hombros",
  triceps: "Tríceps",
  biceps: "Bíceps",
  back: "Espalda",
  abs: "Abdomen",
  glutes: "Glúteos",
  hamstrings: "Isquiotibiales",
  quadriceps: "Cuádriceps",
  calves: "Gemelos",
  cardio: "Cardio",
};

const capitalise = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Capitalised display name of a muscle; never the raw slug if avoidable. */
export const muscleLabel = (slug: string, displayName?: string | null) =>
  capitalise(displayName?.trim() || MUSCLE_FALLBACK_LABELS[slug] || slug);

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

/** Spanish labels of the tracking types, for the detail header. */
export const TRACKING_TYPE_LABELS: Record<string, string> = {
  weight_reps: "Peso × reps",
  reps: "Reps",
  duration: "Duración",
  weight_duration: "Peso × duración",
  cardio: "Cardio",
};

export const trackingTypeLabel = (type: string): string =>
  TRACKING_TYPE_LABELS[type] ?? humanise(type);
