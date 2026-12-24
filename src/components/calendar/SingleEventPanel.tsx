import React from "react";
import type { Muscle } from "../../services/exercise";
import { useT } from "../../i18n/I18nContext";
import ErrorState from "../ui/ErrorState";
import EventDatePicker from "./EventDatePicker";

export type MusclesState = "loading" | "success" | "empty" | "error";

interface SingleEventPanelProps {
  muscles: Muscle[];
  musclesState: MusclesState;
  onRetryMuscles: () => void;
  selectedMuscles: string[];
  onToggle: (id: string) => void;
  date: string;
  onDateChange: (v: string) => void;
  startTime: string;
  onStartChange: (v: string) => void;
  endTime: string;
  onEndChange: (v: string) => void;
}

const SingleEventPanel: React.FC<SingleEventPanelProps> = ({
  muscles,
  musclesState,
  onRetryMuscles,
  selectedMuscles,
  onToggle,
  date,
  onDateChange,
  startTime,
  onStartChange,
  endTime,
  onEndChange,
}) => {
  const { t } = useT();
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">
          {t("calendar.day.muscleGroups")}
        </p>
        {musclesState === "loading" ? (
          <p className="text-[10px] text-slate-600 font-semibold">
            {t("calendar.create.loadingMuscles")}
          </p>
        ) : musclesState === "error" ? (
          <ErrorState
            variant="inline"
            title={t("common.musclesLoadError")}
            onRetry={onRetryMuscles}
          />
        ) : musclesState === "empty" ? (
          <p className="text-[10px] text-slate-600 font-semibold">
            {t("calendar.create.noMuscles")}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {muscles.map((m) => {
              const on = selectedMuscles.includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => onToggle(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all capitalize ${
                    on
                      ? "bg-primary/15 border-primary/40 text-primary"
                      : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-300"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">
          {t("calendar.create.date")}
        </p>
        <EventDatePicker value={date} onChange={onDateChange} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">
            {t("calendar.day.start")}
          </p>
          <input
            type="time"
            value={startTime}
            onChange={(e) => onStartChange(e.target.value)}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-3 py-3 text-xs text-white outline-none focus:border-primary/50 transition-colors"
          />
        </div>
        <div>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">
            {t("calendar.day.end")}
          </p>
          <input
            type="time"
            value={endTime}
            onChange={(e) => onEndChange(e.target.value)}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-3 py-3 text-xs text-white outline-none focus:border-primary/50 transition-colors"
          />
        </div>
      </div>
    </div>
  );
};
// ── Weekly-planning panel ───────────────────────────────────────────────────

export default SingleEventPanel;
