import { useState } from "react";
import { addDays, format } from "date-fns";
import { toBackendIso } from "../domain/time";
import type { Workout } from "../../../services/workout";
import type { TimeEdit } from "../types";
import { parseWorkoutTime } from "../../../utils/dateUtils";

export function useTimeEdit() {
  const [timeEditId, setTimeEditId] = useState<string | null>(null);
  const [timeEdit, setTimeEdit] = useState<TimeEdit | null>(null);
  const [isSavingTime, setIsSavingTime] = useState(false);

  const startTimeEdit = (w: Workout) => {
    const at = (utc: string) => format(parseWorkoutTime(utc), "HH:mm");
    setTimeEdit({ start: at(w.start_time), end: at(w.end_time) });
    setTimeEditId(w.id);
  };

  const clear = () => {
    setTimeEditId(null);
    setTimeEdit(null);
  };

  /**
   * Resolves to false when nothing was saved. `onUpdateTime` reports its own
   * errors; the editor then stays open so the times can be corrected.
   */
  const save = async (
    workouts: Workout[],
    onUpdateTime: (id: string, start: string, end: string) => Promise<void>,
  ): Promise<boolean> => {
    if (!timeEditId || !timeEdit?.start || !timeEdit.end) return false;
    const w = workouts.find((x) => x.id === timeEditId);
    if (!w) return false;

    const day = parseWorkoutTime(w.start_time);
    const at = (date: Date, time: string) =>
      toBackendIso(format(date, "yyyy-MM-dd"), time);
    const endDay = timeEdit.end < timeEdit.start ? addDays(day, 1) : day;

    setIsSavingTime(true);
    try {
      await onUpdateTime(
        timeEditId,
        at(day, timeEdit.start),
        at(endDay, timeEdit.end),
      );
      clear();
      return true;
    } catch {
      return false;
    } finally {
      setIsSavingTime(false);
    }
  };

  return {
    timeEditId,
    timeEdit,
    isSavingTime,
    startTimeEdit,
    clear,
    save,
    setTimeEdit,
    isActive: (wId: string) => timeEditId === wId,
  };
}
