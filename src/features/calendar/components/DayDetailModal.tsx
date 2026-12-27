import React, { useId } from "react";
import { AnimatePresence } from "framer-motion";
import { Activity, Calendar as CalIcon, X } from "lucide-react";
import type { Workout } from "../../../services/workout";
import type { WorkoutEditControls } from "../api/useWorkoutEdit";
import Modal from "../../../components/ui/Modal";
import { useT } from "../../../i18n/I18nContext";
import SessionCard from "./SessionCard";

interface Props {
  selectedDay: { date: Date; workouts: Workout[] } | null;
  /** The exercise-edit state and actions, passed whole instead of field by field. */
  edit: WorkoutEditControls;
  onClose: () => void;
  onDelete: (workoutId: string) => Promise<void>;
  onUpdateTime: (
    workoutId: string,
    startTime: string,
    endTime: string,
  ) => Promise<void>;
}

const DayDetailModal: React.FC<Props> = ({
  selectedDay,
  edit,
  onClose,
  onDelete,
  onUpdateTime,
}) => {
  const { t, date } = useT();
  const titleId = useId();
  const several = (selectedDay?.workouts.length ?? 0) > 1;

  return (
    <AnimatePresence>
      {selectedDay && (
        <Modal
          onClose={onClose}
          labelledBy={titleId}
          backdropClassName="bg-black/95"
          panelClassName="bg-surface rounded-t-lg sm:rounded-lg border border-white/10 shadow-lg w-full sm:max-w-md max-h-[90vh] flex flex-col"
        >
          {/* Modal header */}
          <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02] rounded-t-lg">
            <div>
              {!several && (
                <p className="text-xs font-semibold text-slate-400 tracking-wide mb-0.5">
                  {date(selectedDay.date, "PPP")}
                </p>
              )}
              <h3
                id={titleId}
                className="text-lg font-bold text-white tracking-tight leading-none"
              >
                {several
                  ? date(selectedDay.date, "PPP")
                  : selectedDay.workouts[0]?.title || t("calendar.day.session")}
              </h3>
              <div className="flex items-center gap-2 mt-1.5">
                {selectedDay.workouts.some((w) => w.google_event_id) && (
                  <span className="flex items-center gap-1">
                    <CalIcon size={9} className="text-slate-500" />
                    <span className="text-xs font-bold text-slate-500 tracking-wide">
                      {t("calendar.day.sourceCalendar")}
                    </span>
                  </span>
                )}
                {selectedDay.workouts.some((w) => w.health_data) && (
                  <span className="flex items-center gap-1">
                    <Activity size={9} className="text-blue-400/70" />
                    <span className="text-xs font-bold text-blue-400/70 tracking-wide">
                      {t("calendar.day.sourceHealth")}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-md transition-colors text-slate-500 hover:text-white ml-1"
                title={t("common.close")}
                aria-label={t("common.close")}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Sessions */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {selectedDay.workouts.map((workout) => (
              <SessionCard
                key={workout.id}
                workout={workout}
                showTitle={several}
                edit={edit}
                onDelete={onDelete}
                onUpdateTime={onUpdateTime}
              />
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-white/5 bg-black/20 rounded-b-lg">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-lg bg-primary text-white font-bold text-xs tracking-wide hover:bg-primary/90 transition-all"
            >
              {t("common.close")}
            </button>
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
};

export default DayDetailModal;
