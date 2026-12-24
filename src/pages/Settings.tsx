import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { safeImageUrl } from "../utils/url";
import { authService } from "../services/auth";
import { workoutService } from "../services/workout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  AlertCircle,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Mail,
  Shield,
  LogOut,
  Ruler,
  Save,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { useT } from "../i18n/I18nContext";
import HealthConnectionSection from "../components/settings/HealthConnectionSection";
import AdminPanel from "../components/settings/AdminPanel";
import ExerciseRequestSection from "../components/settings/ExerciseRequestSection";
import FeedbackSection from "../components/settings/FeedbackSection";
import CreateCalendarForm from "../components/settings/CreateCalendarForm";
import LanguageSection from "../components/settings/LanguageSection";
import { CALENDAR_CACHE_KEY } from "../App";

const Settings: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();

  const [calendars, setCalendars] = useState<any[]>([]);
  const [loadingCalendars, setLoadingCalendars] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [isCalendarListOpen, setIsCalendarListOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [heightInput, setHeightInput] = useState("");
  const [heightSaving, setHeightSaving] = useState(false);

  const fetchCalendars = async () => {
    setLoadingCalendars(true);
    setCalendarError(null);
    try {
      const data = await workoutService.getCalendars();
      setCalendars(data);

      const alreadySelected = data.some((c: any) => c.selected);
      if (!alreadySelected) {
        const cached = localStorage.getItem(CALENDAR_CACHE_KEY);
        const cachedExists = cached && data.some((c: any) => c.id === cached);
        if (cachedExists) {
          await workoutService.setCalendar(cached!);
          const updated = await workoutService.getCalendars();
          setCalendars(updated);
          await refreshUser();
        }
      }
    } catch (err: any) {
      setCalendarError(
        err.response?.data?.detail || t("settings.calendarsError"),
      );
    } finally {
      setLoadingCalendars(false);
    }
  };

  useEffect(() => {
    fetchCalendars();
  }, []);

  useEffect(() => {
    if (user?.height_cm != null) setHeightInput(String(user.height_cm));
  }, [user?.height_cm]);

  const handleSaveHeight = async () => {
    const val = parseFloat(heightInput);
    if (isNaN(val) || val < 50 || val > 300) {
      addToast(t("settings.height.invalid"), "error");
      return;
    }
    setHeightSaving(true);
    try {
      await authService.updateProfile({ height_cm: val });
      await refreshUser();
      addToast(t("settings.height.saved"), "success");
    } catch {
      addToast(t("settings.height.error"), "error");
    } finally {
      setHeightSaving(false);
    }
  };

  const handleSetCalendar = async (id: string) => {
    try {
      await workoutService.setCalendar(id);
      localStorage.setItem(CALENDAR_CACHE_KEY, id);
      await fetchCalendars();
      setIsCalendarListOpen(false);
      addToast(t("settings.calendar.configured"), "success");
    } catch {
      addToast(t("settings.calendar.configureError"), "error");
    }
  };

  const handleCreateCalendar = async (name: string) => {
    const created = await workoutService.createCalendar(name);
    await workoutService.setCalendar(created.id);
    localStorage.setItem(CALENDAR_CACHE_KEY, created.id);
    await fetchCalendars();
    await refreshUser();
    addToast("Calendario creado y configurado", "success");
  };

  const handleSyncAll = async () => {
    setIsSyncing(true);
    try {
      const { message } = await workoutService.syncAllFromCalendar();
      addToast(message || t("settings.calendar.syncDone"), "success");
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

  const selectedCalendar = calendars.find((c) => c.selected);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          {t("settings.title")}
        </h1>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Profile */}
      <section className="glass-card p-8 relative overflow-hidden group">
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative">
            {safeImageUrl(user?.picture_url) ? (
              <img
                src={safeImageUrl(user?.picture_url)}
                alt={user?.name}
                className="w-20 h-20 rounded-[1.5rem] shadow-2xl border-4 border-white/5"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary text-white rounded-[1.5rem] flex items-center justify-center text-3xl font-black shadow-2xl">
                {user?.name?.charAt(0)}
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 bg-accent border-4 border-[#0f172a] w-7 h-7 rounded-full flex items-center justify-center text-white shadow-lg">
              <CheckCircle2 size={14} />
            </div>
          </div>

          <div className="text-center md:text-left flex-1 space-y-3">
            <h2 className="text-2xl font-black text-white tracking-tight">
              {user?.name}
            </h2>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              <span className="px-3 py-1 bg-white/5 text-[9px] font-black text-slate-400 rounded-lg border border-white/5 uppercase tracking-widest flex items-center gap-2">
                <Mail size={11} />
                {user?.email}
              </span>
              {user?.is_root === 1 && (
                <span className="px-3 py-1 bg-danger/10 text-[9px] font-black text-danger rounded-lg border border-danger/20 uppercase tracking-widest flex items-center gap-2">
                  <Shield size={11} />
                  {t("settings.admin")}
                </span>
              )}
            </div>

            {/* Height field */}
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-2 py-1.5">
                <Ruler size={13} className="text-slate-500 shrink-0" />
                <input
                  type="number"
                  min={50}
                  max={300}
                  placeholder={t("settings.height.placeholder")}
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="w-16 bg-transparent text-xs text-white font-black outline-none placeholder:text-slate-600"
                />
                <span className="text-[10px] text-slate-500 font-bold">cm</span>
              </div>
              <button
                onClick={handleSaveHeight}
                disabled={heightSaving || !heightInput}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider hover:bg-primary hover:text-white transition-all disabled:opacity-40"
              >
                {heightSaving ? (
                  <RefreshCw size={11} className="animate-spin" />
                ) : (
                  <Save size={11} />
                )}
                {t("common.save")}
              </button>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-danger/10 text-danger border border-danger/20 hover:bg-danger hover:text-white transition-all font-black text-[10px] uppercase tracking-[0.2em] shrink-0"
          >
            <LogOut size={14} />
            {t("settings.logout")}
          </button>
        </div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 blur-[60px] -z-10 group-hover:bg-primary/10 transition-all duration-700" />
      </section>

      <LanguageSection />

      {/* Integrations — compact row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Google Calendar */}
        <section className="glass-card p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
              <Calendar size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white uppercase tracking-tighter">
                Google Calendar
              </h3>
              <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
                {t("settings.calendar.description")}
              </p>
              {!user?.has_calendar && (
                <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                  {t("settings.calendar.withoutIt")}
                </p>
              )}
            </div>
          </div>

          <div className="flex-1">
            {calendarError ? (
              <div className="p-3 bg-amber-500/10 rounded-xl border border-dashed border-amber-500/20 flex items-center gap-3">
                <AlertCircle className="text-amber-400 shrink-0" size={16} />
                <p className="text-[10px] font-bold text-amber-400 leading-snug">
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
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1.5">
                  {t("settings.calendar.active")}
                </p>
                {loadingCalendars ? (
                  <div className="h-10 bg-white/5 rounded-xl animate-pulse" />
                ) : (
                  <div className="relative">
                    <button
                      onClick={() => setIsCalendarListOpen(!isCalendarListOpen)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all border text-xs font-black uppercase tracking-widest ${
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
                          className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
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
                                <span className="text-[10px] font-black uppercase tracking-widest">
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
            className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all disabled:opacity-20"
          >
            <RefreshCw size={13} className={isSyncing ? "animate-spin" : ""} />
            {t("settings.calendar.syncHistory")}
          </button>
        </section>

        <HealthConnectionSection />
      </div>

      {/* Exercise requests — non-root only */}
      {user?.is_root !== 1 && <ExerciseRequestSection />}

      {/* Feedback — non-root only */}
      {user?.is_root !== 1 && <FeedbackSection />}

      {/* Admin panel — root only */}
      {user?.is_root === 1 && <AdminPanel />}
    </div>
  );
};

export default Settings;
