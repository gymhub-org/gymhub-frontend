import React, { useId, useState } from "react";
import { format } from "date-fns";
import { Check, Clock, Pencil, Trash2 } from "lucide-react";
import ConfirmButton from "../../../components/ui/ConfirmButton";
import { useT } from "../../../i18n/I18nContext";
import type { Workout } from "../../../services/workout";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import type { WorkoutEditControls } from "../api/useWorkoutEdit";
import { classifyWorkout } from "../domain/classifyWorkout";
import { useTimeEdit } from "../hooks/useTimeEdit";
import EditBody from "./EditBody";
import ModalActions from "../../../components/ui/ModalActions";
import TimeEditView from "./TimeEditView";
import {
  CardioBody,
  ChecklistBody,
  FutureBody,
  WeightsBody,
} from "./WorkoutBodies";
import SessionNotes from "./SessionNotes";

interface Props {
  workout: Workout;
  /** False when the dialog is already named after this session. */
  showTitle: boolean;
  edit: WorkoutEditControls;
  onDelete: (workoutId: string) => Promise<void>;
  onUpdateTime: (
    workoutId: string,
    startTime: string,
    endTime: string,
  ) => Promise<void>;
}

const action =
  "inline-flex items-center justify-center min-h-11 min-w-11 md:min-h-0 md:min-w-0 p-2 rounded-md transition-colors text-slate-400 hover:bg-white/5 hover:text-primary";

/** One session of the day: its own heading, actions and editors. */
const SessionCard: React.FC<Props> = ({
  workout,
  showTitle,
  edit,
  onDelete,
  onUpdateTime,
}) => {
  const { t } = useT();
  const headingId = useId();
  const time = useTimeEdit();
  const [isDeleting, setIsDeleting] = useState(false);

  const kind = classifyWorkout(workout);
  const planned = kind === "planned";
  const isEditing = edit.editingWorkoutId === workout.id;
  const isTimeEditing = time.isActive(workout.id);
  const hasPending =
    kind !== "cardio" && workout.exercise_sets.some((s) => !s.is_completed);
  const canTick =
    format(parseWorkoutTime(workout.start_time), "yyyy-MM-dd") <=
    format(new Date(), "yyyy-MM-dd");
  const title = workout.title || t("calendar.day.session");

  const remove = async () => {
    setIsDeleting(true);
    try {
      await onDelete(workout.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-2 mb-3 min-h-9">
        <h4 id={headingId} className="text-sm font-bold text-white">
          {showTitle && <span className="mr-2">{title}</span>}
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {format(parseWorkoutTime(workout.start_time), "HH:mm")}
          </span>
        </h4>
        {!isEditing && !isTimeEditing && (
          <div className="flex items-center gap-1">
            {(kind === "strength" || hasPending) && (
              <button
                onClick={() => edit.enterEditMode(workout)}
                className={action}
                title={t("calendar.day.editExercises")}
                aria-label={t("calendar.day.editExercises")}
              >
                <Pencil size={15} />
              </button>
            )}
            {planned && (
              <button
                onClick={() => time.startTimeEdit(workout)}
                className={action}
                title={t("calendar.day.editTime")}
                aria-label={t("calendar.day.editTime")}
              >
                <Clock size={15} />
              </button>
            )}
            <ConfirmButton
              popover
              message={
                workout.google_event_id
                  ? `${t("calendar.day.deleteTitle")} ${t("calendar.day.deleteBody")}`
                  : t("calendar.day.deleteTitle")
              }
              onConfirm={remove}
              busy={isDeleting}
              triggerLabel={t("common.delete")}
              triggerClassName="inline-flex items-center justify-center min-h-11 min-w-11 md:min-h-0 md:min-w-0 p-2 rounded-md transition-colors text-slate-400 hover:bg-white/5 hover:text-danger"
            >
              <Trash2 size={15} />
            </ConfirmButton>
          </div>
        )}
      </div>

      {isTimeEditing && time.timeEdit ? (
        <TimeEditView
          workout={workout}
          timeEdit={time.timeEdit}
          onChange={time.setTimeEdit}
        />
      ) : isEditing ? (
        <EditBody
          draftSets={edit.draftSets}
          onChange={edit.setDraftSets}
          canTick={canTick}
        />
      ) : hasPending ? (
        <ChecklistBody
          workout={workout}
          canTick={canTick}
          onSave={(sets) => edit.saveSession(workout, { sets })}
        />
      ) : planned ? (
        <FutureBody workout={workout} />
      ) : kind === "cardio" ? (
        <CardioBody workout={workout} />
      ) : (
        <WeightsBody workout={workout} />
      )}

      {!isEditing && !isTimeEditing && (
        <SessionNotes
          notes={workout.notes}
          onSave={(notes) => edit.saveSession(workout, { notes })}
        />
      )}

      {(isTimeEditing || isEditing) && (
        <div className="mt-4">
          {isTimeEditing ? (
            <ModalActions
              onCancel={time.clear}
              onConfirm={() => time.save([workout], onUpdateTime)}
              confirmLabel={t("calendar.day.saveTime")}
              confirmIcon={<Check size={13} />}
              isLoading={time.isSavingTime}
            />
          ) : (
            <ModalActions
              onCancel={edit.cancelEdit}
              onConfirm={() => edit.saveEdit(workout)}
              confirmLabel={t("common.save")}
              confirmIcon={<Check size={13} />}
              isLoading={edit.isSaving}
            />
          )}
        </div>
      )}
    </section>
  );
};

export default SessionCard;
