import React from "react";
import type { Workout } from "../../../services/workout";
import { useT } from "../../../i18n/I18nContext";
import { groupWorkoutSets } from "../domain/groupSets";
import type { TimeEdit } from "../types";
import { MuscleLabel } from "./WorkoutBodies";

const FIELDS = ["start", "end"] as const;

const LABEL = {
  start: "calendar.day.start",
  end: "calendar.day.end",
} as const;

interface TimeEditViewProps {
  workout: Workout;
  timeEdit: TimeEdit;
  onChange: (t: TimeEdit) => void;
}

const TimeEditView: React.FC<TimeEditViewProps> = ({
  workout,
  timeEdit,
  onChange,
}) => {
  const { t } = useT();
  const muscleGroups = groupWorkoutSets(workout.exercise_sets, t);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {FIELDS.map((field) => (
          <label
            key={field}
            className="flex flex-col gap-1 text-xs font-bold text-slate-400"
          >
            {t(LABEL[field])}
            <input
              type="time"
              value={timeEdit[field]}
              onChange={(e) =>
                onChange({ ...timeEdit, [field]: e.target.value })
              }
              className="input-field py-2 px-3 text-lg text-white tabular-nums"
            />
          </label>
        ))}
      </div>
      {timeEdit.end && timeEdit.end < timeEdit.start && (
        <p className="text-xs text-slate-400">{t("calendar.day.nextDay")}</p>
      )}

      {muscleGroups.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-600 tracking-wide">
            {t("calendar.day.muscleGroups")}
          </p>
          {muscleGroups.map((mg) => (
            <div key={mg.id}>
              <MuscleLabel name={mg.name} />
              <div className="mt-1 flex flex-wrap gap-1.5 px-1">
                {mg.exercises.map((eg) => (
                  <span
                    key={eg.id}
                    className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/8 text-xs font-semibold text-slate-400 first-letter:uppercase inline-block"
                  >
                    {eg.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimeEditView;
