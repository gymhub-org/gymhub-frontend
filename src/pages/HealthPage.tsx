import React, { useMemo, useState } from "react";
import Reveal from "../components/ui/Reveal";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PeriodSelector from "../components/ui/PeriodSelector";
import { PERIOD_OPTIONS } from "../constants/periods";
import HealthKpiCards from "../components/health/HealthKpiCards";
import ActivityCharts from "../components/health/ActivityCharts";
import SleepCharts from "../components/health/SleepCharts";
import WeightSection from "../components/health/WeightSection";
import { useHealthData } from "../components/health/hooks/useHealthData";
import { Link } from "react-router-dom";
import { useConsents } from "../components/consent/useConsents";
import { isConsentRequired } from "../services/consents";
import NotConnectedState from "../components/health/components/NotConnectedState";
import SyncStatusDisplay from "../components/health/components/SyncStatusDisplay";
import ErrorState from "../components/ui/ErrorState";
import { useToast } from "../context/ToastContext";
import { getHealthConnectionState } from "../utils/healthConnection";
import { useT } from "../i18n/I18nContext";

const HealthPage: React.FC = () => {
  const { t } = useT();
  const { user } = useAuth();
  const { addToast } = useToast();
  const connectionState = getHealthConnectionState(user);
  const hasHealthProvider = connectionState === "connected";
  const [manualSyncing, setManualSyncing] = useState(false);

  const {
    days,
    setDays,
    allSleep,
    allDaily,
    syncStatus,
    loading,
    error,
    reload,
    autoSyncing,
    syncData,
  } = useHealthData(hasHealthProvider);

  const consents = useConsents(hasHealthProvider);
  const syncPaused =
    consents.load.state === "ready" && !consents.isGranted("health_sync");

  const handleManualSync = async () => {
    setManualSyncing(true);
    try {
      await syncData();
      addToast(t("health.page.synced"), "success");
    } catch (syncError) {
      addToast(
        t(
          isConsentRequired(syncError, "health_sync")
            ? "consent.health_sync.paused"
            : "health.page.syncError",
        ),
        "error",
      );
    } finally {
      setManualSyncing(false);
    }
  };

  // Split into current and previous periods for KPI comparison
  const { currentSleep, prevSleep, currentDaily, prevDaily } = useMemo(() => {
    const d = Number(days);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - d);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return {
      currentSleep: allSleep.filter((s) => s.date >= cutoffStr),
      prevSleep: allSleep.filter((s) => s.date < cutoffStr),
      currentDaily: allDaily.filter((dh) => dh.date >= cutoffStr),
      prevDaily: allDaily.filter((dh) => dh.date < cutoffStr),
    };
  }, [allSleep, allDaily, days]);

  if (!hasHealthProvider) {
    return (
      <NotConnectedState
        reconnectRequired={connectionState === "reconnect_required"}
      />
    );
  }

  const hasData = currentSleep.length > 0 || currentDaily.length > 0;

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tight">
            {t("health.page.title")}
          </h2>
          <p className="text-subtle font-bold text-xs tracking-wide mt-2">
            {t("health.page.subtitle")}
          </p>
          <SyncStatusDisplay
            autoSyncing={autoSyncing}
            syncStatus={syncStatus}
          />
        </div>
        <div className="flex items-center gap-3">
          <PeriodSelector
            options={PERIOD_OPTIONS}
            value={days}
            onChange={setDays}
          />
        </div>
      </div>

      {syncPaused && (
        <p className="text-sm text-slate-300">
          {t("consent.health_sync.paused")}{" "}
          <Link to="/settings" className="text-primary font-bold underline">
            {t("consent.review")}
          </Link>
        </p>
      )}

      <Reveal loading={loading}>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="glass-card h-16 animate-pulse rounded-lg"
              />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            message={t("health.page.loadError")}
            onRetry={reload}
            retrying={loading}
          />
        ) : !hasData ? (
          <div className="glass-card p-10 text-center">
            <p className="text-white font-bold text-lg mb-2">
              {t("health.page.empty")}
            </p>
            <p className="text-subtle text-sm mb-6">
              {!syncStatus?.has_data
                ? t("health.page.importHistory")
                : t("health.page.widen")}
            </p>
            {!syncStatus?.has_data && (
              <button
                onClick={handleManualSync}
                disabled={manualSyncing || autoSyncing}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-strong hover:bg-primary-strong disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md font-bold transition-colors"
              >
                <RefreshCw
                  size={16}
                  className={manualSyncing ? "animate-spin" : ""}
                />
                {manualSyncing
                  ? t("health.page.syncing")
                  : t("health.page.syncNow")}
              </button>
            )}
          </div>
        ) : (
          <>
            <HealthKpiCards
              currentDaily={currentDaily}
              prevDaily={prevDaily}
              currentSleep={currentSleep}
              prevSleep={prevSleep}
            />

            <ActivityCharts data={currentDaily} />

            <SleepCharts data={currentSleep} />

            <WeightSection />
          </>
        )}
      </Reveal>
    </div>
  );
};

export default HealthPage;
