import React from "react";
import { format, isToday } from "date-fns";
import { motion } from "framer-motion";
import { SkeletonBlock } from "../../../components/ui/Skeleton";
import type { Workout } from "../../../services/workout";
import WorkoutIndicator from "./WorkoutIndicator";
import { CALENDAR_GRID_SIZE, dayKey } from "../domain/monthGrid";
import { WEEKDAY_KEYS } from "../types";
import { useT } from "../../../i18n/I18nContext";

interface Props {
  daysInGrid: Date[];
  currentDate: Date;
  workoutsByDay: Map<string, Workout[]>;
  loading: boolean;
  onDayClick: (day: Date, workouts: Workout[]) => void;
  /** Plans a session on a day of the month that has none. */
  onEmptyDayClick?: (day: Date) => void;
}

const CalendarGrid: React.FC<Props> = ({
  daysInGrid,
  currentDate,
  workoutsByDay,
  loading,
  onDayClick,
  onEmptyDayClick,
}) => {
  const { t, date } = useT();
  // Judged on the month shown, not on the neighbouring days of the grid.
  const emptyMonth =
    !loading &&
    !daysInGrid.some(
      (day) =>
        day.getMonth() === currentDate.getMonth() &&
        workoutsByDay.has(dayKey(day)),
    );
  return (
    <div
      aria-busy={loading}
      className="glass-card p-4 md:p-6 flex-1 flex flex-col min-h-[350px] md:min-h-[500px]"
    >
      {emptyMonth && (
        <p className="text-sm text-slate-400 text-center mb-2">
          {t("calendar.grid.emptyMonth")}
        </p>
      )}
      <div className="grid grid-cols-7 mb-1 border-b border-white/5">
        {WEEKDAY_KEYS.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-bold text-slate-400 tracking-[0.1em] py-2"
          >
            {t(day)}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 md:gap-2 flex-1 py-2">
        {loading
          ? Array.from({ length: CALENDAR_GRID_SIZE }).map((_, i) => (
              <SkeletonBlock
                key={i}
                className="min-h-11 md:min-h-20 rounded-md"
              />
            ))
          : daysInGrid.map((day, i) => {
              const dayWorkouts = workoutsByDay.get(dayKey(day)) ?? [];
              const outside = day.getMonth() !== currentDate.getMonth();
              const booked = !outside && dayWorkouts.length > 0;
              const plannable =
                !outside && !dayWorkouts.length && !!onEmptyDayClick;
              const interactive = booked || plannable;
              const Cell = interactive ? motion.button : motion.div;
              return (
                <Cell
                  key={i}
                  type={interactive ? "button" : undefined}
                  onClick={
                    booked
                      ? () => onDayClick(day, dayWorkouts)
                      : plannable
                        ? () => onEmptyDayClick(day)
                        : undefined
                  }
                  aria-label={
                    booked
                      ? t("calendar.grid.openDay", {
                          date: date(day, "PPP"),
                          count: dayWorkouts.length,
                        })
                      : plannable
                        ? t("calendar.grid.planDay", { date: date(day, "PPP") })
                        : undefined
                  }
                  className={`relative min-w-0 rounded-md md:rounded-lg border transition-colors flex flex-col p-1 md:p-2 min-h-11 md:min-h-20 group text-left ${
                    isToday(day)
                      ? "bg-primary/15 border-primary/50"
                      : outside
                        ? "text-subtle border-transparent"
                        : booked
                          ? "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.06] cursor-pointer"
                          : "bg-white/[0.01] border-white/[0.04] hover:border-white/20"
                  }`}
                >
                  <span
                    className={`text-xs font-bold self-start mb-1 ${isToday(day) ? "text-primary" : "text-slate-300"}`}
                  >
                    {format(day, "d")}
                  </span>
                  <div className="flex flex-wrap md:flex-col md:flex-nowrap gap-0.5 md:gap-1 mt-auto w-full">
                    {dayWorkouts.map((w, idx) => (
                      <span
                        key={idx}
                        className="flex items-center gap-1 min-w-0"
                      >
                        <WorkoutIndicator workout={w} />
                        <span className="hidden md:block truncate text-xs text-slate-300">
                          {w.title}
                        </span>
                      </span>
                    ))}
                  </div>
                </Cell>
              );
            })}
      </div>
    </div>
  );
};
export default CalendarGrid;
