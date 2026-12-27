import React, { useEffect, useState } from "react";
import { onCalendarWriteFailed } from "../services/calendarWrite";
import { useT } from "../i18n/I18nContext";

type Retry = () => Promise<boolean>;

/** Shown when a session was saved but its Google Calendar event was not. */
const CalendarWriteWarning: React.FC = () => {
  const { t } = useT();
  const [retry, setRetry] = useState<Retry | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => onCalendarWriteFailed((next) => setRetry(() => next)), []);

  if (!retry) return null;

  const attempt = async () => {
    setBusy(true);
    try {
      if (await retry()) setRetry(null);
    } catch {
      // The warning stays, so it can be tried again.
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-50 bg-surface border border-amber-400/40 rounded-lg p-4"
    >
      <p className="text-sm text-white">{t("calendar.write.failed")}</p>
      <div className="flex gap-4 mt-3 text-sm font-bold">
        <button onClick={attempt} disabled={busy} className="text-primary">
          {t("common.retry")}
        </button>
        <button onClick={() => setRetry(null)} className="text-slate-400">
          {t("common.close")}
        </button>
      </div>
    </div>
  );
};

export default CalendarWriteWarning;
