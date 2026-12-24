import React from "react";
import { X, AlertTriangle, Link2, Loader2 } from "lucide-react";
import { useT } from "../../../i18n/I18nContext";
import { displayName, localizedName } from "../../../services/exercise";
import type { StandardizeState } from "../hooks/useStandardizeExercises";

/** Canonical name, selected exercises and the merge action. */
const StandardizeMergePanel: React.FC<{ state: StandardizeState }> = ({
  state,
}) => {
  const { t } = useT();
  const {
    selectedIds,
    standardName,
    setStandardName,
    isSubmitting,
    message,
    selectedExercises,
    crossMuscleWarning,
    toggleSelect,
    clearSelection,
    handleMerge,
  } = state;
  return (
    <div className="w-68 shrink-0 space-y-3" style={{ width: "17rem" }}>
      <div className="glass-card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {t("standardize.selected", { count: selectedIds.size })}
          </h3>
          {selectedIds.size > 0 && (
            <button
              onClick={clearSelection}
              className="text-slate-600 hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {selectedIds.size === 0 ? (
          <p className="text-slate-600 text-xs text-center py-4 leading-relaxed">
            {t("standardize.hint")}
          </p>
        ) : (
          <div className="space-y-1.5">
            {selectedExercises.map((ex) => (
              <div key={ex.id} className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="flex-1 text-xs text-white first-letter:uppercase truncate">
                  {displayName(ex)}
                </span>
                <span className="text-[10px] text-slate-600 shrink-0">
                  {localizedName(ex.muscle_name, ex.muscle_display_name)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSelect(ex);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all shrink-0"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}

        {crossMuscleWarning && (
          <div className="flex items-start gap-2 p-2.5 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
            <AlertTriangle
              size={12}
              className="text-yellow-400 shrink-0 mt-0.5"
            />
            <p className="text-[11px] text-yellow-400 leading-snug">
              {t("standardize.mixedMuscles")}
            </p>
          </div>
        )}

        {selectedIds.size >= 1 && (
          <div className="space-y-3 pt-3 border-t border-white/5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              {t("standardize.canonicalName")}
            </label>
            <input
              type="text"
              value={standardName}
              onChange={(e) => setStandardName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleMerge()}
              placeholder={t("standardize.canonicalPlaceholder")}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 transition-colors text-sm"
            />
            <button
              onClick={handleMerge}
              disabled={
                isSubmitting || selectedIds.size < 2 || !standardName.trim()
              }
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg font-black text-xs uppercase tracking-widest hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {isSubmitting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              {t("standardize.merge", { count: selectedIds.size })}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs font-bold border leading-relaxed ${
            message.type === "success"
              ? "bg-green-500/10 text-green-400 border-green-500/20"
              : "bg-red-500/10 text-red-400 border-red-500/20"
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
};

export default StandardizeMergePanel;
