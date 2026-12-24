import React, { useState } from "react";
import { DatabaseZap, Trash2, RefreshCw, CalendarSync } from "lucide-react";
import { workoutService } from "../../services/workout";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";

const DataResetPanel: React.FC = () => {
  const { addToast } = useToast();
  const { t } = useT();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isReformatting, setIsReformatting] = useState(false);
  const handleReset = async () => {
    setIsResetting(true);
    try {
      await workoutService.resetAll();
      setShowConfirm(false);
      addToast(t("settings.reset.done"), "success");
    } catch {
      addToast(t("settings.reset.clearError"), "error");
    } finally {
      setIsResetting(false);
    }
  };

  const handleReformatAll = async () => {
    setIsReformatting(true);
    try {
      const result = await workoutService.reformatAll();
      addToast(
        t(
          result.failed > 0
            ? "settings.reset.reformattedFailed"
            : "settings.reset.reformatted",
          { updated: result.updated, failed: result.failed },
        ),
        result.failed > 0 ? "error" : "success",
      );
    } catch {
      addToast(t("settings.reset.reformatError"), "error");
    } finally {
      setIsReformatting(false);
    }
  };

  const isBusy = isResetting || isReformatting;

  return (
    <div className="space-y-3">
      {/* Reformat calendar */}
      <div className="p-3 bg-white/[0.02] rounded-xl border border-white/[0.06] space-y-2.5">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            {t("settings.reset.reformatTitle")}
          </p>
          <p className="text-[10px] text-slate-600 leading-relaxed">
            {t("settings.reset.reformatBody")}
          </p>
        </div>
        <button
          onClick={handleReformatAll}
          disabled={isBusy}
          className="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary border border-primary/20 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all disabled:opacity-40"
        >
          {isReformatting ? (
            <RefreshCw size={13} className="animate-spin" />
          ) : (
            <CalendarSync size={13} />
          )}
          {isReformatting
            ? t("settings.reset.reformatting")
            : t("settings.reset.reformat")}
        </button>
      </div>

      {/* Reset all */}
      <div className="p-3 bg-danger/5 rounded-xl border border-danger/20 space-y-2.5">
        <div>
          <p className="text-[10px] font-black text-danger/80 uppercase tracking-widest mb-1">
            {t("settings.reset.clearTitle")}
          </p>
          <p className="text-[10px] font-bold text-danger/60 leading-relaxed">
            {t("settings.reset.body")
              .split(/<\/?b>/)
              .map((part, i) =>
                i === 1 ? (
                  <strong key={i} className="text-danger">
                    {part}
                  </strong>
                ) : (
                  part
                ),
              )}
          </p>
        </div>

        {showConfirm ? (
          <div className="space-y-2">
            <p className="text-[10px] font-black text-danger text-center uppercase tracking-wider">
              {t("settings.reset.confirm")}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isBusy}
                className="flex-1 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all disabled:opacity-40"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleReset}
                disabled={isBusy}
                className="flex-1 py-2 rounded-xl bg-danger text-white font-black text-[10px] uppercase tracking-widest hover:bg-danger/90 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {isResetting ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : (
                  <Trash2 size={12} />
                )}
                {isResetting
                  ? t("settings.reset.cleaning")
                  : t("common.confirm")}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowConfirm(true)}
            disabled={isBusy}
            className="w-full flex items-center justify-center gap-2 bg-danger/10 text-danger border border-danger/20 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-danger hover:text-white transition-all disabled:opacity-40"
          >
            <DatabaseZap size={13} />
            {t("settings.reset.clearTitle")}
          </button>
        )}
      </div>
    </div>
  );
};

export default DataResetPanel;
