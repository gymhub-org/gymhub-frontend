import { addHours, format } from "date-fns";
import type { MessageKey, Translate } from "../../i18n";
import type { Formatters } from "../../i18n/format";
import type { Muscle } from "../../services/exercise";
import type { WeeklyAssignment } from "./types";

export interface EventPayload {
  title: string;
  start: string;
  end: string;
}

export type Mode = "single" | "weekly";
export type SplitType = 3 | 4;

export const SPLITS: Record<SplitType, { labelKey: MessageKey }[]> = {
  3: [
    { labelKey: "calendar.split.backBiceps" },
    { labelKey: "calendar.split.chestShouldersTriceps" },
    { labelKey: "calendar.split.legsAbs" },
  ],
  4: [
    { labelKey: "calendar.split.backBiceps" },
    { labelKey: "calendar.split.shouldersTriceps" },
    { labelKey: "calendar.split.chestAbs" },
    { labelKey: "calendar.split.legs" },
  ],
};

export const DEFAULT_TIME = "10:00";
export const SPLIT_OFFSETS: Record<SplitType, number[]> = {
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
};

export function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return format(d, "yyyy-MM-dd");
}

export function buildEventTimes(
  date: string,
  time: string,
): { start: string; end: string } {
  const [h, m] = time.split(":").map(Number);
  const start = new Date(`${date}T${time}`);
  start.setHours(h, m, 0, 0);
  const end = addHours(start, 1);
  return {
    start: start.toISOString().slice(0, 19),
    end: end.toISOString().slice(0, 19),
  };
}

export function fmtDate(
  dateStr: string,
  formatDate: Formatters["date"],
): string {
  const [y, mo, d] = dateStr.split("-").map(Number);
  return formatDate(new Date(y, mo - 1, d), "eee d MMM");
}

export function validateSingleForm(
  selectedMuscles: string[],
  singleStart: string,
  singleEnd: string,
  t: Translate,
): string | null {
  if (selectedMuscles.length === 0) return t("calendar.create.pickMuscle");
  if (singleEnd <= singleStart) return t("calendar.create.endAfterStart");
  return null;
}

export function buildSingleEventTitle(
  muscles: Muscle[],
  selectedIds: string[],
): string {
  return selectedIds
    .map((id) => muscles.find((m) => m.id === id)?.name ?? "")
    .filter(Boolean)
    .map((n) => n.charAt(0).toUpperCase() + n.slice(1))
    .join(" - ");
}

export function buildSingleEvent(
  title: string,
  date: string,
  startTime: string,
  endTime: string,
): EventPayload {
  return {
    title,
    start: new Date(`${date}T${startTime}`).toISOString().slice(0, 19),
    end: new Date(`${date}T${endTime}`).toISOString().slice(0, 19),
  };
}

export function buildWeeklyEvents(
  splitType: SplitType,
  assignments: Record<number, WeeklyAssignment>,
  t: Translate,
): EventPayload[] {
  return SPLITS[splitType].map((day, i) => ({
    title: t(day.labelKey),
    ...buildEventTimes(
      assignments[i]?.date ?? daysFromNow(i + 1),
      assignments[i]?.time ?? DEFAULT_TIME,
    ),
  }));
}

// ── Date picker ─────────────────────────────────────────────────────────────
