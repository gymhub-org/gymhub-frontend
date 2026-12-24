import React, { useMemo, useState } from "react";
import Reveal from "../components/ui/Reveal";
import { Dumbbell, Search, Trophy } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cardDelay, groupDelay } from "../constants/motion";
import { displayName, type Exercise, type Muscle } from "../services/exercise";
import { SkeletonBlock } from "../components/ui/Skeleton";
import ErrorState from "../components/ui/ErrorState";
import { useExerciseModal } from "../context/ExerciseModalContext";
import { useExerciseData } from "../components/exercises/hooks/useExerciseData";
import FilterButton from "../components/exercises/FilterButton";
import RequestExerciseCTA from "../components/exercises/RequestExerciseCTA";
import { measurementLabel } from "../constants/measurements";
import ExerciseSearch from "../components/exercises/ExerciseSearch";
import { useMuscleLabels } from "../components/exercises/hooks/useMuscleLabels";
import { useT } from "../i18n/I18nContext";

const Exercises: React.FC = () => {
  const { t } = useT();
  const reducedMotion = useReducedMotion() ?? false;
  const { openExerciseModal } = useExerciseModal();
  const [searching, setSearching] = useState(false);
  const muscleLabels = useMuscleLabels();
  const {
    exercises,
    prsMap,
    selectedMuscleId,
    setSelectedMuscleId,
    loading,
    error,
    reload,
  } = useExerciseData();

  const derivedMuscles = useMemo(() => {
    const map = new Map(
      exercises
        .filter((ex) => ex.muscle)
        .map((ex) => [ex.muscle!.id, ex.muscle!]),
    );
    // Ordered by the label the user reads, not by the stored name.
    const label = (m: Muscle) => muscleLabels[m.id] ?? displayName(m);
    return [...map.values()].sort((a, b) => label(a).localeCompare(label(b)));
  }, [exercises, muscleLabels]);

  const filtered = useMemo(
    () =>
      selectedMuscleId
        ? exercises.filter((ex) => ex.muscle?.id === selectedMuscleId)
        : exercises,
    [exercises, selectedMuscleId],
  );

  const grouped = useMemo(() => {
    const g: Record<string, { muscle: Muscle; exercises: Exercise[] }> = {};
    filtered.forEach((ex) => {
      const key = ex.muscle?.id ?? "other";
      if (!g[key]) {
        g[key] = {
          muscle: ex.muscle ?? { id: "other", name: t("exercises.other") },
          exercises: [],
        };
      }
      g[key].exercises.push(ex);
    });
    const label = (m: Muscle) => muscleLabels[m.id] ?? displayName(m);
    return Object.values(g).sort((a, b) =>
      label(a.muscle).localeCompare(label(b.muscle)),
    );
  }, [filtered, muscleLabels]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          {t("nav.exercises")}
        </h1>
        <p className="text-slate-500 text-xs font-medium mt-2">
          {t("exercises.subtitle")}
        </p>
        <button
          type="button"
          onClick={() => setSearching((v) => !v)}
          aria-expanded={searching}
          className="mt-4 flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-primary uppercase tracking-widest transition-colors"
        >
          <Search size={12} />
          {t("exercises.search.toggle")}
        </button>
      </div>

      {searching && (
        <section className="glass-card p-4 space-y-3">
          <p className="text-[10px] text-slate-500">
            {t("exercises.search.libraryHint")}
          </p>
          <ExerciseSearch
            autoFocus
            listClassName="max-h-96"
            onSelect={(hit) =>
              openExerciseModal({
                id: hit.id,
                name: displayName(hit),
                muscleName: hit.muscle
                  ? (muscleLabels[hit.muscle.id] ?? displayName(hit.muscle))
                  : undefined,
                pr: prsMap[hit.id],
              })
            }
          />
        </section>
      )}

      {!loading && !error && derivedMuscles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <FilterButton
            label={t("exercises.all")}
            active={selectedMuscleId === null}
            onClick={() => setSelectedMuscleId(null)}
          />
          {derivedMuscles.map((m) => (
            <FilterButton
              key={m.id}
              label={muscleLabels[m.id] ?? displayName(m)}
              active={selectedMuscleId === m.id}
              onClick={() => setSelectedMuscleId(m.id)}
            />
          ))}
        </div>
      )}

      <Reveal loading={loading}>
        {loading ? (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <SkeletonBlock className="h-6 w-32 rounded-xl" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <SkeletonBlock key={j} className="h-16 rounded-2xl" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState onRetry={reload} />
        ) : grouped.length === 0 ? (
          <div className="glass-card py-20 text-center">
            <div className="w-16 h-16 bg-white/[0.03] rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-600">
              <Dumbbell size={32} />
            </div>
            <h3 className="text-xl font-black text-white tracking-tight mb-2">
              {t("exercises.emptyTitle")}
            </h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">
              {t("exercises.emptyBody")}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map(({ muscle, exercises: groupExs }, groupIdx) => (
              <motion.div
                key={muscle.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: groupDelay(groupIdx, reducedMotion) }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary border border-secondary/20">
                    <Dumbbell size={15} />
                  </div>
                  <h2 className="text-sm font-black text-white uppercase tracking-widest first-letter:uppercase">
                    {muscleLabels[muscle.id] ?? displayName(muscle)}
                  </h2>
                  <div className="flex-1 h-px bg-white/5" />
                  <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                    {t(
                      groupExs.length === 1
                        ? "exercises.countOne"
                        : "exercises.countMany",
                      { count: groupExs.length },
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groupExs.map((ex, exIdx) => {
                    const pr = prsMap[ex.id];
                    return (
                      <motion.div
                        key={ex.id}
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          delay: cardDelay(groupIdx, exIdx, reducedMotion),
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openExerciseModal({
                              id: ex.id,
                              name: displayName(ex),
                              muscleName: ex.muscle
                                ? (muscleLabels[ex.muscle.id] ??
                                  displayName(ex.muscle))
                                : undefined,
                              pr,
                            })
                          }
                          className="glass-card p-4 flex items-center gap-4 cursor-pointer hover:border-white/15 transition-all group w-full text-left"
                        >
                          <div className="w-9 h-9 bg-white/[0.04] rounded-xl flex items-center justify-center text-slate-500 border border-white/8 shrink-0 group-hover:border-white/15 transition-all">
                            <Dumbbell size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="block text-sm font-bold text-white first-letter:uppercase leading-tight truncate">
                              {displayName(ex)}
                            </span>
                            {pr ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <Trophy
                                  size={9}
                                  className="text-primary shrink-0"
                                />
                                <span className="block text-[10px] text-slate-500">
                                  {pr.max_value}{" "}
                                  {measurementLabel(pr.measurement, t)}
                                </span>
                              </div>
                            ) : (
                              <span className="block text-[10px] text-slate-600 mt-0.5">
                                {t("exercises.noRecord")}
                              </span>
                            )}
                          </div>
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Reveal>

      {/* Entry point to request an exercise/muscle when it's not in the catalog */}
      {!loading && !error && <RequestExerciseCTA />}
    </div>
  );
};

export default Exercises;
