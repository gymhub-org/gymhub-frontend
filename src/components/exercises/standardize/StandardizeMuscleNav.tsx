import React from "react";
import type { StandardizeState } from "../hooks/useStandardizeExercises";

/** Muscle groups with exercise counts; picks the active group. */
const StandardizeMuscleNav: React.FC<{ state: StandardizeState }> = ({
  state,
}) => {
  const {
    selectedIds,
    activeMuscle,
    setActiveMuscle,
    setSearch,
    muscles,
    grouped,
    muscleLabel,
  } = state;
  return (
    <nav className="w-44 shrink-0 space-y-0.5">
      {muscles.map((muscle) => {
        const count = grouped[muscle]?.length ?? 0;
        const isActive = activeMuscle === muscle;
        const hasSelected = grouped[muscle]?.some((e) => selectedIds.has(e.id));
        return (
          <button
            key={muscle}
            onClick={() => {
              setActiveMuscle(muscle);
              setSearch("");
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-bold transition-all ${
              isActive
                ? "bg-primary text-white"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <span className="first-letter:uppercase inline-block">
              {muscleLabel(muscle)}
            </span>
            <div className="flex items-center gap-1.5">
              {hasSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
              )}
              <span
                className={`text-[11px] tabular-nums ${isActive ? "text-white/60" : "text-slate-600"}`}
              >
                {count}
              </span>
            </div>
          </button>
        );
      })}
    </nav>
  );
};

export default StandardizeMuscleNav;
