import React, { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { healthService, WeightLogEntry } from "../../services/health";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import PeriodSelector from "../ui/PeriodSelector";
import ErrorState from "../ui/ErrorState";
import WeightChart from "./WeightChart";
import KpiCard from "./components/KpiCard";
import WeightEntryForm from "./WeightEntryForm";
import {
  bmiCategoryKey,
  computeWeightMetrics,
  todayIso,
} from "./weightMetrics";
import { GLOBAL_PERIODS } from "../../constants/periods";
import { useT } from "../../i18n/I18nContext";

type State = "loading" | "success" | "empty" | "error";

const WeightSection: React.FC = () => {
  const { t, decimal } = useT();
  const { addToast } = useToast();
  const { user } = useAuth();
  const heightM = user?.height_cm ? user.height_cm / 100 : null;

  const [days, setDays] = useState("90");
  const [logs, setLogs] = useState<WeightLogEntry[]>([]);
  const [state, setState] = useState<State>("loading");

  const [formOpen, setFormOpen] = useState(false);
  const [dateInput, setDateInput] = useState(todayIso());
  const [weightInput, setWeightInput] = useState("");
  const [fatInput, setFatInput] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchLogs = useCallback(async () => {
    setState("loading");
    try {
      const data = await healthService.getWeightLogs(Number(days));
      setLogs(data);
      setState(data.length === 0 ? "empty" : "success");
    } catch {
      setState("error");
    }
  }, [days]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSave = async () => {
    const kg = parseFloat(weightInput);
    if (isNaN(kg) || kg <= 0 || kg > 500) {
      addToast(t("health.weight.invalid"), "error");
      return;
    }
    const fat = fatInput ? parseFloat(fatInput) : undefined;
    if (fat !== undefined && (fat < 1 || fat > 70)) {
      addToast(t("health.weight.fatInvalid"), "error");
      return;
    }
    setSaving(true);
    try {
      await healthService.logWeight({
        date: dateInput,
        weight_kg: kg,
        body_fat_pct: fat,
      });
      await fetchLogs();
      setFormOpen(false);
      setWeightInput("");
      setFatInput("");
      addToast(t("health.weight.saved"), "success");
    } catch {
      addToast(t("health.weight.saveError"), "error");
    } finally {
      setSaving(false);
    }
  };

  const { latest, weightDelta, fatDelta, bmi, bmiDelta, leanMass, leanDelta } =
    computeWeightMetrics(logs, heightM);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="space-y-4"
    >
      {/* Section header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-black text-white tracking-tight">
              {t("health.weight.title")}
            </h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-0.5">
              {t("health.weight.subtitle", { days })}
            </p>
          </div>
          <button
            onClick={() => setFormOpen((v) => !v)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider hover:bg-primary hover:text-white transition-all"
          >
            <Plus size={12} />
            {t("health.weight.add")}
          </button>
        </div>
        <div className="overflow-x-auto scrollbar-none">
          <PeriodSelector
            options={GLOBAL_PERIODS}
            value={days}
            onChange={setDays}
          />
        </div>
      </div>

      {formOpen && (
        <WeightEntryForm
          date={dateInput}
          weight={weightInput}
          fat={fatInput}
          saving={saving}
          onDateChange={setDateInput}
          onWeightChange={setWeightInput}
          onFatChange={setFatInput}
          onSave={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {/* States */}
      {state === "loading" && (
        <div className="glass-card h-48 animate-pulse rounded-2xl" />
      )}

      {state === "error" && (
        <ErrorState title={t("health.weight.loadError")} onRetry={fetchLogs} />
      )}

      {state === "empty" && (
        <div className="glass-card p-10 text-center">
          <p className="text-white font-black text-lg mb-2">
            {t("health.weight.emptyTitle")}
          </p>
          <p className="text-slate-500 text-sm">
            {t("health.weight.emptyBody")}
          </p>
        </div>
      )}

      {state === "success" && (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-4">
            <KpiCard
              label={t("health.weight.current")}
              value={latest?.weight_kg != null ? `${latest.weight_kg} kg` : "—"}
              delta={weightDelta}
              unit="kg"
              color="#2dd4bf"
            />
            <KpiCard
              label={t("health.weight.bodyFat")}
              value={
                latest?.body_fat_pct != null ? `${latest.body_fat_pct}%` : "—"
              }
              delta={fatDelta}
              unit="%"
              color="#a78bfa"
            />
            <KpiCard
              label={t("health.weight.bmi")}
              value={bmi != null ? decimal(bmi, 1) : "—"}
              delta={bmiDelta}
              unit=""
              color="#f97316"
              subtitle={
                bmi != null
                  ? t(bmiCategoryKey(bmi))
                  : t("health.weight.addHeight")
              }
            />
            {leanMass != null && (
              <KpiCard
                label={t("health.weight.leanMass")}
                value={`${decimal(leanMass, 1)} kg`}
                delta={leanDelta}
                unit="kg"
                color="#4ade80"
              />
            )}
          </div>

          <WeightChart logs={logs} />
        </>
      )}
    </motion.section>
  );
};

export default WeightSection;
