import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  isSameDay,
} from "date-fns";
import { parseWorkoutTime } from "../utils/dateUtils";
import { workoutService, WorkoutCreate } from "../services/workout";
import { useToast } from "../context/ToastContext";
import CalendarHeader from "../components/calendar/CalendarHeader";
import CalendarGrid from "../components/calendar/CalendarGrid";
import CalendarLegend from "../components/calendar/CalendarLegend";
import CreateEventModal, {
  EventPayload,
} from "../components/calendar/CreateEventModal";
import DayDetailModal from "../components/calendar/DayDetailModal";
import CardioUploadModal from "../components/calendar/CardioUploadModal";
import { useCalendarSync } from "../components/calendar/hooks/useCalendarSync";
import { useCalendarWorkouts } from "../components/calendar/hooks/useCalendarWorkouts";
import { payloadFromStoredSet } from "../utils/setModel";
import { useWorkoutEdit } from "../components/calendar/hooks/useWorkoutEdit";
import { useCalendarModals } from "../components/calendar/hooks/useCalendarModals";
import { MS_PER_DAY, CALENDAR_GRID_SIZE } from "../components/calendar/helpers";
import ErrorState from "../components/ui/ErrorState";
import { useT } from "../i18n/I18nContext";

const Calendar: React.FC = () => {
  const { t } = useT();
  const { addToast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const { workouts, loading, error, fetchWorkouts } = useCalendarWorkouts();
  const { isSyncing, syncPhase, handleSync } = useCalendarSync(fetchWorkouts);
  const {
    selectedDayDate,
    setSelectedDayDate,
    isCreatingEvent,
    setIsCreatingEvent,
    isUploadingCardio,
    setIsUploadingCardio,
  } = useCalendarModals();

  // The open day-modal is derived from the live workout list, so any refresh
  // (calendar pull, health sync, edit, delete) flows into it automatically.
  // A day left with no workouts collapses to null, which closes the modal.
  const selectedDayWorkouts = useMemo(() => {
    if (!selectedDayDate) return null;
    const dayWorkouts = workouts.filter((w) =>
      isSameDay(parseWorkoutTime(w.start_time), selectedDayDate),
    );
    return dayWorkouts.length > 0
      ? { date: selectedDayDate, workouts: dayWorkouts }
      : null;
  }, [workouts, selectedDayDate]);

  // Refresh the workout list; the derived day-modal above updates on its own.
  const refreshAll = useCallback(async () => {
    await fetchWorkouts();
  }, [fetchWorkouts]);

  const {
    editingWorkoutId,
    draftSets,
    isSaving,
    enterEditMode,
    cancelEdit,
    saveEdit,
    setDraftSets,
  } = useWorkoutEdit(refreshAll);

  const daysInGrid = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    const result = [...days];
    // Pad to a fixed 6×7 grid
    while (result.length < CALENDAR_GRID_SIZE) {
      result.push(new Date(result[result.length - 1].getTime() + MS_PER_DAY));
    }
    return result;
  }, [currentDate]);

  useEffect(() => {
    fetchWorkouts();
  }, [currentDate]); // eslint-disable-line react-hooks/exhaustive-deps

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
    const workout = workouts.find((w) => w.id === workoutId);
    if (!workout) return;
    await workoutService.updateWorkout(workoutId, {
      start_time: startTime,
      end_time: endTime,
      title: workout.title,
      exercise_sets: workout.exercise_sets.map(payloadFromStoredSet),
    });
    await refreshAll();
    addToast(t("calendar.timeUpdated"), "success");
  };

  const closeModal = () => {
    setSelectedDayDate(null);
    cancelEdit();
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto flex flex-col">
      <CalendarHeader
        currentDate={currentDate}
        isSyncing={isSyncing}
        syncPhase={syncPhase}
        onPrev={() => setCurrentDate(subMonths(currentDate, 1))}
        onNext={() => setCurrentDate(addMonths(currentDate, 1))}
        onToday={() => setCurrentDate(new Date())}
        onSync={handleSync}
        onCreateEvent={() => setIsCreatingEvent(true)}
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
          workouts={workouts}
          loading={loading}
          onDayClick={(day) => setSelectedDayDate(day)}
        />
      )}

      <CalendarLegend />

      <CreateEventModal
        isOpen={isCreatingEvent}
        onClose={() => setIsCreatingEvent(false)}
        onSubmit={handleCreateEvent}
      />

      <CardioUploadModal
        isOpen={isUploadingCardio}
        onClose={() => setIsUploadingCardio(false)}
        onSynced={fetchWorkouts}
      />

      <DayDetailModal
        selectedDay={selectedDayWorkouts}
        editingWorkoutId={editingWorkoutId}
        draftSets={draftSets}
        isSaving={isSaving}
        onClose={closeModal}
        onEnterEdit={enterEditMode}
        onCancelEdit={cancelEdit}
        onSaveEdit={saveEdit}
        onDraftChange={setDraftSets}
        onDelete={handleDeleteWorkout}
        onUpdateTime={handleUpdateTime}
      />
    </div>
  );
};

export default Calendar;
