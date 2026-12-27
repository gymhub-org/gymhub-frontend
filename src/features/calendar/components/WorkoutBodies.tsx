import { capitalizeFirst } from "../../../services/exercise";
import ProgressBar from "../../../components/ui/ProgressBar";
import React, { useMemo, useState } from "react";
import { format } from "date-fns";
import { parseWorkoutTime } from "../../../utils/dateUtils";
import {
  Zap,
  Flame,
  Heart,
  Timer,
  Clock,
  MapPin,
  MoveUpRight,
  Check,
} from "lucide-react";
import type { Workout } from "../../../services/workout";
import { formatExerciseSets } from "../../../utils/setModel";
import { fmtDuration } from "../domain/time";
import { groupWorkoutSets } from "../domain/groupSets";
import type { ExerciseGroup, HealthActivityData } from "../types";
import RouteMap, { NoRouteState } from "./RouteMap";
import { useExerciseModal } from "../../../context/ExerciseModalContext";
import { useT } from "../../../i18n/I18nContext";

export const MuscleLabel: React.FC<{ name: string }> = ({ name }) => (
  <p className="text-xs font-bold text-subtle tracking-wide px-1">
    {capitalizeFirst(name)}
  </p>
);

export const HealthStats: React.FC<{
  data: HealthActivityData;
  small?: boolean;
}> = ({ data, small }) => {
  const { t } = useT();
  const p = small ? "p-2.5 rounded-md" : "p-3 rounded-lg";
  const num = small ? "text-base" : "text-lg";
  const sz = small ? 12 : 14;
  const lbl = "text-xs font-bold tracking-wide";
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className={`bg-accent/10 border border-accent/20 ${p} text-center`}>
        <Flame size={sz} className="text-accent mx-auto mb-1" />
        <p className={`${num} font-bold text-white`}>{data.calories}</p>
        <p className={`${lbl} text-blue-400`}>kcal</p>
      </div>
      <div
        className={`bg-red-500/10 border border-red-500/20 ${p} text-center`}
      >
        <Heart size={sz} className="text-red-400 mx-auto mb-1" />
        <p className={`${num} font-bold text-white`}>{data.heart_rate_avg}</p>
        <p className={`${lbl} text-red-400`}>bpm</p>
      </div>
      <div className={`bg-white/5 border border-white/10 ${p} text-center`}>
        <Timer size={sz} className="text-slate-400 mx-auto mb-1" />
        <p className={`${num} font-bold text-white`}>
          {fmtDuration(data.duration_ms)}
        </p>
        <p className={`${lbl} text-subtle`}>{t("calendar.workout.durShort")}</p>
      </div>
    </div>
  );
};

export const AZMBar: React.FC<{
  fatBurn: number;
  cardio: number;
  peak: number;
}> = ({ fatBurn, cardio, peak }) => {
  const { t } = useT();
  const total = fatBurn + cardio + peak;
  if (total === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-subtle tracking-wide">
        {t("calendar.workout.zones", { total })}
      </p>
      <div className="flex rounded-full overflow-hidden h-2 gap-px">
        {fatBurn > 0 && (
          <ProgressBar
            percent={(fatBurn / total) * 100}
            className="bg-yellow-400"
          />
        )}
        {cardio > 0 && (
          <ProgressBar
            percent={(cardio / total) * 100}
            className="bg-orange-500"
          />
        )}
        {peak > 0 && (
          <ProgressBar percent={(peak / total) * 100} className="bg-red-500" />
        )}
      </div>
      <div className="flex gap-4 text-xs font-bold">
        {fatBurn > 0 && (
          <span className="text-yellow-400">
            {t("calendar.workout.fatBurn", { min: fatBurn })}
          </span>
        )}
        {cardio > 0 && (
          <span className="text-orange-400">
            {t("calendar.workout.cardioZone", { min: cardio })}
          </span>
        )}
        {peak > 0 && (
          <span className="text-red-400">
            {t("calendar.workout.peak", { min: peak })}
          </span>
        )}
      </div>
    </div>
  );
};

const SetChip: React.FC<{ text: string; completed: boolean }> = ({
  text,
  completed,
}) => (
  <span
    className={`text-xs font-bold tabular-nums rounded-md px-1.5 py-0.5 ${
      completed
        ? "text-white bg-primary/20 border border-primary/30"
        : "text-subtle bg-white/5 border border-white/[0.06]"
    }`}
  >
    {text}
  </span>
);

/**
 * Name that opens the exercise sheet. Without an exercise id (a workout that
 * predates the catalog) there is nothing to open, so it is plain text.
 */
const ExerciseLink: React.FC<{
  group: ExerciseGroup;
  muscleName: string;
  className: string;
}> = ({ group, muscleName, className }) => {
  const { openExerciseModal } = useExerciseModal();
  const id = group.sets[0]?.exercise_id;
  if (!id)
    return <span className={className}>{capitalizeFirst(group.name)}</span>;
  return (
    <button
      onClick={() => openExerciseModal({ id, name: group.name, muscleName })}
      className={`${className} hover:text-primary transition-colors cursor-pointer`}
    >
      {capitalizeFirst(group.name)}
    </button>
  );
};

const ExerciseRow: React.FC<{ group: ExerciseGroup; muscleName: string }> = ({
  group,
  muscleName,
}) => {
  return (
    <div className="flex items-start justify-between gap-3 px-3 py-2.5 rounded-md border bg-white/[0.02] border-primary/15 transition-all">
      <ExerciseLink
        group={group}
        muscleName={muscleName}
        className="text-xs font-bold text-white shrink-0"
      />
      <div className="flex flex-wrap gap-1 justify-end">
        {formatExerciseSets(group.sets).map((text, i) => (
          <SetChip key={i} text={text} completed />
        ))}
      </div>
    </div>
  );
};

const PlannedExerciseRow: React.FC<{
  group: ExerciseGroup;
  muscleName: string;
}> = ({ group, muscleName }) => {
  const planned = formatExerciseSets(group.sets)[0];
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-md border border-white/[0.04] bg-white/[0.01]">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full border border-primary/40 shrink-0" />
        <ExerciseLink
          group={group}
          muscleName={muscleName}
          className="text-xs font-bold text-slate-300"
        />
      </div>
      {planned && (
        <span className="text-xs font-bold text-subtle tabular-nums">
          {planned}
        </span>
      )}
    </div>
  );
};

export const CardioBody: React.FC<{ workout: Workout }> = ({ workout }) => {
  const { t, decimal } = useT();
  const f = workout.health_data!;
  const hasDistance = f.distance_km > 0;
  const hasElevation = f.elevation_gain_m > 0;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center">
          <Zap size={18} className="text-accent" />
        </div>
        <div>
          <p className="text-lg font-bold text-white">{f.activity_name}</p>
          <p className="text-xs font-bold text-subtle tracking-wide">
            {format(parseWorkoutTime(workout.start_time), "HH:mm")} ·{" "}
            {fmtDuration(f.duration_ms)}
          </p>
        </div>
      </div>
      <HealthStats data={f} />
      {(hasDistance || hasElevation) && (
        <div className="grid grid-cols-2 gap-2">
          {hasDistance && (
            <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg text-center">
              <MapPin size={14} className="text-blue-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-white">
                {decimal(f.distance_km, 2)}
              </p>
              <p className="text-xs font-bold tracking-wide text-blue-400">
                km
              </p>
            </div>
          )}
          {hasElevation && (
            <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-lg text-center">
              <MoveUpRight size={14} className="text-green-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-white">
                {Math.round(f.elevation_gain_m)}
              </p>
              <p className="text-xs font-bold tracking-wide text-green-400">
                {t("calendar.workout.elevation")}
              </p>
            </div>
          )}
        </div>
      )}
      <AZMBar
        fatBurn={f.azm_fat_burn}
        cardio={f.azm_cardio}
        peak={f.azm_peak}
      />
      {f.health_log_id &&
        (f.has_gps ? <RouteMap workoutId={workout.id} /> : <NoRouteState />)}
    </div>
  );
};

export const WeightsBody: React.FC<{ workout: Workout }> = ({ workout }) => {
  const { t } = useT();
  const f = workout.health_data;
  const muscleGroups = useMemo(
    () =>
      groupWorkoutSets(
        workout.exercise_sets.filter((s) => s.is_completed),
        t,
      ),
    [workout.exercise_sets, t],
  );
  return (
    <div className="space-y-5">
      {f && (
        <div className="pb-1 border-b border-white/5">
          <HealthStats data={f} small />
        </div>
      )}
      {muscleGroups.length === 0 ? (
        <p className="text-center text-subtle text-xs py-4 font-bold tracking-wide">
          {t("calendar.workout.noneDone")}
        </p>
      ) : (
        muscleGroups.map((mg) => (
          <div key={mg.id} className="space-y-1.5">
            <MuscleLabel name={mg.name} />
            {mg.exercises.map((eg) => (
              <ExerciseRow key={eg.id} group={eg} muscleName={mg.name} />
            ))}
          </div>
        ))
      )}
    </div>
  );
};

export const FutureBody: React.FC<{ workout: Workout }> = ({ workout }) => {
  const { t } = useT();
  const muscleGroups = useMemo(
    () => groupWorkoutSets(workout.exercise_sets, t),
    [workout.exercise_sets, t],
  );
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-lg px-4 py-3">
        <Clock size={16} className="text-primary shrink-0" />
        <div>
          <p className="text-xs font-bold text-white tracking-wide">
            {t("calendar.workout.planned")}
          </p>
          <p className="text-xs text-slate-400 font-bold mt-0.5">
            {format(parseWorkoutTime(workout.start_time), "HH:mm")} ·{" "}
            {format(parseWorkoutTime(workout.end_time), "HH:mm")}
          </p>
        </div>
      </div>
      {muscleGroups.length === 0 ? (
        <p className="text-center text-subtle text-xs py-4 font-bold tracking-wide">
          {t("calendar.workout.nonePlanned")}
        </p>
      ) : (
        muscleGroups.map((mg) => (
          <div key={mg.id} className="space-y-1.5">
            <MuscleLabel name={mg.name} />
            {mg.exercises.map((eg) => (
              <PlannedExerciseRow key={eg.id} group={eg} muscleName={mg.name} />
            ))}
          </div>
        ))
      )}
    </div>
  );
};

/**
 * A session with sets still to do: every exercise, with a box to tick once the
 * day has come. Saving keeps the sets that were not ticked.
 */
export const ChecklistBody: React.FC<{
  workout: Workout;
  canTick: boolean;
  onSave: (sets: Workout["exercise_sets"]) => Promise<boolean>;
}> = ({ workout, canTick, onSave }) => {
  const { t } = useT();
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const groups = useMemo(
    () => groupWorkoutSets(workout.exercise_sets, t),
    [workout.exercise_sets, t],
  );

  const save = async () => {
    setIsSaving(true);
    const sets = workout.exercise_sets.map((set) =>
      set.exercise_id in changed
        ? { ...set, is_completed: changed[set.exercise_id] }
        : set,
    );
    if (await onSave(sets)) setChanged({});
    setIsSaving(false);
  };

  return (
    <div className="space-y-4">
      {workout.health_data && <HealthStats data={workout.health_data} small />}
      {groups.map((mg) => (
        <div key={mg.id} className="space-y-1.5">
          <MuscleLabel name={mg.name} />
          {mg.exercises.map((eg) => {
            const done = changed[eg.id] ?? eg.sets.every((s) => s.is_completed);
            return (
              <div
                key={eg.id}
                className="flex items-center gap-2 pr-3 min-h-11 rounded-md border border-white/10"
              >
                {canTick ? (
                  <button
                    type="button"
                    aria-pressed={done}
                    aria-label={t("calendar.tick.done", { name: eg.name })}
                    onClick={() =>
                      setChanged((c) => ({ ...c, [eg.id]: !done }))
                    }
                    className="w-11 h-11 shrink-0 flex items-center justify-center"
                  >
                    <span
                      className={`w-5 h-5 rounded border flex items-center justify-center ${done ? "bg-primary-strong border-primary" : "border-slate-400"}`}
                    >
                      {done && <Check size={14} className="text-white" />}
                    </span>
                  </button>
                ) : (
                  <span className="w-1 ml-2" />
                )}
                <ExerciseLink
                  group={eg}
                  muscleName={mg.name}
                  className="text-sm font-bold text-white text-left min-w-0 break-words py-2"
                />
                <span className="ml-auto text-xs font-bold text-slate-400 tabular-nums text-right">
                  {formatExerciseSets(eg.sets).join(", ")}
                </span>
              </div>
            );
          })}
        </div>
      ))}
      {Object.keys(changed).length > 0 && (
        <button
          type="button"
          onClick={save}
          disabled={isSaving}
          className="w-full min-h-11 rounded-md bg-primary-strong text-white font-bold disabled:opacity-50"
        >
          {t("common.save")}
        </button>
      )}
    </div>
  );
};
