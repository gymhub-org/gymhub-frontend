import React from "react";
import ErrorState from "../components/ui/ErrorState";
import { Loader2 } from "lucide-react";
import { useT } from "../i18n/I18nContext";
import { useStandardizeExercises } from "../components/exercises/hooks/useStandardizeExercises";
import StandardizeMuscleNav from "../components/exercises/standardize/StandardizeMuscleNav";
import StandardizeExerciseList from "../components/exercises/standardize/StandardizeExerciseList";
import StandardizeMergePanel from "../components/exercises/standardize/StandardizeMergePanel";

export const StandardizeExercisesContent: React.FC = () => {
  const { t } = useT();
  const state = useStandardizeExercises();

  if (state.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (state.loadError) {
    return (
      <ErrorState
        title={t("standardize.loadError")}
        onRetry={state.fetchExercises}
      />
    );
  }

  return (
    <div className="flex gap-5">
      <StandardizeMuscleNav state={state} />
      <StandardizeExerciseList state={state} />
      <StandardizeMergePanel state={state} />
    </div>
  );
};

const StandardizeExercises: React.FC = () => {
  const { t } = useT();
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          {t("standardize.title")}
        </h1>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">
          {t("standardize.subtitle")}
        </p>
      </div>
      <StandardizeExercisesContent />
    </div>
  );
};

export default StandardizeExercises;
