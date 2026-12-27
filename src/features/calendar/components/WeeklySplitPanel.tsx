import React from "react";
import { useT } from "../../../i18n/I18nContext";
import type { WeeklyAssignment } from "../types";
import EventDatePicker from "./EventDatePicker";
import { SPLITS, type SplitType } from "../domain/eventPlan";
/** `HH:mm` one hour later, the length a session has until it is changed. */
const oneHourAfter = (time: string) =>
  `${String((Number(time.slice(0, 2)) + 1) % 24).padStart(2, "0")}${time.slice(2)}`;

interface WeeklySplitPanelProps {
  splitType: SplitType;
  onSplitChange: (t: SplitType) => void;
  assignments: Record<number, WeeklyAssignment>;
  onAssignmentChange: (i: number, val: WeeklyAssignment) => void;
}

const WeeklySplitPanel: React.FC<WeeklySplitPanelProps> = ({
  splitType,
  onSplitChange,
  assignments,
  onAssignmentChange,
}) => {
  const { t } = useT();
  const split = SPLITS[splitType];
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold text-slate-500 tracking-wide mb-3">
          {t("calendar.create.splitType")}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {([3, 4] as SplitType[]).map((n) => (
            <button
              key={n}
              onClick={() => onSplitChange(n)}
              className={`py-2.5 rounded-lg text-xs font-bold tracking-wide border transition-all ${
                splitType === n
                  ? "bg-primary/15 border-primary/40 text-primary"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
              }`}
            >
              {t("calendar.create.splitDays", { n })}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {split.map((day, i) => {
          const asgn = assignments[i];
          if (!asgn) return null;
          return (
            <div
              key={i}
              className="bg-white/[0.02] border border-white/[0.06] rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary">
                    {String.fromCharCode(65 + i)}
                  </span>
                </div>
                <p className="text-xs font-bold text-white leading-tight">
                  {t(day.labelKey)}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-bold text-slate-600 tracking-wide mb-1.5">
                    {t("calendar.create.date")}
                  </p>
                  <EventDatePicker
                    value={asgn.date}
                    onChange={(v) =>
                      onAssignmentChange(i, { ...asgn, date: v })
                    }
                    className="text-xs"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-600 tracking-wide mb-1.5">
                    {t("calendar.create.startTime")}
                  </p>
                  <input
                    type="time"
                    value={asgn.time}
                    onChange={(e) =>
                      onAssignmentChange(i, { ...asgn, time: e.target.value })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-md px-2 py-2 text-xs text-white outline-none focus:border-primary/50"
                  />
                </div>
                <label className="text-xs font-bold text-slate-400 tracking-wide">
                  <span className="block mb-1.5">{t("calendar.day.end")}</span>
                  <input
                    type="time"
                    value={asgn.end ?? oneHourAfter(asgn.time)}
                    onChange={(e) =>
                      onAssignmentChange(i, { ...asgn, end: e.target.value })
                    }
                    className="font-normal w-full bg-black/40 border border-white/10 rounded-md px-2 py-2 text-xs text-white outline-none focus:border-primary/50"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklySplitPanel;
