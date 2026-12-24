import React from "react";
import { Timer, Flame, Heart, MapPin } from "lucide-react";
import { Workout } from "../../services/workout";
import { fmtDuration } from "../calendar/helpers";
import { useT } from "../../i18n/I18nContext";

type HealthActivityData = NonNullable<Workout["health_data"]>;

const HealthMetricsGrid: React.FC<{ data: HealthActivityData }> = ({
  data: f,
}) => {
  const { t, decimal } = useT();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {f.duration_ms > 0 && (
        <div className="flex items-center gap-2 bg-black/20 rounded-xl px-3 py-2">
          <Timer size={13} className="text-slate-400 shrink-0" />
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              {t("workouts.metric.duration")}
            </p>
            <p className="text-sm font-black text-white tabular-nums">
              {fmtDuration(f.duration_ms)}
            </p>
          </div>
        </div>
      )}
      {f.calories > 0 && (
        <div className="flex items-center gap-2 bg-black/20 rounded-xl px-3 py-2">
          <Flame size={13} className="text-orange-400 shrink-0" />
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              {t("workouts.metric.calories")}
            </p>
            <p className="text-sm font-black text-orange-400 tabular-nums">
              {f.calories}
            </p>
          </div>
        </div>
      )}
      {f.heart_rate_avg > 0 && (
        <div className="flex items-center gap-2 bg-black/20 rounded-xl px-3 py-2">
          <Heart size={13} className="text-red-400 shrink-0" />
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              {t("workouts.metric.avgHr")}
            </p>
            <p className="text-sm font-black text-red-400 tabular-nums">
              {f.heart_rate_avg} bpm
            </p>
          </div>
        </div>
      )}
      {f.distance_km > 0 && (
        <div className="flex items-center gap-2 bg-black/20 rounded-xl px-3 py-2">
          <MapPin size={13} className="text-blue-400 shrink-0" />
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              {t("workouts.metric.distance")}
            </p>
            <p className="text-sm font-black text-blue-400 tabular-nums">
              {decimal(f.distance_km, 1)} km
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
export default HealthMetricsGrid;
