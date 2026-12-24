import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Dumbbell,
  Gauge,
  Layers,
  MoveRight,
  Tag,
  Timer,
  type LucideIcon,
} from "lucide-react";
import MuscleFigure from "../muscle/MuscleFigure";
import { SkeletonBlock } from "../ui/Skeleton";
import {
  exerciseService,
  type ExerciseDetail,
  type ExerciseDetailMuscle,
  type ExerciseInfo,
} from "../../services/exercise";
import {
  DETAIL_TEXT,
  infoRows,
  muscleLabel,
  trackingTypeLabel,
} from "./exerciseInfoLabels";
import type { FigureText } from "../muscle/MuscleFigure";

type State =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; detail: ExerciseDetail };

const CARD = "rounded-2xl bg-white/[0.03] border border-white/[0.06]";

const INFO_ICONS: Record<keyof ExerciseInfo, LucideIcon> = {
  level: Gauge,
  equipment: Dumbbell,
  mechanic: Layers,
  force: MoveRight,
  category: Tag,
};

const muscleName = (m: ExerciseDetailMuscle) =>
  muscleLabel(m.slug, m.display_name);

const FIGURE_TEXT: FigureText = {
  primary: "Principal",
  secondary: "Secundario",
  front: "Frente",
  back: "Espalda",
  viewGroup: "Vista de la figura",
  none: "Sin músculos",
};

/** Same layout as the loaded view, so nothing jumps when data arrives. */
const DetailSkeleton: React.FC = () => (
  <div data-testid="exercise-detail-loading" className="space-y-5">
    <div className="flex gap-2">
      <SkeletonBlock className="h-6 w-20 rounded-full" />
      <SkeletonBlock className="h-6 w-16 rounded-full" />
      <SkeletonBlock className="h-6 w-24 rounded-full" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-5">
      <SkeletonBlock className="h-72 w-full md:w-48 rounded-2xl" />
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <SkeletonBlock key={i} className="h-14 rounded-2xl" />
          ))}
        </div>
        {Array.from({ length: 3 }, (_, i) => (
          <SkeletonBlock key={i} className="h-14 rounded-2xl" />
        ))}
      </div>
    </div>
  </div>
);

/**
 * Muscle chips, compact muscle figure, info badges and numbered steps of one
 * exercise (the modal header already carries the name). Four states: loading skeleton, success, empty (a legacy or custom
 * exercise: header and figure plus a short message, not an error) and error
 * with a working retry. Media is rendered by the modal, separately.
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

  if (state.kind === "loading") return <DetailSkeleton />;

  if (state.kind === "error") {
    return (
      <div role="alert" className={`${CARD} flex items-center gap-3 px-4 py-3`}>
        <AlertCircle size={16} className="text-red-500/60 shrink-0" />
        <p className="text-xs text-slate-500">{DETAIL_TEXT.loadError}</p>
        <button
          onClick={() => setAttempt((n) => n + 1)}
          className="ml-auto text-xs text-primary hover:underline font-semibold"
        >
          {DETAIL_TEXT.retry}
        </button>
      </div>
    );
  }

  const { detail } = state;
  const primary = detail.muscles.filter((m) => m.role === "primary");
  const secondary = detail.muscles.filter((m) => m.role === "secondary");
  const labels = Object.fromEntries(
    detail.muscles.map((m) => [m.slug, muscleName(m)]),
  );
  const rows = infoRows(detail.info);
  const hasSteps = detail.instructions.length > 0;
  const hasSide = rows.length > 0 || hasSteps;
  const emptyLine = (
    <p className="text-xs text-slate-500">{DETAIL_TEXT.noInstructions}</p>
  );

  return (
    <div className="space-y-4">
      {(detail.muscles.length > 0 || detail.tracking_type) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {primary.map((m) => (
            <span
              key={m.slug}
              data-role="primary"
              className="px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-[10px] font-black uppercase tracking-widest"
            >
              {muscleName(m)}
            </span>
          ))}
          {secondary.map((m) => (
            <span
              key={m.slug}
              data-role="secondary"
              className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-[10px] font-bold uppercase tracking-widest"
            >
              {muscleName(m)}
            </span>
          ))}
          {detail.tracking_type && (
            <span className="ml-auto flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <Timer size={11} />
              {trackingTypeLabel(detail.tracking_type)}
            </span>
          )}
        </div>
      )}

      <div
        className={
          hasSide
            ? "grid grid-cols-1 md:grid-cols-[auto_1fr] gap-5 items-start"
            : "flex flex-col items-center gap-3"
        }
      >
        {detail.muscles.length > 0 && (
          <div className={`${CARD} p-3 flex justify-center w-fit mx-auto`}>
            <MuscleFigure
              size="sm"
              text={FIGURE_TEXT}
              primary={primary.map((m) => m.slug)}
              secondary={secondary.map((m) => m.slug)}
              labels={labels}
            />
          </div>
        )}
        {hasSide ? (
          <div className="space-y-4 min-w-0">
            {rows.length > 0 && (
              <dl className="grid grid-cols-2 gap-3">
                {rows.map((r) => {
                  const Icon = INFO_ICONS[r.field];
                  return (
                    <div
                      key={r.field}
                      className={`${CARD} px-3 py-2.5 flex items-center gap-3`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center shrink-0">
                        <Icon size={14} />
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                          {r.label}
                        </dt>
                        <dd className="text-sm font-semibold text-white truncate">
                          {r.value}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            )}
            {hasSteps ? (
              <section>
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                  {DETAIL_TEXT.instructions}
                </h4>
                <ol className="space-y-2.5">
                  {detail.instructions.map((step, i) => (
                    <li
                      key={i}
                      className={`${CARD} flex items-start gap-3 p-3.5`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-full bg-primary/15 border border-primary/25 text-primary text-xs font-black flex items-center justify-center shrink-0"
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm text-slate-200 leading-relaxed pt-0.5">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : (
              emptyLine
            )}
          </div>
        ) : (
          emptyLine
        )}
      </div>
    </div>
  );
};

export default ExerciseDetailView;
