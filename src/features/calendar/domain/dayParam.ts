import { isValid, parseISO } from "date-fns";

/** The `?date=yyyy-MM-dd` that other screens use to open a day, or null. */
export function parseDayParam(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = parseISO(value);
  return isValid(day) ? day : null;
}
