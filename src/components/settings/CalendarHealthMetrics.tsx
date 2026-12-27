import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import { accountService } from "../../services/account";

/** Goes through every batch of the cleanup and adds up the counts. */
async function cleanup(dryRun: boolean) {
  let after: unknown = null;
  let found = 0;
  let failed = 0;
  do {
    const batch = await accountService.cleanCalendarHealth(dryRun, after);
    found += batch.found;
    failed += batch.failed ?? 0;
    after = batch.next_cursor;
  } while (after);
  return { found, failed };
}

/** Writing health figures into Calendar events is off unless chosen. */
const CalendarHealthMetrics: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  // Events that hold health figures, once counted and waiting for the yes.
  const [pending, setPending] = useState<number | null>(null);
  const enabled = !!user?.calendar_health_metrics;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch {
      addToast(t("data.calendarHealth.error"), "error");
    } finally {
      setBusy(false);
    }
  };

  const toggle = () =>
    run(async () => {
      await accountService.setCalendarHealthMetrics(!enabled);
      setPending(null);
      await refreshUser();
    });

  const count = () =>
    run(async () => {
      const { found } = await cleanup(true);
      if (found === 0) addToast(t("data.calendarHealth.none"), "info");
      setPending(found || null);
    });

  const clean = () =>
    run(async () => {
      const { failed } = await cleanup(false);
      setPending(null);
      if (failed > 0)
        addToast(t("data.calendarHealth.failed", { count: failed }), "error");
      else addToast(t("data.calendarHealth.cleaned"), "success");
    });

  return (
    <div className="flex flex-col gap-2 border-t border-white/5 pt-4">
      <label className="flex items-start gap-3 text-sm text-slate-200">
        <input
          type="checkbox"
          className="mt-1 accent-primary"
          checked={enabled}
          disabled={busy}
          onChange={toggle}
        />
        <span>{t("data.calendarHealth.label")}</span>
      </label>
      {!enabled && pending === null && (
        <button
          onClick={count}
          disabled={busy}
          className="self-start text-xs text-primary underline disabled:opacity-40"
        >
          {t("data.calendarHealth.remove")}
        </button>
      )}
      {pending !== null && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-slate-300">
            {t("data.calendarHealth.found", { count: pending })}
          </p>
          <button
            onClick={clean}
            disabled={busy}
            className="px-3 py-1.5 rounded-md bg-danger-strong text-white text-xs font-bold disabled:opacity-40"
          >
            {t("common.confirm")}
          </button>
          <button
            onClick={() => setPending(null)}
            disabled={busy}
            className="text-xs text-slate-400 underline"
          >
            {t("common.cancel")}
          </button>
        </div>
      )}
    </div>
  );
};

export default CalendarHealthMetrics;
