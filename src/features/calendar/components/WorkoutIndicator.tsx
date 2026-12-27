import React from "react";
import { Zap } from "lucide-react";
import type { Workout } from "../../../services/workout";
import { classifyWorkout } from "../domain/classifyWorkout";

const WorkoutIndicator: React.FC<{ workout: Workout }> = ({ workout }) => {
  const kind = classifyWorkout(workout);
  const hasHealthData = !!workout.health_data;
  const hasSets = workout.exercise_sets.length > 0;

  if (kind === "planned")
    return (
      <div className="w-2.5 h-2.5 shrink-0 rounded-full border-2 border-primary/60" />
    );
  if (kind === "cardio")
    return <Zap size={11} className="shrink-0 text-accent fill-accent" />;
  if (hasHealthData)
    return <div className="w-2.5 h-2.5 shrink-0 rounded-full bg-primary" />;
  if (hasSets)
    return (
      <div className="w-2.5 h-2.5 shrink-0 rounded-full bg-primary/40 border border-primary/40" />
    );
  return <div className="w-2 h-2 shrink-0 rounded-full bg-slate-600" />;
};

export default WorkoutIndicator;
