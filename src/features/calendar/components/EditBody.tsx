import React, { useMemo, useState } from "react";
import { X, Check, Plus } from "lucide-react";
import ExerciseSearch from "../../../components/exercises/ExerciseSearch";
import {
  capitalizeFirst,
  displayName,
  type ExerciseSearchHit,
} from "../../../services/exercise";
import type { DraftSet } from "../types";
import {
  FIELDS_BY_TYPE,
  FIELD_LABELS,
  emptyInputs,
  resolveTrackingType,
  type TrackingType,
} from "../../../utils/setModel";
import { groupDraftSets } from "../domain/groupSets";
import { MuscleLabel } from "./WorkoutBodies";
import { useT } from "../../../i18n/I18nContext";

const DraftSetRow: React.FC<{
  set: DraftSet;
  onUpdate: (patch: Partial<DraftSet>) => void;
  onRemove: () => void;
  canTick: boolean;
}> = ({ set, onUpdate, onRemove, canTick }) => {
  const { t } = useT();
  return (
    <div className="flex flex-wrap items-center gap-1.5 bg-black/20 rounded-md px-2 py-1.5">
      {canTick && (
        <button
          onClick={() => onUpdate({ is_completed: !set.is_completed })}
          aria-label={t("calendar.edit.completed")}
          aria-pressed={set.is_completed}
          className="w-11 h-11 flex items-center justify-center shrink-0"
        >
          <span
            className={`w-5 h-5 rounded border flex items-center justify-center ${set.is_completed ? "bg-primary-strong border-primary" : "border-slate-400"}`}
          >
            {set.is_completed && <Check size={14} className="text-white" />}
          </span>
        </button>
      )}
      {FIELDS_BY_TYPE[set.tracking_type].map(({ field, required }) => (
        <label key={field} className="flex items-center gap-1">
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step={field === "reps" ? 1 : "any"}
            value={set.inputs[field]}
            onChange={(e) =>
              onUpdate({ inputs: { ...set.inputs, [field]: e.target.value } })
            }
            aria-label={t(FIELD_LABELS[field].labelKey)}
            aria-required={required}
            placeholder="0"
            className="w-16 bg-white/5 border border-white/10 rounded-md px-2 py-1 text-xs font-bold text-white placeholder:text-subtle focus:outline-none focus:border-primary/50 text-center tabular-nums"
          />
          <span className="text-xs font-bold text-subtle">
            {FIELD_LABELS[field].unit}
          </span>
        </label>
      ))}
      <button
        onClick={onRemove}
        aria-label={t("calendar.edit.removeSet")}
        className="ml-auto text-subtle hover:text-red-400 transition-colors"
      >
        <X size={13} />
      </button>
    </div>
  );
};

const EditBody: React.FC<{
  draftSets: DraftSet[];
  onChange: (sets: DraftSet[]) => void;
  /** False before the day of the session: nothing can be done yet. */
  canTick?: boolean;
}> = ({ draftSets, onChange, canTick = true }) => {
  const { t } = useT();
  const [searching, setSearching] = useState(false);
  const groups = useMemo(() => groupDraftSets(draftSets), [draftSets]);
  const sortedMuscles = useMemo(
    () => Object.values(groups).sort((a, b) => a.name.localeCompare(b.name)),
    [groups],
  );

  const updateSet = (idx: number, patch: Partial<DraftSet>) => {
    const next = [...draftSets];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const removeSet = (idx: number) =>
    onChange(draftSets.filter((_, i) => i !== idx));

  const addSet = (
    exercise_id: string,
    exercise_name: string,
    muscle_name: string,
    muscle_id: string,
    tracking_type: TrackingType,
  ) => {
    onChange([
      ...draftSets,
      {
        exercise_id,
        exercise_name,
        muscle_name,
        muscle_id,
        tracking_type,
        inputs: emptyInputs(),
        is_completed: false,
      },
    ]);
  };

  const addFromCatalog = (hit: ExerciseSearchHit) => {
    const existing = draftSets.find((s) => s.exercise_id === hit.id);
    addSet(
      hit.id,
      existing?.exercise_name ?? displayName(hit),
      existing?.muscle_name ?? (hit.muscle ? displayName(hit.muscle) : ""),
      existing?.muscle_id ?? hit.muscle_id,
      existing?.tracking_type ?? resolveTrackingType(hit.tracking_type),
    );
    setSearching(false);
  };

  return (
    <div className="space-y-5">
      {sortedMuscles.map(({ muscle_id, name: muscleName, exercises }) => {
        const sortedExIds = Object.keys(exercises).sort();
        return (
          <div key={muscle_id} className="space-y-2">
            <MuscleLabel name={muscleName} />
            {sortedExIds.map((exId) => {
              const sets = exercises[exId];
              const exName = sets[0].exercise_name;
              const globalIndices = sets.map((s) => draftSets.indexOf(s));
              return (
                <div
                  key={exId}
                  className="bg-white/[0.02] border border-white/5 rounded-md overflow-hidden"
                >
                  <p className="text-xs font-bold text-white first-letter:uppercase px-3 pt-2.5 pb-1">
                    {capitalizeFirst(exName)}
                  </p>
                  <div className="px-2 pb-2 space-y-1">
                    {globalIndices.map((gIdx) => (
                      <DraftSetRow
                        key={gIdx}
                        set={draftSets[gIdx]}
                        canTick={canTick}
                        onUpdate={(patch) => updateSet(gIdx, patch)}
                        onRemove={() => removeSet(gIdx)}
                      />
                    ))}
                    <button
                      onClick={() =>
                        addSet(
                          exId,
                          exName,
                          muscleName,
                          muscle_id,
                          sets[0].tracking_type,
                        )
                      }
                      className="flex items-center gap-1 text-xs font-bold text-subtle hover:text-primary transition-colors px-1 pt-0.5"
                    >
                      <Plus size={11} />
                      {t("calendar.edit.addSet")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      {searching ? (
        <div className="bg-white/[0.02] border border-white/5 rounded-md p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-subtle tracking-wide">
              {t("exercises.search.add")}
            </p>
            <button
              type="button"
              onClick={() => setSearching(false)}
              aria-label={t("common.cancel")}
              className="text-subtle hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          </div>
          <ExerciseSearch autoFocus onSelect={addFromCatalog} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setSearching(true)}
          className="flex items-center gap-1.5 text-xs font-bold text-subtle hover:text-primary transition-colors tracking-wide"
        >
          <Plus size={12} />
          {t("exercises.search.add")}
        </button>
      )}
    </div>
  );
};

export default EditBody;
