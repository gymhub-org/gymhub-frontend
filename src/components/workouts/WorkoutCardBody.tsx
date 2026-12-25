import { capitalizeFirst } from "../../services/exercise";
import React from "react";
import { Zap } from "lucide-react";
import { Workout } from "../../services/workout";
import { groupWorkoutSets } from "../../features/calendar/domain/groupSets";
import { classifyWorkout } from "../../features/calendar/domain/classifyWorkout";
import { formatExerciseSets } from "../../utils/setModel";
import { useExerciseModal } from "../../context/ExerciseModalContext";
import HealthMetricsCompact from "./HealthMetricsCompact";
import HealthMetricsGrid from "./HealthMetricsGrid";
import { useT } from "../../i18n/I18nContext";
import HealthZonesBar from "./HealthZonesBar";

/* ── Planned exercise chips (upcoming workouts) ── */
const PlannedExerciseList: React.FC<{ workout: Workout }> = ({ workout }) => {
  const { t } = useT();
  const nonCardioSets = workout.exercise_sets.filter(
    (s) => s.exercise?.name !== "cardio",
  );
  if (nonCardioSets.length === 0) return null;

  const groups = groupWorkoutSets(nonCardioSets, t);
  if (groups.length === 0) return null;

  const exercises = groups.flatMap((mg) =>
    mg.exercises.map((eg) => ({
      id: eg.id,
      name: eg.name,
      sets: eg.sets.length,
    })),
  );

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {exercises.map((chip) => (
        <span
          key={chip.id}
          className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/8 text-xs text-slate-500 inline-block"
        >
          {capitalizeFirst(chip.name)}
          {chip.sets > 1 && (
            <span className="ml-1 text-slate-600">×{chip.sets}</span>
          )}
        </span>
      ))}
    </div>
  );
};

/* ── Completed exercise list (bodyweight-aware) ── */
const ExerciseList: React.FC<{ workout: Workout }> = ({ workout }) => {
  const { t } = useT();
  const { openExerciseModal } = useExerciseModal();
  const nonCardioSets = workout.exercise_sets.filter(
    (s) => s.exercise?.name !== "cardio",
  );
  if (nonCardioSets.length === 0) return null;

  const groups = groupWorkoutSets(nonCardioSets, t);
  if (groups.length === 0) return null;

  const visibleGroups = groups
    .map((mg) => ({
      ...mg,
      exercises: mg.exercises
        .map((eg) => {
          const completedSets = eg.sets.filter((s) => s.is_completed);
          return { ...eg, completedSets };
        })
        .filter((eg) => eg.completedSets.length > 0),
    }))
    .filter((mg) => mg.exercises.length > 0);

  if (visibleGroups.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      {visibleGroups.map((mg, gi) => (
        <div
          key={mg.id}
          className={gi > 0 ? "pt-3 border-t border-white/5" : ""}
        >
          <p className="text-xs font-bold text-slate-600 tracking-wide mb-2">
            {mg.name}
          </p>
          <div className="space-y-1.5">
            {mg.exercises.map((eg) => {
              const chips = formatExerciseSets(eg.completedSets);
              return (
                <div key={eg.id} className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={() =>
                      openExerciseModal({
                        id: eg.sets[0]?.exercise_id ?? "",
                        name: eg.name,
                        muscleName: mg.name,
                      })
                    }
                    className="text-sm font-semibold text-white min-w-0 shrink-0 hover:text-primary transition-colors cursor-pointer"
                  >
                    {capitalizeFirst(eg.name)}
                  </button>
                  <div className="flex flex-wrap gap-1">
                    {(chips.length > 0 ? chips : ["✓"]).map((text, i) => (
                      <span
                        key={i}
                        className={`px-1.5 py-0.5 rounded-md text-xs font-mono tabular-nums ${
                          chips.length > 0
                            ? "bg-white/5 text-slate-400"
                            : "bg-primary/8 border border-primary/15 text-primary/60"
                        }`}
                      >
                        {text}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ── Cardio info card ── */
const CardioCard: React.FC<{ workout: Workout }> = ({ workout }) => {
  const f = workout.health_data!;
  return (
    <div className="mt-4 rounded-lg bg-accent/5 border border-accent/15 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Zap size={13} className="text-accent fill-accent shrink-0" />
        <span className="text-xs font-bold text-accent tracking-wide">
          {f.activity_name}
        </span>
      </div>
      <div className="space-y-3">
        <HealthMetricsGrid data={f} />
        <HealthZonesBar data={f} />
      </div>
    </div>
  );
};

/* ── Health compact strip ── */
const HealthStrip: React.FC<{ workout: Workout }> = ({ workout }) => {
  if (!workout.health_data) return null;
  return <HealthMetricsCompact data={workout.health_data} />;
};

interface WorkoutCardBodyProps {
  workout: Workout;
  isUpcoming: boolean;
}

const WorkoutCardBody: React.FC<WorkoutCardBodyProps> = ({
  workout,
  isUpcoming,
}) => {
  const cardio = classifyWorkout(workout) === "cardio";

  if (isUpcoming) return <PlannedExerciseList workout={workout} />;
  if (cardio) return <CardioCard workout={workout} />;
  return (
    <>
      <ExerciseList workout={workout} />
      <HealthStrip workout={workout} />
    </>
  );
};

export default WorkoutCardBody;
