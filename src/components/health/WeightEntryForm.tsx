import React from "react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useT } from "../../i18n/I18nContext";
import { todayIso } from "./weightMetrics";

interface WeightEntryFormProps {
  date: string;
  weight: string;
  fat: string;
  saving: boolean;
  onDateChange: (v: string) => void;
  onWeightChange: (v: string) => void;
  onFatChange: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

/** Inline form to log a weight (and optionally body fat) for a day. */
const WeightEntryForm: React.FC<WeightEntryFormProps> = ({
  date,
  weight,
  fat,
  saving,
  onDateChange,
  onWeightChange,
  onFatChange,
  onSave,
  onCancel,
}) => {
  const { t } = useT();
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="glass-card p-4 overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {t("health.weight.date")}
          </label>
          <input
            type="date"
            value={date}
            max={todayIso()}
            onChange={(e) => onDateChange(e.target.value)}
            className="input-field text-xs py-2 px-3"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {t("health.weight.weightKg")}
          </label>
          <input
            type="number"
            step="0.1"
            min={1}
            max={500}
            placeholder="70.5"
            value={weight}
            onChange={(e) => onWeightChange(e.target.value)}
            className="input-field text-xs py-2 px-3"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {t("health.weight.fatOptional")}
          </label>
          <input
            type="number"
            step="0.1"
            min={1}
            max={70}
            placeholder="18.0"
            value={fat}
            onChange={(e) => onFatChange(e.target.value)}
            className="input-field text-xs py-2 px-3"
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-3">
        <button
          onClick={onCancel}
          className="text-xs text-slate-500 hover:text-slate-300 px-3 py-2"
        >
          {t("common.cancel")}
        </button>
        <button
          onClick={onSave}
          disabled={saving || !weight}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-black uppercase tracking-wider hover:bg-primary/90 transition-all disabled:opacity-40"
        >
          {saving && <Loader2 size={12} className="animate-spin" />}
          {t("common.save")}
        </button>
      </div>
    </motion.div>
  );
};

export default WeightEntryForm;
