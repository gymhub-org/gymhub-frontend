import React, { useCallback, useEffect, useId, useState } from "react";
import Modal from "../../../components/ui/Modal";
import ErrorState from "../../../components/ui/ErrorState";
import { SkeletonBlock } from "../../../components/ui/Skeleton";
import { useToast } from "../../../context/ToastContext";
import { useT } from "../../../i18n/I18nContext";
import {
  workoutService,
  type PendingActivity,
} from "../../../services/workout";
import { createCorrelationId } from "../../../services/syncDiagnostics";
import { parseWorkoutTime } from "../../../utils/dateUtils";

const PERIODS = [7, 30, 90];

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; items: PendingActivity[] };

/**
 * The Google Health activities not yet in GymHub: the person picks the period
 * and which ones become workouts.
 */
const ImportActivitiesDialog: React.FC<{
  onClose: () => void;
  onImported: () => void;
}> = ({ onClose, onImported }) => {
  const { t, date } = useT();
  const { addToast } = useToast();
  const titleId = useId();
  const [days, setDays] = useState(30);
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const fetchPending = useCallback(async () => {
    setLoad({ state: "loading" });
    try {
      const items = await workoutService.getHealthPending(days);
      setLoad({ state: "ready", items });
    } catch {
      setLoad({ state: "error" });
    }
  }, [days]);

  useEffect(() => {
    void fetchPending();
  }, [fetchPending]);

  const items = load.state === "ready" ? load.items : [];
  const chosen = items.filter((a) => !left.has(a.log_id)).map((a) => a.log_id);

  const toggle = (id: string) =>
    setLeft((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const importChosen = async () => {
    setSaving(true);
    try {
      const result = await workoutService.syncHealthCreate(
        createCorrelationId(),
        days,
        // The server takes up to 200 at a time.
        chosen.slice(0, 200),
      );
      addToast(
        t("calendar.pending.done", { n: result.created }),
        result.failed > 0 ? "error" : "success",
      );
      const skipped = result.skipped_ids?.length ?? 0;
      if (skipped > 0)
        addToast(t("calendar.pending.skipped", { n: skipped }), "info", 10000);
      onImported();
    } catch {
      addToast(t("calendar.pending.error"), "error");
      setSaving(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      panelClassName="bg-surface rounded-t-lg sm:rounded-lg border border-white/10 w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6"
    >
      <div className="flex flex-col gap-4">
        <h2 id={titleId} className="text-lg font-bold text-white">
          {t("calendar.pending.title")}
        </h2>
        <label className="flex items-center gap-3 text-xs font-bold text-slate-400">
          {t("calendar.pending.period")}
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="input-field py-1.5 px-2 text-sm text-white"
          >
            {PERIODS.map((n) => (
              <option key={n} value={n}>
                {t("calendar.pending.lastDays", { n })}
              </option>
            ))}
          </select>
        </label>

        {load.state === "loading" && (
          <div aria-busy="true">
            <SkeletonBlock className="h-24" />
          </div>
        )}
        {load.state === "error" && (
          <ErrorState variant="inline" onRetry={fetchPending} />
        )}
        {load.state === "ready" && items.length === 0 && (
          <p className="text-sm text-slate-400">
            {t("calendar.pending.empty")}
          </p>
        )}
        {items.length > 0 && (
          <ul className="divide-y divide-white/5">
            {items.map((activity) => (
              <li key={activity.log_id}>
                <label className="flex items-center gap-3 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={!left.has(activity.log_id)}
                    onChange={() => toggle(activity.log_id)}
                  />
                  <span className="text-sm text-white">
                    {activity.activity_name}
                    <span className="block text-xs text-slate-400">
                      {date(parseWorkoutTime(activity.start_time), "PPp")} ·{" "}
                      {Math.round(activity.duration_min)} min
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2.5 rounded-md bg-white/5 text-slate-300 font-bold text-sm hover:bg-white/10"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={importChosen}
            disabled={saving || chosen.length === 0}
            className="flex-1 btn-primary py-2.5 rounded-md font-bold text-sm disabled:opacity-40"
          >
            {t("calendar.pending.confirm", { n: chosen.length })}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportActivitiesDialog;
