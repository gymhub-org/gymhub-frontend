import { addDays, format } from "date-fns";
import { toApiDate } from "../../../utils/dateRange";

export const DEFAULT_EVENT_TIME = "10:00";

export const HOURS = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0"),
);
export const MINUTES = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0"),
);

/** The local date `n` days from today, as `yyyy-MM-dd`. */
export const daysFromNow = (n: number): string =>
  format(addDays(new Date(), n), "yyyy-MM-dd");

/** A local `yyyy-MM-dd` and `HH:mm` as the naive UTC string the API takes. */
export const toBackendIso = (date: string, time: string): string =>
  toApiDate(new Date(`${date}T${time}`));

export const fmtDuration = (ms: number) => {
  const total = Math.round(ms / 60000);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};
