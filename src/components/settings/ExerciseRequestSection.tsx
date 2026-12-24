import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronRight,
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
import { useT } from "../../i18n/I18nContext";
import RequestSummary from "./RequestSummary";
import RequestInlineEditForm from "./RequestInlineEditForm";
import { useExerciseRequests } from "./hooks/useExerciseRequests";

// ─── Main Section ─────────────────────────────────────────────────────────────

const ExerciseRequestSection: React.FC = () => {
  const { t, shortDate } = useT();
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showMuscleModal, setShowMuscleModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [approvedOpen, setApprovedOpen] = useState(false);
  const [rejectedOpen, setRejectedOpen] = useState(false);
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
          <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
            <Dumbbell size={18} />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-tighter">
              {t("settings.requests.title")}
            </h3>
            <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
              {t("settings.requests.subtitle")}
            </p>
          </div>
        </div>

        {musclesError && (
          <div className="flex items-center justify-between px-3 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[10px] font-bold text-amber-400">
            <span>{t("settings.requests.musclesError")}</span>
            <button
              onClick={loadMuscles}
              className="ml-2 underline hover:text-amber-300 transition-colors shrink-0"
            >
              {t("common.retry")}
            </button>
          </div>
        )}

        {requestsError && (
          <div className="flex items-center justify-between px-3 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-[10px] font-bold text-amber-400">
            <span>{t("settings.requests.loadError")}</span>
            <button
              onClick={loadRequests}
              className="ml-2 underline hover:text-amber-300 transition-colors shrink-0"
            >
              {t("common.retry")}
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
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
            <Plus size={12} />
            {t("exercises.cta.muscle")}
          </button>
        </div>

        {/* Pendientes */}
        {pending.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">
              {t("settings.requests.pendingHeader")}
            </p>
            <div className="flex flex-col gap-1.5">
              {pending.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col px-3 py-2 bg-white/[0.02] rounded-xl border border-white/[0.04]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <RequestSummary
                      req={req}
                      muscleKey="settings.requests.newMuscle"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="flex items-center gap-1 text-[9px] font-black text-amber-400 uppercase tracking-widest">
                        <Clock size={10} />
                        {t("settings.requests.pending")}
                      </span>
                      <button
                        onClick={() =>
                          setEditingId(editingId === req.id ? null : req.id)
                        }
                        className="p-1 rounded-lg text-slate-500 hover:text-primary hover:bg-primary/10 transition-all"
                        title={t("settings.requests.editName")}
                      >
                        <Pencil size={11} />
                      </button>
                      <button
                        onClick={() => handleDelete(req.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-danger hover:bg-danger/10 transition-all"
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
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setRejectedOpen((v) => !v)}
              className="flex items-center gap-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] hover:text-slate-400 transition-colors"
            >
              <motion.span
                animate={{ rotate: rejectedOpen ? 90 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-flex"
              >
                <ChevronRight size={11} />
              </motion.span>
              {t("settings.requests.rejected", { count: rejected.length })}
            </button>
            <AnimatePresence initial={false}>
              {rejectedOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-1.5">
                    {rejected.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between px-3 py-2 bg-danger/[0.03] rounded-xl border border-danger/[0.08]"
                      >
                        <RequestSummary
                          req={req}
                          muscleKey="settings.requests.newMuscle"
                        >
                          {req.rejection_reason && (
                            <span className="text-[9px] text-danger/70 truncate">
                              {req.rejection_reason}
                            </span>
                          )}
                        </RequestSummary>
                        <span className="flex items-center gap-1 text-[9px] font-black text-danger uppercase tracking-widest shrink-0">
                          <XCircle size={10} />
                          {t("settings.requests.rejectedOne")}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Aprobadas — collapsible, only shows if exercise still in catalog */}
        {approved.length > 0 && (
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setApprovedOpen((v) => !v)}
              className="flex items-center gap-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] hover:text-slate-400 transition-colors"
            >
              <motion.span
                animate={{ rotate: approvedOpen ? 90 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-flex"
              >
                <ChevronRight size={11} />
              </motion.span>
              {t("settings.requests.approved", { count: approved.length })}
            </button>
            <AnimatePresence initial={false}>
              {approvedOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-1.5">
                    {approved.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between px-3 py-2 bg-accent/[0.03] rounded-xl border border-accent/[0.08]"
                      >
                        <RequestSummary
                          req={req}
                          muscleKey="settings.requests.muscle"
                        >
                          {req.reviewed_at && (
                            <span className="text-[9px] text-slate-600 truncate">
                              {shortDate(new Date(req.reviewed_at))}
                            </span>
                          )}
                        </RequestSummary>
                        <span className="flex items-center gap-1 text-[9px] font-black text-accent uppercase tracking-widest shrink-0">
                          <CheckCircle2 size={10} />
                          {t("settings.requests.approvedOne")}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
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
