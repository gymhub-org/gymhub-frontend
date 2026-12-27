import React, { useCallback, useMemo, useState } from "react";
import { addMonths, subMonths } from "date-fns";
import { workoutService, WorkoutCreate } from "../services/workout";
import { useToast } from "../context/ToastContext";
import CalendarHeader from "../features/calendar/components/CalendarHeader";
import CalendarGrid from "../features/calendar/components/CalendarGrid";
import CalendarLegend from "../features/calendar/components/CalendarLegend";
import CreateEventModal, {
  EventPayload,
} from "../features/calendar/components/CreateEventModal";
import DayDetailModal from "../features/calendar/components/DayDetailModal";
import UnreadLines from "../features/calendar/components/UnreadLines";
import ImportActivitiesDialog from "../features/calendar/components/ImportActivitiesDialog";
import CardioUploadModal from "../features/calendar/components/CardioUploadModal";
import { useCalendarSync } from "../features/calendar/api/useCalendarSync";
import { useCalendarWorkouts } from "../features/calendar/api/useCalendarWorkouts";
import { useWorkoutEdit } from "../features/calendar/api/useWorkoutEdit";
import { useCalendarModals } from "../features/calendar/hooks/useCalendarModals";
import {
  buildMonthGrid,
  dayKey,
  groupByDay,
} from "../features/calendar/domain/monthGrid";
import ErrorState from "../components/ui/ErrorState";
import { useT } from "../i18n/I18nContext";
import { useSearchParams } from "react-router-dom";
import { parseDayParam } from "../features/calendar/domain/dayParam";

const Calendar: React.FC = () => {
  const { t } = useT();
  const { addToast } = useToast();
  const [params] = useSearchParams();
  const [linkedDay] = useState(() => parseDayParam(params.get("date")));
  const [currentDate, setCurrentDate] = useState(() => linkedDay ?? new Date());
  const { workouts, loading, error, fetchWorkouts } =
    useCalendarWorkouts(currentDate);
  const [isImporting, setIsImporting] = useState(false);
  const {
    isSyncing,
    syncPhase,
    lastSynced,
    handleSync,
    unreadLines,
    dismissUnreadLines,
  } = useCalendarSync(fetchWorkouts, () => setIsImporting(true));
  const {
    selectedDayDate,
    setSelectedDayDate,
    isCreatingEvent,
    setIsCreatingEvent,
    isUploadingCardio,
    setIsUploadingCardio,
  } = useCalendarModals(linkedDay);

  // Set when the create dialog was opened from a day of the grid.
  const [createDate, setCreateDate] = useState<string>();

  const workoutsByDay = useMemo(() => groupByDay(workouts), [workouts]);

  // The open day-modal is derived from the live workout list, so any refresh
  // (calendar pull, health sync, edit, delete) flows into it automatically.
  // A day left with no workouts collapses to null, which closes the modal.
  const selectedDayWorkouts = useMemo(() => {
    if (!selectedDayDate) return null;
    const dayWorkouts = workoutsByDay.get(dayKey(selectedDayDate));
    return dayWorkouts
      ? { date: selectedDayDate, workouts: dayWorkouts }
      : null;
  }, [workoutsByDay, selectedDayDate]);

  // Refresh the workout list; the derived day-modal above updates on its own.
  const refreshAll = useCallback(async () => {
    await fetchWorkouts();
  }, [fetchWorkouts]);

  const workoutEdit = useWorkoutEdit(refreshAll);

  const daysInGrid = useMemo(() => buildMonthGrid(currentDate), [currentDate]);

  const handleDeleteWorkout = async (workoutId: string) => {
    try {
      await workoutService.deleteWorkout(workoutId);
      // The derived day-modal recomputes from the refreshed list and closes
      // itself if this was the day's last workout.
      await fetchWorkouts();
      addToast(t("calendar.deleted"), "success");
    } catch {
      addToast(t("calendar.deleteError"), "error");
    }
  };

  const handleCreateEvent = async (events: EventPayload[]) => {
    await Promise.all(
      events.map((e) =>
        workoutService.createWorkout({
          title: e.title,
          start_time: e.start,
          end_time: e.end,
          exercise_sets: [],
        } as WorkoutCreate),
      ),
    );
    await fetchWorkouts();
    setIsCreatingEvent(false);
    addToast(
      events.length > 1
        ? t("calendar.created.many", { count: events.length })
        : t("calendar.created.one"),
      "success",
    );
  };

  const handleUpdateTime = async (
    workoutId: string,
    startTime: string,
    endTime: string,
  ) => {
    // Both are UTC ISO strings in the same format, so they compare as text.
    // Throwing tells the time editor to stay open.
    if (endTime <= startTime) {
      addToast(t("calendar.timeInvalidRange"), "error");
      throw new RangeError();
    }
    try {
      await workoutService.updateWorkoutTimes(workoutId, {
        start_time: startTime,
        end_time: endTime,
      });
    } catch (error) {
      addToast(t("calendar.timeUpdateError"), "error");
      throw error;
    }
    await refreshAll();
    addToast(t("calendar.timeUpdated"), "success");
  };

  const closeModal = () => {
    setSelectedDayDate(null);
    workoutEdit.cancelEdit();
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto flex flex-col">
      <CalendarHeader
        currentDate={currentDate}
        isSyncing={isSyncing}
        syncPhase={syncPhase}
        lastSynced={lastSynced}
        onPrev={() => setCurrentDate(subMonths(currentDate, 1))}
        onNext={() => setCurrentDate(addMonths(currentDate, 1))}
        onToday={() => setCurrentDate(new Date())}
        onSync={handleSync}
        onImport={() => setIsImporting(true)}
        onCreateEvent={() => {
          setCreateDate(undefined);
          setIsCreatingEvent(true);
        }}
        onUploadCardio={() => setIsUploadingCardio(true)}
      />

      {error && !loading ? (
        <ErrorState
          message={t("calendar.loadError")}
          onRetry={() => fetchWorkouts()}
          retrying={loading}
        />
      ) : (
        <CalendarGrid
          daysInGrid={daysInGrid}
          currentDate={currentDate}
          workoutsByDay={workoutsByDay}
          loading={loading}
          onDayClick={(day) => setSelectedDayDate(day)}
          onEmptyDayClick={(day) => {
            setCreateDate(dayKey(day));
            setIsCreatingEvent(true);
          }}
        />
      )}

      <CalendarLegend />

      <CreateEventModal
        isOpen={isCreatingEvent}
        initialDate={createDate}
        onClose={() => setIsCreatingEvent(false)}
        onSubmit={handleCreateEvent}
      />

      <UnreadLines lines={unreadLines} onClose={dismissUnreadLines} />
      {/* After the unread lines: two dialogs never open on top of each other. */}
      {isImporting && unreadLines.length === 0 && (
        <ImportActivitiesDialog
          onClose={() => setIsImporting(false)}
          onImported={() => {
            setIsImporting(false);
            void fetchWorkouts();
          }}
        />
      )}

      <CardioUploadModal
        isOpen={isUploadingCardio}
        onClose={() => setIsUploadingCardio(false)}
        onSynced={fetchWorkouts}
      />

      <DayDetailModal
        selectedDay={selectedDayWorkouts}
        edit={workoutEdit}
        onClose={closeModal}
        onDelete={handleDeleteWorkout}
        onUpdateTime={handleUpdateTime}
      />
    </div>
  );
};

export default Calendar;
