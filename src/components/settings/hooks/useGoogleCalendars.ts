import { useCallback, useEffect, useState } from "react";
import { CALENDAR_CACHE_KEY } from "../../../App";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import { workoutService, type GoogleCalendar } from "../../../services/workout";

/**
 * The user's Google Calendars and the one GymHub writes to. Loading restores
 * the locally remembered calendar when the server has none selected.
 */
export function useGoogleCalendars() {
  const { refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [loading, setLoading] = useState(false);
  // Server detail, or null for the generic message (kept as a key so it
  // follows a language switch instead of freezing the old translation).
  const [error, setError] = useState<{ detail: string | null } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await workoutService.getCalendars();
      setCalendars(data);

      if (!data.some((c) => c.selected)) {
        const cached = localStorage.getItem(CALENDAR_CACHE_KEY);
        if (cached && data.some((c) => c.id === cached)) {
          await workoutService.setCalendar(cached);
          setCalendars(await workoutService.getCalendars());
          await refreshUser();
        }
      }
    } catch (err: any) {
      setError({ detail: err.response?.data?.detail || null });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Makes `id` the target calendar; resolves true when it worked. */
  const select = async (id: string): Promise<boolean> => {
    try {
      await workoutService.setCalendar(id);
      localStorage.setItem(CALENDAR_CACHE_KEY, id);
      await reload();
      addToast(t("settings.calendar.configured"), "success");
      return true;
    } catch {
      addToast(t("settings.calendar.configureError"), "error");
      return false;
    }
  };

  /** Creates a calendar and selects it. Rejects when the server refuses. */
  const create = async (name: string): Promise<void> => {
    const created = await workoutService.createCalendar(name);
    await workoutService.setCalendar(created.id);
    localStorage.setItem(CALENDAR_CACHE_KEY, created.id);
    await reload();
    await refreshUser();
    addToast(t("settings.calendar.created"), "success");
  };

  return {
    calendars,
    selectedCalendar: calendars.find((c) => c.selected),
    loading,
    error: error ? (error.detail ?? t("settings.calendarsError")) : null,
    reload,
    select,
    create,
  };
}
