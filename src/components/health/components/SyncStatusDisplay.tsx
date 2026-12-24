import React from "react";
import type { SyncStatus } from "../../../services/health";
import { useT } from "../../../i18n/I18nContext";

interface Props {
  autoSyncing: boolean;
  syncStatus: SyncStatus | null;
}

const SyncStatusDisplay: React.FC<Props> = ({ autoSyncing, syncStatus }) => {
  const { t } = useT();
  if (!syncStatus) return null;

  return (
    <p className="text-[10px] text-slate-600 mt-1">
      {autoSyncing ? (
        <span className="text-primary/60 animate-pulse">
          {t("health.sync.updating")}
        </span>
      ) : syncStatus.has_data ? (
        t("health.sync.last", {
          sleep: syncStatus.last_sleep_date ?? "—",
          activity: syncStatus.last_daily_date ?? "—",
        })
      ) : (
        t("health.sync.noData")
      )}
    </p>
  );
};

export default SyncStatusDisplay;
