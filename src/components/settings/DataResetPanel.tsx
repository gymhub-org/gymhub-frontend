import React, { useState } from "react";
import { CalendarSync } from "lucide-react";
import { workoutService } from "../../services/workout";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import ConfirmButton from "../ui/ConfirmButton";

const DataResetPanel: React.FC = () => {
  const { addToast } = useToast();
  const { t } = useT();
  const [isReformatting, setIsReformatting] = useState(false);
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
        <ConfirmButton
          message={
            isReformatting
              ? t("settings.reset.reformatting")
              : t("settings.reset.reformatConfirm")
          }
          onConfirm={handleReformatAll}
          busy={isReformatting}
          triggerClassName="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary border border-primary/20 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all"
        >
          <CalendarSync size={13} />
          {t("settings.reset.reformat")}
        </ConfirmButton>
      </div>
    </div>
  );
};

export default DataResetPanel;
