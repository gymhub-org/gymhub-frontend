import {
  addMonths,
  endOfMonth,
  format,
  startOfMonth,
  subMonths,
} from "date-fns";

/**
 * The API stores naive UTC datetimes, so a range bound is sent as the UTC
 * instant without a zone suffix (the same convention `parseWorkoutTime` reads).
 */
export const toApiDate = (d: Date): string => d.toISOString().slice(0, 19);

/** `yyyy-MM` identity of the (local) month containing `d`. */
export const monthKey = (d: Date): string => format(d, "yyyy-MM");

/** The visible month and its neighbours: the calendar grid shows their spill-over days. */
export const monthWindow = (visible: Date): Date[] => {
  const start = startOfMonth(visible);
  return [subMonths(start, 1), start, addMonths(start, 1)];
};

/** The first instant of the first month through the last instant of the last. */
export const spanOfMonths = (months: Date[]): { start: Date; end: Date } => ({
  start: startOfMonth(months[0]),
  end: endOfMonth(months[months.length - 1]),
});
