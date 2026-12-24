import React, { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import ErrorState from "../ui/ErrorState";
import { SkeletonBlock } from "../ui/Skeleton";
import { useT } from "../../i18n/I18nContext";
import {
  capitalizeFirst,
  displayName,
  exerciseService,
  type ExerciseSearchHit,
  type Muscle,
} from "../../services/exercise";
import { infoValueLabel, muscleLabel } from "./exerciseInfoLabels";
import { useExerciseSearch } from "./hooks/useExerciseSearch";

interface ExerciseSearchProps {
  /** Called with the exercise the user picked. */
  onSelect: (exercise: ExerciseSearchHit) => void;
  /** Focus the search box on mount. */
  autoFocus?: boolean;
  /** Exercises to hide, e.g. the ones already added. */
  excludeIds?: ReadonlySet<string>;
  /** Max height of the results list (Tailwind class). */
  listClassName?: string;
}

const SKELETON_ROWS = 4;

/**
 * Search box + muscle filter over the whole exercise catalog. Matches names and
 * aliases in any language, so "sentadilla" and "squat" find the same exercise.
 * Four states: loading, results, empty and error with retry.
 */
const ExerciseSearch: React.FC<ExerciseSearchProps> = ({
  onSelect,
  autoFocus = false,
  excludeIds,
  listClassName = "max-h-72",
}) => {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [muscleId, setMuscleId] = useState<string | null>(null);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const search = useExerciseSearch(query, muscleId);

  useEffect(() => {
    let cancelled = false;
    exerciseService
      .getMuscles()
      .then((list) => {
        if (!cancelled) setMuscles(list);
      })
      // The filter is optional: searching by name still works without it.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Exercises waiting for an admin to approve or merge them are not pickable.
  const muscleNames = Object.fromEntries(
    muscles.map((m) => [
      m.id,
      m.slug ? muscleLabel(t, m.slug, m.display_name) : displayName(m),
    ]),
  );
  const items = search.items.filter(
    (hit) => hit.status !== "pending" && !excludeIds?.has(hit.id),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus-within:border-primary/50 transition-colors">
        <Search size={14} className="text-slate-500 shrink-0" />
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("exercises.search.placeholder")}
          aria-label={t("exercises.search.label")}
          className="flex-1 bg-transparent text-white placeholder:text-slate-600 focus:outline-none text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("exercises.search.clear")}
            className="text-slate-600 hover:text-white transition-colors"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {muscles.length > 0 && (
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t("exercises.search.muscleFilter")}
        >
          <MuscleChip
            active={muscleId === null}
            onClick={() => setMuscleId(null)}
          >
            {t("exercises.all")}
          </MuscleChip>
          {muscles.map((m) => (
            <MuscleChip
              key={m.id}
              active={muscleId === m.id}
              onClick={() => setMuscleId(muscleId === m.id ? null : m.id)}
            >
              {m.slug ? muscleLabel(t, m.slug, m.display_name) : displayName(m)}
            </MuscleChip>
          ))}
        </div>
      )}

      {search.state === "loading" && (
        <div aria-busy="true" className="space-y-1.5">
          {Array.from({ length: SKELETON_ROWS }, (_, i) => (
            <SkeletonBlock key={i} className="h-11" />
          ))}
        </div>
      )}

      {search.state === "error" && (
        <ErrorState
          title={t("exercises.search.error")}
          onRetry={search.retry}
        />
      )}

      {(search.state === "empty" ||
        (search.state === "success" && items.length === 0)) && (
        <p className="text-center text-slate-600 text-sm py-8">
          {t("exercises.search.empty")}
        </p>
      )}

      {search.state === "success" && items.length > 0 && (
        <>
          <ul className={`space-y-1.5 overflow-y-auto ${listClassName}`}>
            {items.map((hit) => (
              <li key={hit.id}>
                <ResultRow
                  hit={hit}
                  muscleName={muscleNames[hit.muscle_id]}
                  onSelect={onSelect}
                />
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            <span>
              {t("exercises.search.count", {
                shown: search.items.length,
                total: search.total,
              })}
            </span>
            {search.hasMore && (
              <button
                type="button"
                onClick={search.loadMore}
                disabled={search.loadingMore}
                className="flex items-center gap-1 text-primary hover:text-primary/80 disabled:opacity-40"
              >
                {search.loadingMore && (
                  <Loader2 size={10} className="animate-spin" />
                )}
                {t("exercises.search.more")}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const MuscleChip: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`px-2.5 py-1 rounded-lg border text-[10px] font-black tracking-wide transition-all ${
      active
        ? "bg-primary/15 border-primary/40 text-primary"
        : "bg-white/[0.02] border-white/5 text-slate-500 hover:text-white hover:border-white/15"
    }`}
  >
    {typeof children === "string" ? capitalizeFirst(children) : children}
  </button>
);

const ResultRow: React.FC<{
  hit: ExerciseSearchHit;
  /** Localized muscle name; the stored one is used until the list loads. */
  muscleName?: string;
  onSelect: (exercise: ExerciseSearchHit) => void;
}> = ({ hit, muscleName, onSelect }) => {
  const { t } = useT();
  const name = displayName(hit);
  const muscle = muscleName ?? (hit.muscle ? displayName(hit.muscle) : null);
  const alias =
    hit.matched_name && hit.matched_name.toLowerCase() !== name.toLowerCase()
      ? hit.matched_name
      : null;
  return (
    <button
      type="button"
      onClick={() => onSelect(hit)}
      className="w-full text-left px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-primary/30 hover:bg-white/5 transition-all"
    >
      <span className="block text-sm font-bold text-white">{name}</span>
      <span className="flex flex-wrap gap-x-2 text-[10px] text-slate-500">
        {muscle && (
          <span className="inline-block">{capitalizeFirst(muscle)}</span>
        )}
        {hit.equipment && (
          <span>{infoValueLabel(t, "equipment", hit.equipment)}</span>
        )}
        {alias && (
          <span className="italic">
            {t("exercises.search.alias", { name: alias })}
          </span>
        )}
      </span>
    </button>
  );
};

export default ExerciseSearch;
