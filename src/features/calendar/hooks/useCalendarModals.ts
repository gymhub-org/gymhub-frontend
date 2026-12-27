import { useState } from "react";

export function useCalendarModals(initialDay: Date | null = null) {
  // Only the selected day is stored; the day's workouts are derived from the
  // live workout list in the page, so any refresh (e.g. a health sync) flows
  // into the open modal without needing to re-snapshot them here.
  const [selectedDayDate, setSelectedDayDate] = useState<Date | null>(
    initialDay,
  );
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [isUploadingCardio, setIsUploadingCardio] = useState(false);

  return {
    selectedDayDate,
    setSelectedDayDate,
    isCreatingEvent,
    setIsCreatingEvent,
    isUploadingCardio,
    setIsUploadingCardio,
  };
}
