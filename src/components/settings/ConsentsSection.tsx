import React, { useState } from "react";
import { useT } from "../../i18n/I18nContext";
import type { MessageKey } from "../../i18n";
import { useToast } from "../../context/ToastContext";
import {
  CONSENT_PURPOSES,
  consentService,
  type ConsentPurpose,
} from "../../services/consents";
import {
  setVideoAutoload,
  useVideoAutoload,
} from "../../services/videoPreference";
import { useConsents } from "../consent/useConsents";
import ConsentDialog from "../consent/ConsentDialog";
import ConfirmButton from "../ui/ConfirmButton";
import ErrorState from "../ui/ErrorState";
import { SkeletonBlock } from "../ui/Skeleton";

const TEXTS: Record<
  ConsentPurpose,
  { name: MessageKey; withdraw: MessageKey }
> = {
  health_sync: {
    name: "consent.health_sync.name",
    withdraw: "consent.health_sync.withdraw",
  },
  ai_chat: {
    name: "consent.ai_chat.name",
    withdraw: "consent.ai_chat.withdraw",
  },
  ai_health_data: {
    name: "consent.ai_health_data.name",
    withdraw: "consent.ai_health_data.withdraw",
  },
};

/** Every consent with its state: allow it or withdraw it. */
const ConsentsSection: React.FC = () => {
  const { t, date } = useT();
  const { addToast } = useToast();
  const { load, reload } = useConsents();
  const videos = useVideoAutoload();
  const [asking, setAsking] = useState<ConsentPurpose | null>(null);

  const withdraw = async (purpose: ConsentPurpose) => {
    try {
      await consentService.withdraw(purpose);
      return true;
    } catch {
      addToast(t("consent.withdrawError"), "error");
      return false;
    }
  };

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      <h2 className="text-sm font-bold text-white">{t("consent.section")}</h2>

      {load.state === "loading" && (
        <div aria-busy="true">
          <SkeletonBlock className="h-24" />
        </div>
      )}

      {load.state === "error" && (
        <ErrorState
          variant="inline"
          title={t("consent.loadError")}
          onRetry={reload}
        />
      )}

      {load.state === "ready" && (
        <ul className="divide-y divide-white/5">
          {CONSENT_PURPOSES.map((purpose) => {
            const consent = load.consents.find((c) => c.purpose === purpose);
            if (!consent) return null;
            return (
              <li
                key={purpose}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm text-white">{t(TEXTS[purpose].name)}</p>
                  <p className="text-xs text-subtle">
                    {consent.granted && consent.granted_at
                      ? t("consent.allowedOn", {
                          date: date(new Date(consent.granted_at), "PP"),
                        })
                      : t("consent.notAllowed")}
                  </p>
                </div>
                {consent.granted ? (
                  <ConfirmButton
                    popover
                    message={t(TEXTS[purpose].withdraw)}
                    onConfirm={() => withdraw(purpose)}
                    triggerLabel={t("consent.withdraw")}
                    triggerClassName="px-3 py-2 rounded-md bg-white/5 text-slate-300 text-xs font-bold hover:bg-white/10"
                  >
                    {t("consent.withdraw")}
                  </ConfirmButton>
                ) : (
                  <button
                    onClick={() => setAsking(purpose)}
                    className="px-3 py-2 rounded-md bg-accent-strong text-white text-xs font-bold hover:bg-accent-strong"
                  >
                    {t("consent.accept")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* This one lives in the browser, so it works without the server. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-3">
        <div>
          <p className="text-sm text-white">{t("consent.videos.name")}</p>
          <p className="text-xs text-slate-400">{t("consent.videos.body")}</p>
        </div>
        <button
          onClick={() => setVideoAutoload(!videos)}
          aria-label={t(
            videos ? "consent.videos.withdraw" : "consent.videos.allow",
          )}
          className="px-3 py-2 rounded-md bg-white/5 text-slate-300 text-xs font-bold hover:bg-white/10"
        >
          {t(videos ? "consent.withdraw" : "consent.accept")}
        </button>
      </div>

      {asking && (
        <ConsentDialog
          purpose={asking}
          onDone={() => setAsking(null)}
          onClose={() => setAsking(null)}
        />
      )}
    </section>
  );
};

export default ConsentsSection;
