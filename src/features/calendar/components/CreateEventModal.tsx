import React, { useState, useEffect, useId, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { X, Loader2, CalendarDays, LayoutGrid, Check } from "lucide-react";
import { format } from "date-fns";
import { exerciseService } from "../../../services/exercise";
import type { Muscle } from "../../../services/exercise";
import type { WeeklyAssignment } from "../types";
import type { MessageKey } from "../../../i18n";
import { useT } from "../../../i18n/I18nContext";
import {
  SPLIT_OFFSETS,
  buildSingleEvent,
  buildSingleEventTitle,
  buildWeeklyEvents,
  validateSingleForm,
  type EventPayload,
  type Mode,
  type SplitType,
  makeDefaultSplit,
} from "../domain/eventPlan";
import { DEFAULT_EVENT_TIME } from "../domain/time";
import Modal, { MODAL_PANEL } from "../../../components/ui/Modal";
import SingleEventPanel, { type MusclesState } from "./SingleEventPanel";
import WeeklySplitPanel from "./WeeklySplitPanel";

export type { EventPayload } from "../domain/eventPlan";

interface Props {
  isOpen: boolean;
  /** Day the single session is prefilled with (`yyyy-MM-dd`). */
  initialDate?: string;
  onClose: () => void;
  onSubmit: (events: EventPayload[]) => Promise<void>;
}

const CreateEventModal: React.FC<Props> = ({
  isOpen,
  initialDate,
  onClose,
  onSubmit,
}) => {
  const { t } = useT();
  const titleId = useId();
  const [mode, setMode] = useState<Mode>("single");
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [musclesState, setMusclesState] = useState<MusclesState>("loading");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // A message key, not text: it must follow a language switch.
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);

  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [singleDate, setSingleDate] = useState(() =>
    format(new Date(Date.now() + 86400000), "yyyy-MM-dd"),
  );
  const [singleStart, setSingleStart] = useState(DEFAULT_EVENT_TIME);
  const [singleEnd, setSingleEnd] = useState("11:00");

  const [splitType, setSplitType] = useState<SplitType>(3);
  const [assignments, setAssignments] = useState<
    Record<number, WeeklyAssignment>
  >(() => makeDefaultSplit(SPLIT_OFFSETS[3]));

  const loadMuscles = useCallback(() => {
    setMusclesState("loading");
    exerciseService
      .getMuscles()
      .then((list) => {
        setMuscles(list);
        setMusclesState(list.length === 0 ? "empty" : "success");
      })
      .catch(() => setMusclesState("error"));
  }, []);

  useEffect(() => {
    if (isOpen && initialDate) setSingleDate(initialDate);
  }, [isOpen, initialDate]);

  useEffect(() => {
    if (isOpen) loadMuscles();
  }, [isOpen, loadMuscles]);

  useEffect(() => {
    setAssignments(makeDefaultSplit(SPLIT_OFFSETS[splitType]));
  }, [splitType]);

  const reset = () => {
    setMode("single");
    setSelectedMuscles([]);
    setSingleDate(format(new Date(Date.now() + 86400000), "yyyy-MM-dd"));
    setSingleStart(DEFAULT_EVENT_TIME);
    setSingleEnd("11:00");
    setSplitType(3);
    setAssignments(makeDefaultSplit(SPLIT_OFFSETS[3]));
    setErrorKey(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    setErrorKey(null);
    let events: EventPayload[];

    if (mode === "single") {
      const err = validateSingleForm(selectedMuscles, singleStart, singleEnd);
      if (err) {
        setErrorKey(err);
        return;
      }
      const title = buildSingleEventTitle(muscles, selectedMuscles);
      events = [buildSingleEvent(title, singleDate, singleStart, singleEnd)];
    } else {
      if (Object.values(assignments).some((a) => a.end && a.end <= a.time)) {
        setErrorKey("calendar.create.endAfterStart");
        return;
      }
      events = buildWeeklyEvents(splitType, assignments, t, muscles);
    }

    setIsSubmitting(true);
    try {
      await onSubmit(events);
      reset();
    } catch {
      setErrorKey("calendar.create.error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMuscle = (id: string) =>
    setSelectedMuscles((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const setModeAndClear = (m: Mode) => {
    setMode(m);
    setErrorKey(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Modal
          onClose={handleClose}
          labelledBy={titleId}
          panelClassName={`${MODAL_PANEL} sm:max-w-lg overflow-y-auto`}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center sticky top-0 bg-surface z-10">
            <div>
              <h3
                id={titleId}
                className="text-lg font-bold text-white tracking-tight"
              >
                {t("calendar.create.title")}
              </h3>
              <p className="text-xs text-primary font-semibold tracking-wide mt-0.5">
                {t("calendar.create.subtitle")}
              </p>
            </div>
            <button
              onClick={handleClose}
              aria-label={t("common.close")}
              className="p-2 hover:bg-white/5 rounded-md text-subtle hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Mode switcher */}
          <div className="px-6 pt-5">
            <div className="flex gap-1 p-1 bg-black/30 rounded-lg border border-white/[0.05]">
              <button
                onClick={() => setModeAndClear("single")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-xs font-bold tracking-wide transition-all ${
                  mode === "single"
                    ? "bg-primary-strong text-white shadow-lg "
                    : "text-subtle hover:text-slate-300"
                }`}
              >
                <CalendarDays size={11} />
                {t("calendar.create.single")}
              </button>
              <button
                onClick={() => setModeAndClear("weekly")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-xs font-bold tracking-wide transition-all ${
                  mode === "weekly"
                    ? "bg-primary-strong text-white shadow-lg "
                    : "text-subtle hover:text-slate-300"
                }`}
              >
                <LayoutGrid size={11} />
                {t("calendar.create.weekly")}
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {mode === "single" ? (
              <SingleEventPanel
                muscles={muscles}
                musclesState={musclesState}
                onRetryMuscles={loadMuscles}
                selectedMuscles={selectedMuscles}
                onToggle={toggleMuscle}
                date={singleDate}
                onDateChange={setSingleDate}
                startTime={singleStart}
                onStartChange={setSingleStart}
                endTime={singleEnd}
                onEndChange={setSingleEnd}
              />
            ) : (
              <WeeklySplitPanel
                splitType={splitType}
                onSplitChange={setSplitType}
                assignments={assignments}
                onAssignmentChange={(i, val) =>
                  setAssignments((prev) => ({ ...prev, [i]: val }))
                }
              />
            )}

            {errorKey && (
              <p className="text-xs text-danger font-semibold">{t(errorKey)}</p>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 pb-6 flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 py-3 rounded-lg bg-white/5 border border-white/10 text-slate-400 font-bold text-xs tracking-wide hover:bg-white/10 transition-all"
            >
              {t("common.cancel")}
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-lg bg-primary-strong text-white font-bold text-xs tracking-wide shadow-lg hover:bg-primary-strong transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Check size={13} />
              )}
              {mode === "weekly"
                ? t("calendar.create.planWeek")
                : t("calendar.create.create")}
            </button>
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
};

export default CreateEventModal;
