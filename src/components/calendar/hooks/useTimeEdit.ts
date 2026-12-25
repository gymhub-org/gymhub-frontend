import { useState } from "react";
import type { Workout } from "../../../services/workout";
import type { TimeEdit } from "../types";
import { parseWorkoutTime } from "../../../utils/dateUtils";

export function useTimeEdit() {
  const [timeEditId, setTimeEditId] = useState<string | null>(null);
  const [timeEdit, setTimeEdit] = useState<TimeEdit | null>(null);
  const [isSavingTime, setIsSavingTime] = useState(false);

  const startTimeEdit = (w: Workout) => {
    const start = parseWorkoutTime(w.start_time);
    const end = parseWorkoutTime(w.end_time);
    setTimeEdit({
      startH: start.getHours(),
      startM: start.getMinutes(),
      endH: end.getHours(),
      endM: end.getMinutes(),
    });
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
    if (!timeEditId || !timeEdit) return false;
    const w = workouts.find((x) => x.id === timeEditId);
    if (!w) return false;

    // Use local date parts from the correctly-parsed (UTC-aware) base date.
    // Then build a new Date in local space so toISOString() gives the right UTC.
    const base = parseWorkoutTime(w.start_time);
    const makeISO = (h: number, m: number) => {
      const d = new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
        h,
        m,
        0,
        0,
      );
      return d.toISOString().slice(0, 19); // UTC, no Z, no ms — matches backend format
    };

    setIsSavingTime(true);
    try {
      await onUpdateTime(
        timeEditId,
        makeISO(timeEdit.startH, timeEdit.startM),
        makeISO(timeEdit.endH, timeEdit.endM),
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
