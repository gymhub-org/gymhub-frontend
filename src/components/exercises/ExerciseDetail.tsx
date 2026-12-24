import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import MuscleFigure from "../muscle/MuscleFigure";
import { SkeletonBlock } from "../ui/Skeleton";
import { exerciseService, type ExerciseDetail } from "../../services/exercise";
import { infoRows } from "./exerciseInfoLabels";

type State =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; detail: ExerciseDetail };

/**
 * Muscles (figure + text), info list and numbered instructions of one
 * exercise. Four states: loading skeleton, success, empty (a legacy or custom
 * exercise: the muscles plus a short message, not an error) and error with a
 * working retry. Media is rendered by the modal, separately.
 */
const ExerciseDetailView: React.FC<{ exerciseId: string }> = ({
  exerciseId,
}) => {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(
    async (isCurrent: () => boolean) => {
      setState({ kind: "loading" });
      try {
        const detail = await exerciseService.getExerciseDetail(exerciseId);
        if (isCurrent()) setState({ kind: "ready", detail });
      } catch {
        if (isCurrent()) setState({ kind: "error" });
      }
    },
    [exerciseId],
  );

  useEffect(() => {
    let current = true;
    load(() => current);
    return () => {
      current = false;
    };
  }, [load, attempt]);

  if (state.kind === "loading") {
    return (
      <div data-testid="exercise-detail-loading" className="space-y-3">
        <SkeletonBlock className="h-40 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="h-4 w-1/2" />
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div
        role="alert"
        className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.02] border border-white/[0.06]"
      >
        <AlertCircle size={16} className="text-red-500/60 shrink-0" />
        <p className="text-xs text-slate-500">
          Could not load the exercise details
        </p>
        <button
          onClick={() => setAttempt((n) => n + 1)}
          className="ml-auto text-xs text-primary hover:underline font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const { detail } = state;
  const primary = detail.muscles.filter((m) => m.role === "primary");
  const secondary = detail.muscles.filter((m) => m.role === "secondary");
  const labels = Object.fromEntries(
    detail.muscles.flatMap((m) =>
      m.display_name ? [[m.slug, m.display_name]] : [],
    ),
  );
  const rows = infoRows(detail.info);
  const isEmpty = rows.length === 0 && detail.instructions.length === 0;

  return (
    <div className="space-y-5">
      {detail.muscles.length > 0 && (
        <MuscleFigure
          primary={primary.map((m) => m.slug)}
          secondary={secondary.map((m) => m.slug)}
          labels={labels}
        />
      )}

      {isEmpty ? (
        <p className="text-xs text-slate-500 text-center">
          No extra information for this exercise yet.
        </p>
      ) : (
        <>
          {rows.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              {rows.map((r) => (
                <div key={r.field}>
                  <dt className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                    {r.label}
                  </dt>
                  <dd className="text-sm text-white">{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {detail.instructions.length > 0 && (
            <section>
              <h4 className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2">
                Instructions
              </h4>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-300">
                {detail.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default ExerciseDetailView;
