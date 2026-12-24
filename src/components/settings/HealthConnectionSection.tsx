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
import { SkeletonBlock } from "../ui/Skeleton";
import { useT } from "../../i18n/I18nContext";

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; status: HealthConnectionStatus };

const primaryBtn =
  "w-full flex items-center justify-center gap-2 bg-accent text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-accent/90 transition-all disabled:opacity-40";

const HealthConnectionSection: React.FC = () => {
  const { t } = useT();
  const { refreshUser } = useAuth();
  const { addToast } = useToast();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [busy, setBusy] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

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
  const handleConnect = async () => {
    setBusy(true);
    try {
      const { url } = await healthConnectionService.getAuthUrl();
      window.location.href = url;
    } catch {
      addToast(t("settings.healthConn.connectError"), "error");
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await healthConnectionService.disconnect();
      await Promise.all([refreshUser(), fetchStatus()]);
      setConfirmDisconnect(false);
      addToast(t("settings.healthConn.disconnected"), "success");
    } catch {
      addToast(t("settings.healthConn.disconnectError"), "error");
    } finally {
      setBusy(false);
    }
  };

  const status = load.state === "ready" ? load.status : null;
  const connected = !!status?.connected;
  const needsScopes = connected && status.missing_scopes.length > 0;

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-accent/10 text-accent rounded-xl flex items-center justify-center border border-accent/20 shrink-0">
          <Watch size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-black text-white uppercase tracking-tighter">
            Google Health
          </h3>
          <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
            {t("settings.healthConn.subtitle")}
          </p>
        </div>
        {connected && !needsScopes && (
          <span className="ml-auto flex items-center gap-1.5 text-[9px] font-black text-accent uppercase tracking-widest shrink-0">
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
          <p className="text-[10px] font-bold text-danger uppercase tracking-wider flex items-center gap-2">
            <AlertCircle size={13} />
            {t("settings.healthConn.checkError")}
          </p>
          <button
            onClick={fetchStatus}
            className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all"
          >
            <RefreshCw size={13} />
            {t("common.retry")}
          </button>
        </div>
      )}

      {status && !connected && (
        <>
          <div className="w-full py-4 px-3 text-center bg-white/[0.01] rounded-xl border border-dashed border-white/5">
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.15em]">
              {status.reconnect_required
                ? t("settings.healthConn.reconnectTitle")
                : t("settings.healthConn.none")}
            </p>
            {status.reconnect_required && (
              <p className="text-[10px] text-slate-500 mt-2 normal-case tracking-normal">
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
          <div className="w-full p-3 bg-accent/5 rounded-xl border border-accent/10 flex items-center gap-3">
            <div className="w-8 h-8 bg-accent/20 text-accent rounded-lg flex items-center justify-center shrink-0">
              {needsScopes ? (
                <AlertCircle size={16} />
              ) : (
                <CheckCircle2 size={16} />
              )}
            </div>
            <div>
              <p className="text-xs font-black text-white">
                {needsScopes
                  ? t("settings.healthConn.incomplete")
                  : t("settings.healthConn.connected")}
              </p>
              <p className="text-[9px] text-accent font-bold uppercase tracking-widest">
                {needsScopes
                  ? t("settings.healthConn.missingPerms")
                  : t("settings.healthConn.syncActive")}
              </p>
            </div>
          </div>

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
            <p className="text-[10px] text-slate-500 leading-snug">
              {t("settings.healthConn.noLocation")}{" "}
              <button
                onClick={handleConnect}
                disabled={busy}
                className="text-accent font-bold underline disabled:opacity-40"
              >
                {t("settings.healthConn.grant")}
              </button>
            </p>
          )}

          {confirmDisconnect ? (
            <div className="space-y-2">
              <p className="text-[10px] font-black text-danger text-center uppercase tracking-wider">
                {t("settings.healthConn.confirmDisconnect")}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmDisconnect(false)}
                  disabled={busy}
                  className="flex-1 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                  {t("common.cancel")}
                </button>
                <button
                  onClick={handleDisconnect}
                  disabled={busy}
                  className="flex-1 py-2 rounded-xl bg-danger text-white font-black text-[10px] uppercase tracking-widest hover:bg-danger/90 transition-all disabled:opacity-40"
                >
                  {t("common.confirm")}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDisconnect(true)}
              className="w-full flex items-center justify-center gap-2 bg-danger/10 text-danger border border-danger/20 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-danger hover:text-white transition-all"
            >
              <Trash2 size={13} />
              {t("settings.healthConn.unlink")}
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default HealthConnectionSection;
