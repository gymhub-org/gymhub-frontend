import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  ExerciseRequestModal,
  MuscleRequestModal,
} from "../exercises/ExerciseRequestModals";
import ErrorState from "../ui/ErrorState";
import { useT } from "../../i18n/I18nContext";
import CollapsibleSection from "../ui/CollapsibleSection";
import RequestSummary from "./RequestSummary";
import RequestInlineEditForm from "./RequestInlineEditForm";
import { useExerciseRequests } from "./hooks/useExerciseRequests";

// ─── Main Section ─────────────────────────────────────────────────────────────

const ExerciseRequestSection: React.FC = () => {
  const { t, shortDate } = useT();
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showMuscleModal, setShowMuscleModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const {
    muscles,
    musclesError,
    requestsError,
    loadMuscles,
    loadRequests,
    loadData,
    handleDelete,
    pending,
    rejected,
    approved,
  } = useExerciseRequests();

  return (
    <>
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary/10 text-primary rounded-md flex items-center justify-center border border-primary/20 shrink-0">
            <Dumbbell size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tighter">
              {t("settings.requests.title")}
            </h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5">
              {t("settings.requests.subtitle")}
            </p>
          </div>
        </div>

        {musclesError && (
          <ErrorState
            variant="inline"
            title={t("settings.requests.musclesError")}
            onRetry={loadMuscles}
          />
        )}

        {requestsError && (
          <ErrorState
            variant="inline"
            title={t("settings.requests.loadError")}
            onRetry={loadRequests}
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setShowExerciseModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 rounded-md bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/30 text-slate-400 hover:text-primary font-bold text-xs tracking-wide transition-all"
          >
            <Plus size={12} />
            {t("exercises.cta.exercise")}
          </button>
          <button
            onClick={() => setShowMuscleModal(true)}
            className="flex items-center justify-center gap-2 py-2.5 rounded-md bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/30 text-slate-400 hover:text-primary font-bold text-xs tracking-wide transition-all"
          >
            <Plus size={12} />
            {t("exercises.cta.muscle")}
          </button>
        </div>

        {/* Pendientes */}
        {pending.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold text-slate-600 tracking-wide">
              {t("settings.requests.pendingHeader")}
            </p>
            <div className="flex flex-col gap-1.5">
              {pending.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col px-3 py-2 bg-white/[0.02] rounded-md border border-white/[0.04]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <RequestSummary
                      req={req}
                      muscleKey="settings.requests.newMuscle"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-400 tracking-wide">
                        <Clock size={10} />
                        {t("settings.requests.pending")}
                      </span>
                      <button
                        onClick={() =>
                          setEditingId(editingId === req.id ? null : req.id)
                        }
                        className="p-1 rounded-md text-slate-500 hover:text-primary hover:bg-primary/10 transition-all"
                        title={t("settings.requests.editName")}
                      >
                        <Pencil size={11} />
                      </button>
                      <button
                        onClick={() => handleDelete(req.id)}
                        className="p-1 rounded-md text-slate-500 hover:text-danger hover:bg-danger/10 transition-all"
                        title={t("common.delete")}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                  {editingId === req.id && (
                    <RequestInlineEditForm
                      req={req}
                      onCancel={() => setEditingId(null)}
                      onSaved={() => {
                        setEditingId(null);
                        loadData();
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Denegadas — collapsible */}
        {rejected.length > 0 && (
          <CollapsibleSection
            title={t("settings.requests.rejected", { count: rejected.length })}
          >
            <div className="flex flex-col gap-1.5">
              {rejected.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between px-3 py-2 bg-danger/[0.03] rounded-md border border-danger/[0.08]"
                >
                  <RequestSummary
                    req={req}
                    muscleKey="settings.requests.newMuscle"
                  >
                    {req.rejection_reason && (
                      <span className="text-xs text-danger/70 truncate">
                        {req.rejection_reason}
                      </span>
                    )}
                  </RequestSummary>
                  <span className="flex items-center gap-1 text-xs font-bold text-danger tracking-wide shrink-0">
                    <XCircle size={10} />
                    {t("settings.requests.rejectedOne")}
                  </span>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* Aprobadas — collapsible, only shows if exercise still in catalog */}
        {approved.length > 0 && (
          <CollapsibleSection
            title={t("settings.requests.approved", { count: approved.length })}
          >
            <div className="flex flex-col gap-1.5">
              {approved.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between px-3 py-2 bg-accent/[0.03] rounded-md border border-accent/[0.08]"
                >
                  <RequestSummary
                    req={req}
                    muscleKey="settings.requests.muscle"
                  >
                    {req.reviewed_at && (
                      <span className="text-xs text-slate-600 truncate">
                        {shortDate(new Date(req.reviewed_at))}
                      </span>
                    )}
                  </RequestSummary>
                  <span className="flex items-center gap-1 text-xs font-bold text-accent tracking-wide shrink-0">
                    <CheckCircle2 size={10} />
                    {t("settings.requests.approvedOne")}
                  </span>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        )}
      </section>

      <AnimatePresence>
        {showExerciseModal && (
          <ExerciseRequestModal
            muscles={muscles}
            onClose={() => setShowExerciseModal(false)}
            onSuccess={loadData}
          />
        )}
        {showMuscleModal && (
          <MuscleRequestModal
            onClose={() => setShowMuscleModal(false)}
            onSuccess={loadData}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ExerciseRequestSection;
