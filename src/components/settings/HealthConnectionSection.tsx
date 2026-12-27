import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Trash2,
  Watch,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  healthConnectionService,
  type HealthConnectionStatus,
} from "../../services/healthConnection";
import ConfirmButton from "../ui/ConfirmButton";
import { SkeletonBlock } from "../ui/Skeleton";
import { useT } from "../../i18n/I18nContext";
import { useConsents } from "../consent/useConsents";
import ConsentDialog from "../consent/ConsentDialog";

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; status: HealthConnectionStatus };

const primaryBtn =
  "w-full flex items-center justify-center gap-2 bg-accent-strong text-white py-2.5 rounded-md font-bold text-xs tracking-wide hover:bg-accent-strong transition-all disabled:opacity-40";

const HealthConnectionSection: React.FC = () => {
  const { t } = useT();
  const { refreshUser } = useAuth();
  const { addToast } = useToast();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [busy, setBusy] = useState(false);
  const consents = useConsents();
  // "connect" continues to Google after the yes; "allow" only records it.
  const [asking, setAsking] = useState<"connect" | "allow" | null>(null);

  const fetchStatus = useCallback(async () => {
    setLoad({ state: "loading" });
    try {
      setLoad({
        state: "ready",
        status: await healthConnectionService.getStatus(),
      });
    } catch {
      setLoad({ state: "error" });
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  // Connect, reconnect and "grant missing scopes" all start the same consent flow.
  const startGoogleFlow = async () => {
    setBusy(true);
    try {
      const { url } = await healthConnectionService.getAuthUrl();
      window.location.href = url;
    } catch {
      addToast(t("settings.healthConn.connectError"), "error");
      setBusy(false);
    }
  };

  const handleConnect = () => {
    if (consents.isGranted("health_sync")) startGoogleFlow();
    else setAsking("connect");
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await healthConnectionService.disconnect();
      await Promise.all([refreshUser(), fetchStatus()]);
      addToast(t("settings.healthConn.disconnected"), "success");
      return true;
    } catch {
      addToast(t("settings.healthConn.disconnectError"), "error");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const status = load.state === "ready" ? load.status : null;
  const connected = !!status?.connected;
  const needsScopes = connected && status.missing_scopes.length > 0;
  // People who connected before consent existed are asked here.
  const needsConsent =
    connected &&
    consents.load.state === "ready" &&
    !consents.isGranted("health_sync");

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-accent/10 text-blue-300 rounded-md flex items-center justify-center border border-accent/20 shrink-0">
          <Watch size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white tracking-tighter">
            Google Health
          </h3>
          <p className="text-xs text-subtle leading-snug mt-0.5">
            {t("settings.healthConn.subtitle")}
          </p>
        </div>
        {connected && !needsScopes && (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-blue-400 tracking-wide shrink-0">
            <CheckCircle2 size={11} />
            {t("settings.healthConn.active")}
          </span>
        )}
      </div>

      {load.state === "loading" && (
        <div aria-busy="true">
          <SkeletonBlock className="h-16" />
        </div>
      )}

      {load.state === "error" && (
        <div role="alert" className="flex flex-col gap-3">
          <p className="text-xs font-bold text-danger tracking-wide flex items-center gap-2">
            <AlertCircle size={13} />
            {t("settings.healthConn.checkError")}
          </p>
          <button
            onClick={fetchStatus}
            className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-md font-bold text-xs tracking-wide transition-all"
          >
            <RefreshCw size={13} />
            {t("common.retry")}
          </button>
        </div>
      )}

      {status && !connected && (
        <>
          <div className="w-full py-4 px-3 text-center bg-white/[0.01] rounded-md border border-dashed border-white/5">
            <p className="text-xs font-bold text-subtle tracking-wide">
              {status.reconnect_required
                ? t("settings.healthConn.reconnectTitle")
                : t("settings.healthConn.none")}
            </p>
            {status.reconnect_required && (
              <p className="text-xs text-subtle mt-2 normal-case tracking-normal">
                {t("settings.healthConn.reconnectBody")}
              </p>
            )}
          </div>
          <button
            onClick={handleConnect}
            disabled={busy}
            className={primaryBtn}
          >
            {status.reconnect_required
              ? t("settings.healthConn.reconnect")
              : t("settings.healthConn.link")}
            <ExternalLink size={13} />
          </button>
        </>
      )}

      {status && connected && (
        <>
          <div className="w-full p-3 bg-accent/5 rounded-md border border-accent/10 flex items-center gap-3">
            <div className="w-8 h-8 bg-accent/20 text-blue-300 rounded-md flex items-center justify-center shrink-0">
              {needsScopes ? (
                <AlertCircle size={16} />
              ) : (
                <CheckCircle2 size={16} />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                {needsScopes
                  ? t("settings.healthConn.incomplete")
                  : t("settings.healthConn.connected")}
              </p>
              <p className="text-xs text-blue-400 font-bold tracking-wide">
                {needsScopes
                  ? t("settings.healthConn.missingPerms")
                  : t("settings.healthConn.syncActive")}
              </p>
            </div>
          </div>

          {needsConsent && (
            <>
              <p className="text-xs text-slate-300 leading-snug">
                {t("consent.health_sync.paused")}
              </p>
              <button onClick={() => setAsking("allow")} className={primaryBtn}>
                {t("consent.review")}
              </button>
            </>
          )}

          {needsScopes && (
            <button
              onClick={handleConnect}
              disabled={busy}
              className={primaryBtn}
            >
              {t("settings.healthConn.grantPerms")}
              <ExternalLink size={13} />
            </button>
          )}

          {!needsScopes && !status.has_location_scope && (
            <p className="text-xs text-subtle leading-snug">
              {t("settings.healthConn.noLocation")}{" "}
              <button
                onClick={handleConnect}
                disabled={busy}
                className="text-blue-400 font-bold underline disabled:opacity-40"
              >
                {t("settings.healthConn.grant")}
              </button>
            </p>
          )}

          <ConfirmButton
            message={t("settings.healthConn.confirmDisconnect")}
            onConfirm={handleDisconnect}
            busy={busy}
            triggerClassName="w-full flex items-center justify-center gap-2 bg-danger/10 text-red-300 border border-danger/20 py-2.5 rounded-md font-bold text-xs tracking-wide hover:bg-danger hover:text-white transition-all"
          >
            <Trash2 size={13} />
            {t("settings.healthConn.unlink")}
          </ConfirmButton>
        </>
      )}

      {asking && (
        <ConsentDialog
          purpose="health_sync"
          onClose={() => setAsking(null)}
          onDone={() => {
            setAsking(null);
            if (asking === "connect") startGoogleFlow();
          }}
        />
      )}
    </section>
  );
};

export default HealthConnectionSection;
