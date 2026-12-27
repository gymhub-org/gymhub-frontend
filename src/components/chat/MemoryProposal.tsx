import React, { useState } from "react";
import { saveMemoryItem } from "../../services/chat";
import { useT } from "../../i18n/I18nContext";

export interface ProposedMemory {
  key: string;
  value: string;
}

/** A fact the assistant wants to remember; only the person can store it. */
const MemoryProposal: React.FC<{
  memory: ProposedMemory;
  onDone: (saved: boolean) => void;
}> = ({ memory, onDone }) => {
  const { t } = useT();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const accept = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await saveMemoryItem(memory.key, memory.value);
      onDone(true);
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <div className="border-l-2 border-primary pl-3 py-1 text-sm">
      <p className="text-slate-400">{t("chat.memory.proposal")}</p>
      <p className="text-white break-words">
        {memory.key}: {memory.value}
      </p>
      {failed && (
        <p role="alert" className="text-xs text-red-300 mt-1">
          {t("chat.memory.saveError")}
        </p>
      )}
      <div className="flex gap-4 mt-2 font-bold">
        <button onClick={accept} disabled={saving} className="text-primary">
          {t("chat.memory.accept")}
        </button>
        <button onClick={() => onDone(false)} className="text-slate-400">
          {t("chat.memory.reject")}
        </button>
      </div>
    </div>
  );
};

export default MemoryProposal;
