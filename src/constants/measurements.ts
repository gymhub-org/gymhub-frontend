import type { MessageKey, Translate } from "../i18n";

const MEASUREMENT_KEYS: Record<string, MessageKey> = {
  kg: "unit.kg",
  reps: "unit.reps",
  s: "unit.seconds",
  min: "unit.minutes",
};

/** Translated unit of a personal-record measurement; unknown units pass through. */
export const measurementLabel = (measurement: string, t: Translate): string =>
  MEASUREMENT_KEYS[measurement]
    ? t(MEASUREMENT_KEYS[measurement])
    : measurement;
