import React, { useId } from "react";
import { format } from "date-fns";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import { AnimatePresence } from "framer-motion";
import {
  X,
  Check,
  Trash2,
  Pencil,
  Activity,
  Calendar as CalIcon,
  Clock,
} from "lucide-react";
import type { Workout } from "../../../services/workout";
import type { WorkoutEditControls } from "../api/useWorkoutEdit";
import {
  CardioBody,
  FutureBody,
  MuscleLabel,
  WeightsBody,
} from "./WorkoutBodies";
import Modal from "../../../components/ui/Modal";
import EditBody from "./EditBody";
import WheelPicker from "./WheelPicker";
import { groupWorkoutSets } from "../domain/groupSets";
import { HOURS, MINUTES } from "../domain/time";
import { classifyWorkout } from "../domain/classifyWorkout";
import { useTimeEdit } from "../hooks/useTimeEdit";
import { useDeleteConfirmation } from "../hooks/useDeleteConfirmation";
import ModalFooter from "./ModalFooter";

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
  const {
    editingWorkoutId,
    draftSets,
    isSaving,
    enterEditMode: onEnterEdit,
    cancelEdit: onCancelEdit,
    saveEdit: onSaveEdit,
    setDraftSets: onDraftChange,
  } = edit;
  const {
    deleteConfirmId,
    isDeleting,
    toggleConfirm,
    confirmDelete,
    clear: clearDelete,
  } = useDeleteConfirmation();

  const {
    timeEditId,
    timeEdit,
    isSavingTime,
    startTimeEdit,
    clear: clearTimeEdit,
    save: saveTime,
    setTimeEdit,
    isActive: isInTimeEdit,
  } = useTimeEdit();

  const handleClose = () => {
    clearDelete();
    clearTimeEdit();
    onClose();
  };

  const handleSaveTime = async () => {
    if (!selectedDay) return;
    if (await saveTime(selectedDay.workouts, onUpdateTime)) handleClose();
  };

  return (
    <AnimatePresence>
      {selectedDay && (
        <Modal
          onClose={handleClose}
          labelledBy={titleId}
          backdropClassName="bg-black/95"
          panelClassName="bg-surface rounded-t-lg sm:rounded-lg border border-white/10 shadow-lg w-full sm:max-w-md max-h-[90vh] flex flex-col"
        >
          {/* Modal header */}
          <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02] rounded-t-lg">
            <div>
              <p className="text-xs font-semibold text-slate-500 tracking-wide mb-0.5">
                {date(selectedDay.date, "PPP")}
              </p>
              <h3
                id={titleId}
                className="text-lg font-bold text-white tracking-tight leading-none"
              >
                {selectedDay.workouts[0]?.title || t("calendar.day.session")}
              </h3>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  <span className="text-xs font-bold text-slate-600 tracking-wide">
                    {t("calendar.day.sourceDb")}
                  </span>
                </span>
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
                onClick={handleClose}
                className="p-2 hover:bg-white/5 rounded-md transition-colors text-slate-500 hover:text-white ml-1"
                title={t("common.close")}
                aria-label={t("common.close")}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Workout bodies */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {selectedDay.workouts.map((workout) => {
              const kind = classifyWorkout(workout);
              const future = kind === "planned";
              const cardio = kind === "cardio";
              const isEditing = editingWorkoutId === workout.id;
              const isTimeEditing = isInTimeEdit(workout.id);
              const notEditing = !isEditing && !isTimeEditing;

              return (
                <div key={workout.id}>
                  <div className="flex items-center justify-between gap-2 mb-3 min-h-9">
                    {selectedDay.workouts.length > 1 ? (
                      <p className="text-xs font-bold text-slate-600 tracking-wide">
                        {workout.title} ·{" "}
                        {format(parseWorkoutTime(workout.start_time), "HH:mm")}
                      </p>
                    ) : (
                      <span />
                    )}
                    {notEditing && (
                      <div className="flex items-center gap-1">
                        {!future && !cardio && (
                          <button
                            onClick={() => onEnterEdit(workout)}
                            className="p-2 hover:bg-white/5 rounded-md transition-colors text-slate-500 hover:text-primary"
                            title={t("calendar.day.editExercises")}
                            aria-label={t("calendar.day.editExercises")}
                          >
                            <Pencil size={15} />
                          </button>
                        )}
                        {future && (
                          <button
                            onClick={() => startTimeEdit(workout)}
                            className="p-2 hover:bg-white/5 rounded-md transition-colors text-slate-500 hover:text-primary"
                            title={t("calendar.day.editTime")}
                            aria-label={t("calendar.day.editTime")}
                          >
                            <Clock size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => toggleConfirm(workout.id)}
                          className={`p-2 rounded-md transition-colors ${
                            deleteConfirmId === workout.id
                              ? "bg-danger/15 text-danger"
                              : "hover:bg-white/5 text-slate-500 hover:text-danger"
                          }`}
                          title={t("common.delete")}
                          aria-label={t("common.delete")}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {deleteConfirmId === workout.id && (
                    <div className="mb-4 space-y-3 rounded-lg border border-danger/20 bg-danger/5 p-3">
                      <p className="text-xs font-bold text-danger text-center leading-relaxed">
                        {t("calendar.day.deleteTitle")}
                        {workout.google_event_id && (
                          <span className="block text-slate-500 mt-0.5">
                            {t("calendar.day.deleteBody")}
                          </span>
                        )}
                      </p>
                      <ModalFooter
                        onCancel={clearDelete}
                        onConfirm={() => confirmDelete(onDelete)}
                        confirmLabel={t("common.delete")}
                        confirmIcon={<Trash2 size={13} />}
                        variant="danger"
                        isLoading={isDeleting}
                      />
                    </div>
                  )}

                  {isTimeEditing && timeEdit ? (
                    <TimeEditView
                      workout={workout}
                      timeEdit={timeEdit}
                      onChange={setTimeEdit}
                    />
                  ) : isEditing ? (
                    <EditBody draftSets={draftSets} onChange={onDraftChange} />
                  ) : future ? (
                    <FutureBody workout={workout} />
                  ) : cardio ? (
                    <CardioBody workout={workout} />
                  ) : (
                    <WeightsBody workout={workout} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-white/5 bg-black/20 rounded-b-lg">
            {timeEditId ? (
              <ModalFooter
                onCancel={clearTimeEdit}
                onConfirm={handleSaveTime}
                confirmLabel={t("calendar.day.saveTime")}
                confirmIcon={<Check size={13} />}
                isLoading={isSavingTime}
              />
            ) : editingWorkoutId ? (
              <ModalFooter
                onCancel={onCancelEdit}
                onConfirm={() => {
                  const w = selectedDay.workouts.find(
                    (w) => w.id === editingWorkoutId,
                  );
                  if (w) onSaveEdit(w);
                }}
                confirmLabel={t("common.save")}
                confirmIcon={<Check size={13} />}
                isLoading={isSaving}
              />
            ) : (
              <button
                onClick={handleClose}
                className="w-full py-3 rounded-lg bg-primary text-white font-bold text-xs tracking-wide shadow-xl hover:bg-primary/90 transition-all"
              >
                {t("common.close")}
              </button>
            )}
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
};

/* ── Time edit view ─────────────────────────────────────────── */

import type { TimeEdit } from "../types";
import { useT } from "../../../i18n/I18nContext";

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

export default DayDetailModal;
