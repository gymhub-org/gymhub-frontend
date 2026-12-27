import React from "react";
import type { Workout } from "../../../services/workout";
import { useT } from "../../../i18n/I18nContext";
import { groupWorkoutSets } from "../domain/groupSets";
import { HOURS, MINUTES } from "../domain/time";
import type { TimeEdit } from "../types";
import { MuscleLabel } from "./WorkoutBodies";
import WheelPicker from "./WheelPicker";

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
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs font-bold text-slate-500 tracking-wide">
            {t("calendar.day.start")}
          </p>
          <div
            className="flex items-center gap-1 rounded-lg px-2 py-1"
            style={{ background: "rgba(255,255,255,0.03)" }}
          >
            <WheelPicker
              items={HOURS}
              selectedIndex={timeEdit.startH}
              onChange={(h) => onChange({ ...timeEdit, startH: h })}
            />
            <span className="text-2xl font-bold text-slate-600 pb-0.5">:</span>
            <WheelPicker
              items={MINUTES}
              selectedIndex={timeEdit.startM}
              onChange={(m) => onChange({ ...timeEdit, startM: m })}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-xs font-bold text-slate-500 tracking-wide">
            {t("calendar.day.end")}
          </p>
          <div
            className="flex items-center gap-1 rounded-lg px-2 py-1"
            style={{ background: "rgba(255,255,255,0.03)" }}
          >
            <WheelPicker
              items={HOURS}
              selectedIndex={timeEdit.endH}
              onChange={(h) => onChange({ ...timeEdit, endH: h })}
            />
            <span className="text-2xl font-bold text-slate-600 pb-0.5">:</span>
            <WheelPicker
              items={MINUTES}
              selectedIndex={timeEdit.endM}
              onChange={(m) => onChange({ ...timeEdit, endM: m })}
            />
          </div>
        </div>
      </div>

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
