import React from "react";
import { Clock } from "lucide-react";
import { isToday, isTomorrow } from "date-fns";
import type { Translate } from "../../i18n";
import { parseWorkoutTime } from "../../utils/dateUtils";
import { Workout } from "../../services/workout";
import { classifyWorkout } from "../../features/calendar/domain/classifyWorkout";
import WorkoutCardIcon from "./WorkoutCardIcon";
import { useT } from "../../i18n/I18nContext";

const relativeDate = (
  dateStr: string,
  t: Translate,
  relative: (date: Date) => string,
): string => {
  const d = parseWorkoutTime(dateStr);
  if (isToday(d)) return t("workouts.today");
  if (isTomorrow(d)) return t("workouts.tomorrow");
  return relative(d);
};

interface WorkoutCardHeaderProps {
  workout: Workout;
  isUpcoming: boolean;
}

const WorkoutCardHeader: React.FC<WorkoutCardHeaderProps> = ({
  workout,
  isUpcoming,
}) => {
  const { t, date, relative } = useT();
  const cardio = classifyWorkout(workout) === "cardio";

  return (
    <div className="flex items-start gap-4 relative z-10">
      <div
        className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border ${
          isUpcoming
            ? "bg-primary/5 border-primary/20 text-primary/50"
            : cardio
              ? "bg-accent/10 border-accent/20 text-accent"
              : "bg-primary/10 border-primary/20 text-primary"
        }`}
      >
        <WorkoutCardIcon isUpcoming={isUpcoming} isCardio={cardio} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h3 className="text-base font-bold text-white tracking-tight">
            {workout.title || t("workouts.defaultTitle")}
          </h3>
          {isUpcoming && (
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-bold tracking-wide rounded-md border border-primary/20">
              {relativeDate(workout.start_time, t, relative)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock size={11} className="text-primary" />
            {date(parseWorkoutTime(workout.start_time), "PPP · HH:mm")}
          </span>
          {!cardio && workout.exercise_sets.length > 0 && (
            <span className="text-slate-600">
              {
                new Set(
                  (isUpcoming
                    ? workout.exercise_sets
                    : workout.exercise_sets.filter((s) => s.is_completed)
                  )
                    .map((s) => s.exercise?.display_name || s.exercise?.name)
                    .filter(Boolean),
                ).size
              }{" "}
              {t("workouts.exercisesWord")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutCardHeader;
