import React, { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Layers, Plus, Search } from "lucide-react";
import { exerciseService, type Muscle } from "../../services/exercise";
import {
  ExerciseRequestModal,
  MuscleRequestModal,
} from "./ExerciseRequestModals";
import { useT } from "../../i18n/I18nContext";
import { useOnLocaleChange } from "../../i18n/useOnLocaleChange";
import { useToast } from "../../context/ToastContext";

/**
 * Entry point on the Exercises page: when a user can't find the exercise they
 * are looking for, they can request it (or a whole new muscle group) right here.
 * Approval still happens in the admin panel; request tracking lives in Settings.
 */
const RequestExerciseCTA: React.FC = () => {
  const { t } = useT();
  const { addToast } = useToast();
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showMuscleModal, setShowMuscleModal] = useState(false);

  const loadMuscles = () =>
    exerciseService
      .getMuscles()
      .then(setMuscles)
      .catch(() => addToast(t("common.musclesLoadError"), "error"));

  useEffect(() => {
    loadMuscles();
  }, []);
  // Muscle names come back in the request language.
  useOnLocaleChange(loadMuscles);

  return (
    <>
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
            <Search size={18} />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-tighter">
              {t("exercises.cta.title")}
            </h3>
            <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
              {t("exercises.cta.body")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            onClick={() => setShowExerciseModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/30 text-slate-400 hover:text-primary font-black text-[9px] uppercase tracking-widest transition-all"
          >
            <Plus size={12} />
            {t("exercises.cta.exercise")}
          </button>
          <button
            onClick={() => setShowMuscleModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/30 text-slate-400 hover:text-primary font-black text-[9px] uppercase tracking-widest transition-all"
          >
            <Layers size={12} />
            {t("exercises.cta.muscle")}
          </button>
        </div>
      </section>

      <AnimatePresence>
        {showExerciseModal && (
          <ExerciseRequestModal
            muscles={muscles}
            onClose={() => setShowExerciseModal(false)}
            onSuccess={() => {}}
          />
        )}
        {showMuscleModal && (
          <MuscleRequestModal
            onClose={() => setShowMuscleModal(false)}
            onSuccess={() => {}}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default RequestExerciseCTA;
