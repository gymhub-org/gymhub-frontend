import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, CalendarDays, LayoutGrid, Check } from "lucide-react";
import { format } from "date-fns";
import { exerciseService } from "../../services/exercise";
import type { Muscle } from "../../services/exercise";
import type { WeeklyAssignment } from "./types";
import { makeDefaultSplit } from "./helpers";
import { useT } from "../../i18n/I18nContext";
import {
  DEFAULT_TIME,
  SPLIT_OFFSETS,
  buildSingleEvent,
  buildSingleEventTitle,
  buildWeeklyEvents,
  validateSingleForm,
  type EventPayload,
  type Mode,
  type SplitType,
} from "./eventBuilders";
import SingleEventPanel, { type MusclesState } from "./SingleEventPanel";
import WeeklySplitPanel from "./WeeklySplitPanel";

export type { EventPayload } from "./eventBuilders";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (events: EventPayload[]) => Promise<void>;
}

const CreateEventModal: React.FC<Props> = ({ isOpen, onClose, onSubmit }) => {
  const { t } = useT();
  const [mode, setMode] = useState<Mode>("single");
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [musclesState, setMusclesState] = useState<MusclesState>("loading");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [singleDate, setSingleDate] = useState(() =>
    format(new Date(Date.now() + 86400000), "yyyy-MM-dd"),
  );
  const [singleStart, setSingleStart] = useState(DEFAULT_TIME);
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
    if (isOpen) loadMuscles();
  }, [isOpen, loadMuscles]);

  useEffect(() => {
    setAssignments(makeDefaultSplit(SPLIT_OFFSETS[splitType]));
  }, [splitType]);

  const reset = () => {
    setMode("single");
    setSelectedMuscles([]);
    setSingleDate(format(new Date(Date.now() + 86400000), "yyyy-MM-dd"));
    setSingleStart(DEFAULT_TIME);
    setSingleEnd("11:00");
    setSplitType(3);
    setAssignments(makeDefaultSplit(SPLIT_OFFSETS[3]));
    setError("");
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    setError("");
    let events: EventPayload[];

    if (mode === "single") {
      const err = validateSingleForm(
        selectedMuscles,
        singleStart,
        singleEnd,
        t,
      );
      if (err) {
        setError(err);
        return;
      }
      const title = buildSingleEventTitle(muscles, selectedMuscles);
      events = [buildSingleEvent(title, singleDate, singleStart, singleEnd)];
    } else {
      events = buildWeeklyEvents(splitType, assignments, t);
    }

    setIsSubmitting(true);
    try {
      await onSubmit(events);
      reset();
    } catch {
      setError(t("calendar.create.error"));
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
    setError("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 20 }}
            className="bg-surface rounded-t-[2.5rem] sm:rounded-[2rem] border border-white/10 shadow-2xl w-full sm:max-w-lg z-10 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center sticky top-0 bg-surface z-10">
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  {t("calendar.create.title")}
                </h3>
                <p className="text-[10px] text-primary font-semibold uppercase tracking-widest mt-0.5">
                  {t("calendar.create.subtitle")}
                </p>
              </div>
              <button
                onClick={handleClose}
                aria-label={t("common.close")}
                className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mode switcher */}
            <div className="px-6 pt-5">
              <div className="flex gap-1 p-1 bg-black/30 rounded-2xl border border-white/[0.05]">
                <button
                  onClick={() => setModeAndClear("single")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                    mode === "single"
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <CalendarDays size={11} />
                  {t("calendar.create.single")}
                </button>
                <button
                  onClick={() => setModeAndClear("weekly")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                    mode === "weekly"
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "text-slate-500 hover:text-slate-300"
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

              {error && (
                <p className="text-[10px] text-danger font-semibold">{error}</p>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-2xl bg-primary text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CreateEventModal;
