import React, { useId, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import { consentService, type ConsentPurpose } from "../../services/consents";
import { setVideoAutoload } from "../../services/videoPreference";
import Modal from "../ui/Modal";
import Checkbox from "./Checkbox";
import { useConsents } from "./useConsents";

const seenKey = (userId: string) => `gymhub.welcome-seen:${userId}`;

/**
 * Every optional permission on one screen, the first time someone enters.
 * Nothing is ticked and everything can be skipped: each one is its own yes, not
 * part of accepting the terms. Whoever skips one is asked again where it is
 * used.
 */
const Screen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useT();
  const { addToast } = useToast();
  const titleId = useId();
  const [health, setHealth] = useState(false);
  const [chat, setChat] = useState(false);
  const [adult, setAdult] = useState(false);
  const [healthData, setHealthData] = useState(false);
  const [videos, setVideos] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const wanted: ConsentPurpose[] = [];
    if (health) wanted.push("health_sync");
    if (chat && healthData) wanted.push("ai_health_data");
    if (chat) wanted.push("ai_chat");
    setSaving(true);
    try {
      for (const purpose of wanted) await consentService.grant(purpose);
      if (videos) setVideoAutoload(true);
      onClose();
    } catch {
      addToast(t("consent.saveError"), "error");
      setSaving(false);
    }
  };

  const detail = "block text-xs text-slate-400 mt-1 leading-relaxed";

  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      panelClassName="w-full max-w-md max-h-[90vh] overflow-y-auto p-6 bg-background border border-white/10 rounded-lg"
    >
      <div className="flex flex-col gap-4 text-left">
        <h2 id={titleId} className="text-lg font-bold text-white">
          {t("consent.welcome.title")}
        </h2>
        <p className="text-sm text-slate-300">{t("consent.welcome.intro")}</p>

        <Checkbox checked={health} onChange={setHealth}>
          {t("consent.health_sync.name")}
          <span className={detail}>
            {t("consent.health_sync.imports")} {t("consent.health_sync.use")}
          </span>
        </Checkbox>
        <Checkbox checked={chat} onChange={setChat}>
          {t("consent.ai_chat.name")}
          <span className={detail}>
            {t("consent.ai_chat.sent")} {t("consent.ai_chat.advice")}
          </span>
        </Checkbox>
        <div className="flex flex-col gap-3 pl-7">
          {chat && (
            <Checkbox checked={adult} onChange={setAdult}>
              {t("consent.age")}
            </Checkbox>
          )}
          <Checkbox
            checked={chat && healthData}
            onChange={setHealthData}
            disabled={!chat}
          >
            {t("consent.ai_health_data.name")}
            <span className={detail}>{t("consent.ai_health_data.body")}</span>
          </Checkbox>
        </div>
        <Checkbox checked={videos} onChange={setVideos}>
          {t("consent.videos.name")}
          <span className={detail}>{t("consent.videos.body")}</span>
        </Checkbox>

        <a
          href="/privacy"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-primary underline self-start"
        >
          {t("consent.privacyLink")}
        </a>
        <button
          onClick={save}
          disabled={saving || (chat && !adult)}
          className="btn-primary py-2.5 rounded-md font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t("consent.welcome.continue")}
        </button>
      </div>
    </Modal>
  );
};

/** `after` is what may only appear once this screen is out of the way. */
const WelcomeConsent: React.FC<{ after?: React.ReactNode }> = ({ after }) => {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const [seen, setSeen] = useState(
    () => localStorage.getItem(seenKey(userId)) === "1",
  );
  const { load } = useConsents(!seen);

  // Anyone with a decision on record has been asked before. A failed load shows
  // nothing: each feature still asks on its own.
  const undecided =
    load.state === "ready" &&
    load.consents.every((c) => !c.granted_at && !c.withdrawn_at);
  if (!seen && load.state === "loading") return null;
  if (seen || !undecided) return <>{after}</>;

  return (
    <Screen
      onClose={() => {
        localStorage.setItem(seenKey(userId), "1");
        setSeen(true);
      }}
    />
  );
};

export default WelcomeConsent;
