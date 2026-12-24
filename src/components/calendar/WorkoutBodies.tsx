import { capitalizeFirst } from "../../services/exercise";
import React, { useMemo } from "react";
import { format } from "date-fns";
import { parseWorkoutTime } from "../../utils/dateUtils";
import {
  Zap,
  Flame,
  Heart,
  Timer,
  Clock,
  MapPin,
  MoveUpRight,
} from "lucide-react";
import type { Workout } from "../../services/workout";
import { formatExerciseSets } from "../../utils/setModel";
import { fmtDuration, groupWorkoutSets } from "./helpers";
import type { ExerciseGroup, HealthActivityData } from "./types";
import RouteMap, { NoRouteState } from "./RouteMap";
import { useExerciseModal } from "../../context/ExerciseModalContext";
import { useT } from "../../i18n/I18nContext";

export const MuscleLabel: React.FC<{ name: string }> = ({ name }) => (
  <p className="text-[9px] font-black text-slate-500 tracking-wide px-1">
    {capitalizeFirst(name)}
  </p>
);

export const HealthStats: React.FC<{
  data: HealthActivityData;
  small?: boolean;
}> = ({ data, small }) => {
  const { t } = useT();
  const p = small ? "p-2.5 rounded-xl" : "p-3 rounded-2xl";
  const num = small ? "text-base" : "text-lg";
  const sz = small ? 12 : 14;
  const lbl = "text-[8px] font-black uppercase tracking-widest";
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className={`bg-accent/10 border border-accent/20 ${p} text-center`}>
        <Flame size={sz} className="text-accent mx-auto mb-1" />
        <p className={`${num} font-black text-white`}>{data.calories}</p>
        <p className={`${lbl} text-accent`}>kcal</p>
      </div>
      <div
        className={`bg-red-500/10 border border-red-500/20 ${p} text-center`}
      >
        <Heart size={sz} className="text-red-400 mx-auto mb-1" />
        <p className={`${num} font-black text-white`}>{data.heart_rate_avg}</p>
        <p className={`${lbl} text-red-400`}>bpm</p>
      </div>
      <div className={`bg-white/5 border border-white/10 ${p} text-center`}>
        <Timer size={sz} className="text-slate-400 mx-auto mb-1" />
        <p className={`${num} font-black text-white`}>
          {fmtDuration(data.duration_ms)}
        </p>
        <p className={`${lbl} text-slate-500`}>
          {t("calendar.workout.durShort")}
        </p>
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
      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
        {t("calendar.workout.zones", { total })}
      </p>
      <div className="flex rounded-full overflow-hidden h-2 gap-px">
        {fatBurn > 0 && (
          <div
            style={{ width: `${(fatBurn / total) * 100}%` }}
            className="bg-yellow-400"
          />
        )}
        {cardio > 0 && (
          <div
            style={{ width: `${(cardio / total) * 100}%` }}
            className="bg-orange-500"
          />
        )}
        {peak > 0 && (
          <div
            style={{ width: `${(peak / total) * 100}%` }}
            className="bg-red-500"
          />
        )}
      </div>
      <div className="flex gap-4 text-[9px] font-bold">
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
    className={`text-[10px] font-black tabular-nums rounded-lg px-1.5 py-0.5 ${
      completed
        ? "text-white bg-primary/20 border border-primary/30"
        : "text-slate-500 bg-white/5 border border-white/[0.06]"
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
    <div className="flex items-start justify-between gap-3 px-3 py-2.5 rounded-xl border bg-white/[0.02] border-primary/15 transition-all">
      <ExerciseLink
        group={group}
        muscleName={muscleName}
        className="text-xs font-black text-white shrink-0"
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
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-white/[0.04] bg-white/[0.01]">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full border border-primary/40 shrink-0" />
        <ExerciseLink
          group={group}
          muscleName={muscleName}
          className="text-xs font-bold text-slate-300"
        />
      </div>
      {planned && (
        <span className="text-[10px] font-bold text-slate-500 tabular-nums">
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
        <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center">
          <Zap size={18} className="text-accent" />
        </div>
        <div>
          <p className="text-lg font-black text-white">{f.activity_name}</p>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {format(parseWorkoutTime(workout.start_time), "HH:mm")} ·{" "}
            {fmtDuration(f.duration_ms)}
          </p>
        </div>
      </div>
      <HealthStats data={f} />
      {(hasDistance || hasElevation) && (
        <div className="grid grid-cols-2 gap-2">
          {hasDistance && (
            <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-2xl text-center">
              <MapPin size={14} className="text-blue-400 mx-auto mb-1" />
              <p className="text-lg font-black text-white">
                {decimal(f.distance_km, 2)}
              </p>
              <p className="text-[8px] font-black uppercase tracking-widest text-blue-400">
                km
              </p>
            </div>
          )}
          {hasElevation && (
            <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-2xl text-center">
              <MoveUpRight size={14} className="text-green-400 mx-auto mb-1" />
              <p className="text-lg font-black text-white">
                {Math.round(f.elevation_gain_m)}
              </p>
              <p className="text-[8px] font-black uppercase tracking-widest text-green-400">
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
        <p className="text-center text-slate-600 text-xs py-4 font-bold uppercase tracking-widest">
          {t("calendar.workout.noneDone")}
        </p>
      ) : (
        muscleGroups.map((mg) => (
          <div key={mg.name} className="space-y-1.5">
            <MuscleLabel name={mg.name} />
            {mg.exercises.map((eg) => (
              <ExerciseRow key={eg.name} group={eg} muscleName={mg.name} />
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
      <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-2xl px-4 py-3">
        <Clock size={16} className="text-primary shrink-0" />
        <div>
          <p className="text-xs font-black text-white uppercase tracking-widest">
            {t("calendar.workout.planned")}
          </p>
          <p className="text-[9px] text-slate-400 font-bold mt-0.5">
            {format(parseWorkoutTime(workout.start_time), "HH:mm")} ·{" "}
            {format(parseWorkoutTime(workout.end_time), "HH:mm")}
          </p>
        </div>
      </div>
      {muscleGroups.length === 0 ? (
        <p className="text-center text-slate-600 text-xs py-4 font-bold uppercase tracking-widest">
          {t("calendar.workout.nonePlanned")}
        </p>
      ) : (
        muscleGroups.map((mg) => (
          <div key={mg.name} className="space-y-1.5">
            <MuscleLabel name={mg.name} />
            {mg.exercises.map((eg) => (
              <PlannedExerciseRow
                key={eg.name}
                group={eg}
                muscleName={mg.name}
              />
            ))}
          </div>
        ))
      )}
    </div>
  );
};
