import React from "react";
import { TrendingUp } from "lucide-react";
import { Workout } from "../../services/workout";
import { useT } from "../../i18n/I18nContext";

type HealthActivityData = NonNullable<Workout["health_data"]>;

const HealthZonesBar: React.FC<{ data: HealthActivityData }> = ({
  data: f,
}) => {
  const { t } = useT();
  const totalAzm = f.azm_fat_burn + f.azm_cardio + f.azm_peak;
  if (totalAzm <= 0) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 mb-1">
        <TrendingUp size={11} className="text-slate-500" />
        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
          {t("workouts.zones", { total: totalAzm })}
        </span>
      </div>
      <div className="flex rounded-full overflow-hidden h-2 gap-0.5">
        {f.azm_fat_burn > 0 && (
          <div
            className="bg-yellow-400/70 rounded-full"
            style={{ flex: f.azm_fat_burn }}
            title={t("workouts.zoneFatBurnTitle", { min: f.azm_fat_burn })}
          />
        )}
        {f.azm_cardio > 0 && (
          <div
            className="bg-orange-400/80 rounded-full"
            style={{ flex: f.azm_cardio }}
            title={t("workouts.zoneCardioTitle", { min: f.azm_cardio })}
          />
        )}
        {f.azm_peak > 0 && (
          <div
            className="bg-red-500 rounded-full"
            style={{ flex: f.azm_peak }}
            title={t("workouts.zonePeakTitle", { min: f.azm_peak })}
          />
        )}
      </div>
      <div className="flex gap-3">
        {f.azm_fat_burn > 0 && (
          <span className="text-[9px] text-yellow-400/70 font-bold">
            {t("workouts.zoneFat", { min: f.azm_fat_burn })}
          </span>
        )}
        {f.azm_cardio > 0 && (
          <span className="text-[9px] text-orange-400/80 font-bold">
            {t("workouts.zoneCardio", { min: f.azm_cardio })}
          </span>
        )}
        {f.azm_peak > 0 && (
          <span className="text-[9px] text-red-400 font-bold">
            {t("workouts.zonePeak", { min: f.azm_peak })}
          </span>
        )}
      </div>
    </div>
  );
};

export default HealthZonesBar;
