import { useCallback, useEffect, useState } from "react";
import { CALENDAR_CACHE_KEY } from "../../../App";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import { authService } from "../../../services/auth";
import {
  CALENDAR_SCOPES,
  GoogleAuthError,
  requestGoogleCode,
} from "../../../services/googleOAuth";
import { workoutService, type GoogleCalendar } from "../../../services/workout";

/**
 * The user's Google Calendars and the one GymHub writes to. Loading restores
 * the locally remembered calendar when the server has none selected.
 */
export function useGoogleCalendars() {
  const { user, login, logout, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [loading, setLoading] = useState(false);
  // Server detail, or null for the generic message (kept as a key so it
  // follows a language switch instead of freezing the old translation).
  const [error, setError] = useState<{ detail: string | null } | null>(null);

  /** The user has not granted Calendar (or Google withdrew it). */
  const [needsAccess, setNeedsAccess] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNeedsAccess(false);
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
      // The API answers 401 when it has no usable Calendar grant.
      if (err.response?.status === 401) setNeedsAccess(true);
      else setError({ detail: err.response?.data?.detail || null });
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

  /**
   * Asks Google for the Calendar scopes and hands the code to the API. The code exchange
   * is the sign-in endpoint, so an answer for another account ends the session.
   */
  const connect = () => {
    if (!user) return;
    // Nothing is awaited before requestGoogleCode: the popup needs the click.
    requestGoogleCode({ scope: CALENDAR_SCOPES, loginHint: user.email })
      .then(async ({ code, scope }) => {
        const granted = scope.split(" ");
        if (!CALENDAR_SCOPES.split(" ").every((s) => granted.includes(s))) {
          addToast(t("settings.calendar.accessMissing"), "error");
          return;
        }
        const session = await authService.loginWithGoogle(code);
        if (session.user.email !== user.email) {
          addToast(t("settings.calendar.wrongAccount"), "error", 10000);
          await logout();
          return;
        }
        login(session.access_token, session.user);
        await reload();
      })
      .catch((err) => {
        if (err instanceof GoogleAuthError && err.dismissed) return;
        addToast(
          t(
            err instanceof GoogleAuthError && err.popupBlocked
              ? "login.popupBlocked"
              : "settings.calendar.connectError",
          ),
          "error",
        );
      });
  };

  return {
    needsAccess,
    connect,
    calendars,
    selectedCalendar: calendars.find((c) => c.selected),
    loading,
    error: error ? (error.detail ?? t("settings.calendarsError")) : null,
    reload,
    select,
    create,
  };
}
