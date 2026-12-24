import React, { useCallback, useEffect, useState } from "react";
import { Check, GitMerge, Loader2 } from "lucide-react";
import ErrorState from "../ui/ErrorState";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import {
  displayName,
  exerciseService,
  type Exercise,
  type PendingExercise,
} from "../../services/exercise";

type LoadState = "loading" | "ready" | "error";

/** Picks the library exercise a pending one is merged into. */
const MergeForm: React.FC<{
  pending: PendingExercise;
  onDone: () => void;
  onCancel: () => void;
}> = ({ pending, onDone, onCancel }) => {
  const { addToast } = useToast();
  const { t } = useT();
  const [state, setState] = useState<LoadState>("loading");
  const [targets, setTargets] = useState<Exercise[]>([]);
  const [targetName, setTargetName] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const list = await exerciseService.getExercises(pending.muscle_id);
      setTargets(list.filter((e) => e.id !== pending.id));
      setState("ready");
    } catch {
      setState("error");
    }
  }, [pending.id, pending.muscle_id]);

  useEffect(() => {
    load();
  }, [load]);

  const merge = async () => {
    setBusy(true);
    try {
      await exerciseService.standardize({
        standard_name: targetName,
        exercise_ids_to_merge: [pending.id],
        muscle_id: pending.muscle_id,
      });
      addToast(
        t("pending.merged", { name: pending.name, target: targetName }),
        "success",
      );
      onDone();
    } catch {
      addToast(t("pending.mergeError"), "error");
      setBusy(false);
    }
  };

  if (state === "loading")
    return (
      <p className="text-[10px] text-slate-500">
        {t("pending.targetsLoading")}
      </p>
    );
  if (state === "error")
    return <ErrorState title={t("pending.targetsError")} onRetry={load} />;
  if (targets.length === 0)
    return (
      <p className="text-[10px] text-slate-500">{t("pending.targetsEmpty")}</p>
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={t("pending.mergeInto", { name: pending.name })}
        value={targetName}
        onChange={(e) => setTargetName(e.target.value)}
        className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
      >
        <option value="" className="bg-surface">
          {t("pending.mergePick")}
        </option>
        {targets.map((t) => (
          <option key={t.id} value={t.name} className="bg-surface">
            {displayName(t)}
          </option>
        ))}
      </select>
      <button
        onClick={merge}
        disabled={!targetName || busy}
        className="px-3 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider disabled:opacity-40"
      >
        {t("pending.mergeConfirm")}
      </button>
      <button
        onClick={onCancel}
        className="text-[10px] font-black text-slate-500 hover:text-white"
      >
        {t("common.cancel")}
      </button>
    </div>
  );
};

/** Exercise names Calendar syncs could not map, waiting for root. */
const PendingMappingPanel: React.FC = () => {
  const { addToast } = useToast();
  const { t } = useT();
  const [state, setState] = useState<LoadState>("loading");
  const [items, setItems] = useState<PendingExercise[]>([]);
  const [merging, setMerging] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      setItems(await exerciseService.getPending());
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const approve = async (item: PendingExercise) => {
    setApproving(item.id);
    try {
      await exerciseService.approvePending(item.id);
      remove(item.id);
      addToast(t("pending.approved", { name: item.name }), "success");
    } catch {
      addToast(t("pending.approveError"), "error");
    } finally {
      setApproving(null);
    }
  };

  if (state === "loading")
    return (
      <div className="flex items-center gap-2 text-slate-500 text-xs">
        <Loader2 size={14} className="animate-spin" />
        {t("pending.loading")}
      </div>
    );
  if (state === "error")
    return <ErrorState title={t("pending.errorTitle")} onRetry={load} />;
  if (items.length === 0)
    return <p className="text-xs text-slate-500">{t("pending.empty")}</p>;

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 mr-auto">
              <p className="text-sm font-black text-white truncate">
                {item.name}
              </p>
              <p className="text-[10px] text-slate-500">
                {t("pending.summary", {
                  muscle: item.muscle_name ?? t("pending.noMuscle"),
                  sets: item.sets,
                  users: item.users,
                })}
              </p>
            </div>
            <button
              onClick={() => approve(item)}
              disabled={approving === item.id}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-accent/10 text-accent border border-accent/20 text-[10px] font-black uppercase tracking-wider disabled:opacity-40"
            >
              <Check size={11} />
              {t("pending.approve")}
            </button>
            <button
              onClick={() => setMerging(merging === item.id ? null : item.id)}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 text-slate-300 border border-white/10 text-[10px] font-black uppercase tracking-wider"
            >
              <GitMerge size={11} />
              {t("pending.merge")}
            </button>
          </div>
          {merging === item.id && (
            <MergeForm
              pending={item}
              onCancel={() => setMerging(null)}
              onDone={() => {
                setMerging(null);
                remove(item.id);
              }}
            />
          )}
        </li>
      ))}
    </ul>
  );
};

export default PendingMappingPanel;
