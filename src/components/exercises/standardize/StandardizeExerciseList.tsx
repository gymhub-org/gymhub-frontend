import React from "react";
import { Check, Search, X } from "lucide-react";
import { useT } from "../../../i18n/I18nContext";
import { displayName } from "../../../services/exercise";
import type { StandardizeState } from "../hooks/useStandardizeExercises";

/** Searchable list of the active muscle's exercises, with selection. */
const StandardizeExerciseList: React.FC<{ state: StandardizeState }> = ({
  state,
}) => {
  const { t } = useT();
  const {
    selectedIds,
    activeMuscle,
    search,
    setSearch,
    visibleExercises,
    toggleSelect,
    muscleLabel,
  } = state;
  return (
    <div className="flex-1 min-w-0">
      <div className="glass-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5 flex items-center gap-3">
          <Search size={15} className="text-slate-500 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("standardize.search", {
              muscle: activeMuscle ? muscleLabel(activeMuscle) : "",
            })}
            className="flex-1 bg-transparent text-white placeholder:text-slate-600 focus:outline-none text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-slate-600 hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="divide-y divide-white/[0.04] max-h-[65vh] overflow-y-auto">
          {visibleExercises.length === 0 ? (
            <div className="py-12 text-center text-slate-600 text-sm">
              {search
                ? t("standardize.noMatches")
                : t("standardize.noExercises")}
            </div>
          ) : (
            visibleExercises.map((ex) => {
              const isSelected = selectedIds.has(ex.id);
              return (
                <div
                  key={ex.id}
                  onClick={() => toggleSelect(ex)}
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                    isSelected ? "bg-primary/10" : "hover:bg-white/[0.025]"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-primary border-primary"
                        : "border-slate-700"
                    }`}
                  >
                    {isSelected && <Check size={10} className="text-white" />}
                  </div>
                  <span
                    className={`flex-1 text-sm first-letter:uppercase transition-colors ${
                      isSelected ? "text-white font-medium" : "text-slate-300"
                    }`}
                  >
                    {displayName(ex)}
                  </span>
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-full tabular-nums ${
                      ex.usage_count > 0
                        ? "bg-white/5 text-slate-500"
                        : "bg-red-500/10 text-red-500/60"
                    }`}
                  >
                    {ex.usage_count}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default StandardizeExerciseList;
