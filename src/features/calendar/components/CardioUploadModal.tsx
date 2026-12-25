import React, { useId } from "react";
import { AnimatePresence } from "framer-motion";
import { AlertCircle, Upload, X, Zap } from "lucide-react";
import Modal from "../../../components/ui/Modal";
import { SkeletonBlock } from "../../../components/ui/Skeleton";
import type { SyncCardioResult } from "../../../services/workout";
import { useCardioSync } from "../api/useCardioSync";
import CardioReadyView from "./CardioReadyView";
import { useT } from "../../../i18n/I18nContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSynced: () => void;
}

const CardioUploadModal: React.FC<Props> = ({ isOpen, onClose, onSynced }) => {
  const titleId = useId();
  const { t } = useT();
  const {
    state,
    workouts,
    selected,
    result,
    toggleAll,
    toggle,
    handleSync,
    retry,
  } = useCardioSync(isOpen, onSynced);

  return (
    <AnimatePresence>
      {isOpen && (
        <Modal
          onClose={onClose}
          labelledBy={titleId}
          backdropClassName="bg-black/75"
          panelClassName="glass-card w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-b-none sm:rounded-lg"
        >
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
              <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center text-primary border border-primary/15 shrink-0">
                <Upload size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  id={titleId}
                  className="text-sm font-bold text-white tracking-tight"
                >
                  {t("calendar.cardio.title")}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t("calendar.cardio.subtitle")}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label={t("common.close")}
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all shrink-0"
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5">
              {state === "loading" && (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <SkeletonBlock key={i} className="h-16 rounded-lg" />
                  ))}
                </div>
              )}

              {state === "error" && (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                  <AlertCircle size={28} className="text-red-500/60" />
                  <p className="text-sm text-slate-500">
                    {t("calendar.cardio.loadError")}
                  </p>
                  <button
                    onClick={retry}
                    className="text-xs text-primary hover:underline font-semibold"
                  >
                    {t("common.retry")}
                  </button>
                </div>
              )}

              {state === "empty" && (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                  <Zap size={28} className="text-slate-700" />
                  <p className="text-sm text-slate-500">
                    {t("calendar.cardio.emptyTitle")}
                  </p>
                  <p className="text-xs text-slate-600 max-w-xs">
                    {t("calendar.cardio.emptyBody")}
                  </p>
                </div>
              )}

              {(state === "ready" || state === "syncing") && (
                <CardioReadyView
                  workouts={workouts}
                  selected={selected}
                  state={state}
                  onToggleAll={toggleAll}
                  onToggle={toggle}
                  onSync={handleSync}
                />
              )}

              {state === "done" && result && (
                <DoneView result={result} onClose={onClose} />
              )}
            </div>
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
};

/* ── Done view ─────────────────────────────────────────────────── */

const DoneView: React.FC<{ result: SyncCardioResult; onClose: () => void }> = ({
  result,
  onClose,
}) => {
  const { t } = useT();
  return (
    <div className="space-y-4 text-center py-4">
      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto border border-primary/20">
        <Upload size={20} className="text-primary" />
      </div>
      <div>
        <p className="text-white font-bold text-base">
          {t("calendar.syncDone")}
        </p>
        <div className="flex justify-center gap-6 mt-3">
          {result.synced > 0 && (
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{result.synced}</p>
              <p className="text-xs text-slate-500 tracking-wide">
                {t("calendar.cardio.uploaded")}
              </p>
            </div>
          )}
          {result.failed > 0 && (
            <div className="text-center">
              <p className="text-2xl font-bold text-red-400">{result.failed}</p>
              <p className="text-xs text-slate-500 tracking-wide">
                {t("calendar.cardio.failed")}
              </p>
            </div>
          )}
          {result.already_synced > 0 && (
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-400">
                {result.already_synced}
              </p>
              <p className="text-xs text-slate-500 tracking-wide">
                {t("calendar.cardio.alreadyUploaded")}
              </p>
            </div>
          )}
        </div>
      </div>
      <button
        onClick={onClose}
        className="btn-secondary text-xs px-6 py-2.5 rounded-md"
      >
        {t("common.close")}
      </button>
    </div>
  );
};

export default CardioUploadModal;
