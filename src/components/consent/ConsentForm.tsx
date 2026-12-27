import React, { useState } from "react";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import type { MessageKey } from "../../i18n";
import { consentService, type ConsentPurpose } from "../../services/consents";

const TITLE: Record<ConsentPurpose, MessageKey> = {
  health_sync: "consent.health_sync.title",
  ai_chat: "consent.ai_chat.title",
  ai_health_data: "consent.ai_health_data.title",
};

const BODY: Record<ConsentPurpose, MessageKey[]> = {
  health_sync: [
    "consent.health_sync.imports",
    "consent.health_sync.use",
    "consent.health_sync.undo",
  ],
  ai_chat: [
    "consent.ai_chat.sent",
    "consent.ai_chat.advice",
    "consent.ai_chat.undo",
  ],
  ai_health_data: ["consent.ai_health_data.body"],
};

interface ConsentFormProps {
  purpose: ConsentPurpose;
  /** Id for the title, so a dialog can be labelled by it. */
  titleId?: string;
  onDone: () => void;
  onDecline: () => void;
}

const Checkbox: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}> = ({ checked, onChange, children }) => (
  <label className="flex items-start gap-3 text-sm text-slate-200 cursor-pointer">
    <input
      type="checkbox"
      className="mt-1 accent-primary shrink-0"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span>{children}</span>
  </label>
);

/**
 * What a purpose does, in plain words, and the explicit yes or no. Nothing is
 * ticked in advance. The assistant also asks for the age (the Gemini terms
 * require adults); no birth date is asked or stored.
 */
const ConsentForm: React.FC<ConsentFormProps> = ({
  purpose,
  titleId,
  onDone,
  onDecline,
}) => {
  const { t } = useT();
  const { addToast } = useToast();
  const [adult, setAdult] = useState(false);
  const [healthData, setHealthData] = useState(false);
  const [saving, setSaving] = useState(false);
  const isChat = purpose === "ai_chat";

  const accept = async () => {
    setSaving(true);
    try {
      // The optional one first: the chat opens as soon as `ai_chat` is granted.
      if (isChat && healthData) await consentService.grant("ai_health_data");
      await consentService.grant(purpose);
      onDone();
    } catch {
      addToast(t("consent.saveError"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-left">
      <h2 id={titleId} className="text-lg font-bold text-white">
        {t(TITLE[purpose])}
      </h2>
      {BODY[purpose].map((key) => (
        <p key={key} className="text-sm text-slate-300 leading-relaxed">
          {t(key)}
        </p>
      ))}
      <a
        href="/privacy"
        target="_blank"
        rel="noreferrer"
        className="text-sm text-primary underline self-start"
      >
        {t("consent.privacyLink")}
      </a>
      {isChat && (
        <div className="flex flex-col gap-3 border-t border-white/8 pt-4">
          <Checkbox checked={adult} onChange={setAdult}>
            {t("consent.age")}
          </Checkbox>
          <Checkbox checked={healthData} onChange={setHealthData}>
            {t("consent.ai_health_data.optional")}
            <span className="block text-xs text-slate-400 mt-1">
              {t("consent.ai_health_data.body")}
            </span>
          </Checkbox>
        </div>
      )}
      <div className="flex gap-3">
        <button
          onClick={onDecline}
          disabled={saving}
          className="flex-1 py-2.5 rounded-md bg-white/5 text-slate-300 font-bold text-sm hover:bg-white/10"
        >
          {t("consent.decline")}
        </button>
        <button
          onClick={accept}
          disabled={saving || (isChat && !adult)}
          className="flex-1 btn-primary py-2.5 rounded-md font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t("consent.accept")}
        </button>
      </div>
    </div>
  );
};

export default ConsentForm;
