import { calendarImportSummary } from "../../utils/syncSummary";
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { workoutService } from "../../services/workout";
import { useT } from "../../i18n/I18nContext";
import { SkeletonBlock } from "../ui/Skeleton";
import CalendarHealthMetrics from "./CalendarHealthMetrics";
import CreateCalendarForm from "./CreateCalendarForm";
import { useGoogleCalendars } from "./hooks/useGoogleCalendars";

/** Pick the active Google Calendar, create one, and sync the history. */
const GoogleCalendarSection: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const {
    calendars,
    selectedCalendar,
    loading: loadingCalendars,
    error: calendarError,
    reload: fetchCalendars,
    select: selectCalendar,
    create: handleCreateCalendar,
    needsAccess,
    connect,
  } = useGoogleCalendars();
  const [isCalendarListOpen, setIsCalendarListOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSetCalendar = async (id: string) => {
    if (await selectCalendar(id)) setIsCalendarListOpen(false);
  };

  const handleSyncAll = async () => {
    setIsSyncing(true);
    try {
      const result = await workoutService.syncAllFromCalendar();
      addToast(calendarImportSummary(result, t), "success");
      await refreshUser();
    } catch (error: any) {
      addToast(
        error.response?.data?.detail || t("settings.calendar.syncError"),
        "error",
      );
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-primary/10 text-primary rounded-md flex items-center justify-center border border-primary/20 shrink-0">
          <Calendar size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white tracking-tighter">
            Google Calendar
          </h3>
          <p className="text-xs text-slate-500 leading-snug mt-0.5">
            {t("settings.calendar.description")}
          </p>
          {(needsAccess || !user?.has_calendar) && (
            <p className="text-xs text-slate-600 leading-snug mt-0.5">
              {t("settings.calendar.withoutIt")}
            </p>
          )}
        </div>
      </div>

      {needsAccess ? (
        <button
          onClick={connect}
          className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-md font-bold text-xs tracking-wide transition-all"
        >
          {t("settings.calendar.connect")}
        </button>
      ) : (
        <>
          <div className="flex-1">
            {calendarError ? (
              <div className="p-3 bg-amber-500/10 rounded-md border border-dashed border-amber-500/20 flex items-center gap-3">
                <AlertCircle className="text-amber-400 shrink-0" size={16} />
                <p className="text-xs font-bold text-amber-400 leading-snug">
                  {calendarError}
                </p>
                <button
                  onClick={fetchCalendars}
                  aria-label={t("common.retry")}
                  className="ml-auto text-amber-400 hover:text-amber-300 transition-colors shrink-0"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            ) : (
              <div className="relative">
                <p className="text-xs font-bold text-slate-600 tracking-wide mb-1.5">
                  {t("settings.calendar.active")}
                </p>
                {loadingCalendars ? (
                  <SkeletonBlock className="h-10" />
                ) : (
                  <div className="relative">
                    <button
                      onClick={() => setIsCalendarListOpen(!isCalendarListOpen)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-all border text-xs font-bold tracking-wide ${
                        selectedCalendar
                          ? "bg-primary/10 border-primary/40 text-primary"
                          : "bg-white/[0.02] border-white/5 hover:border-white/10 text-slate-400"
                      }`}
                    >
                      <span>
                        {selectedCalendar
                          ? selectedCalendar.summary
                          : t("settings.calendar.select")}
                      </span>
                      {isCalendarListOpen ? (
                        <ChevronUp size={14} className="text-slate-500" />
                      ) : (
                        <ChevronDown size={14} className="text-slate-500" />
                      )}
                    </button>

                    <AnimatePresence>
                      {isCalendarListOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-white/10 rounded-md shadow-lg z-50 overflow-hidden"
                        >
                          <div className="max-h-[180px] overflow-y-auto py-1">
                            {calendars.map((cal) => (
                              <button
                                key={cal.id}
                                onClick={() => handleSetCalendar(cal.id)}
                                className={`w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/5 transition-colors ${
                                  cal.selected
                                    ? "text-primary"
                                    : "text-slate-400"
                                }`}
                              >
                                <span className="text-xs font-bold tracking-wide">
                                  {cal.summary}
                                </span>
                                {cal.selected && <CheckCircle2 size={11} />}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}
          </div>

          {!calendarError && !loadingCalendars && (
            <CreateCalendarForm onCreate={handleCreateCalendar} />
          )}

          <button
            onClick={handleSyncAll}
            disabled={isSyncing || !user?.has_calendar}
            className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-md font-bold text-xs tracking-wide transition-all disabled:opacity-20"
          >
            <RefreshCw size={13} className={isSyncing ? "animate-spin" : ""} />
            {t("settings.calendar.syncHistory")}
          </button>
        </>
      )}
      {user?.has_calendar && <CalendarHealthMetrics />}
    </section>
  );
};

export default GoogleCalendarSection;
