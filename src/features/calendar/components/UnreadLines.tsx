import React, { useId } from "react";
import Modal from "../../../components/ui/Modal";
import { useT } from "../../../i18n/I18nContext";
import type { UnreadLine } from "../../../services/workout";

/** The Calendar lines an import could not read, so they can be fixed there. */
const UnreadLines: React.FC<{ lines: UnreadLine[]; onClose: () => void }> = ({
  lines,
  onClose,
}) => {
  const { t } = useT();
  const titleId = useId();
  if (lines.length === 0) return null;
  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      panelClassName="bg-surface rounded-t-lg sm:rounded-lg border border-white/10 w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6"
    >
      <h2 id={titleId} className="text-lg font-bold text-white">
        {t("calendar.unread.title", { n: lines.length })}
      </h2>
      <p className="text-sm text-slate-400 mt-2">{t("calendar.unread.body")}</p>
      <ul className="divide-y divide-white/5 my-4">
        {lines.map((item, i) => (
          <li key={i} className="py-3">
            <p className="text-sm text-white font-mono break-words">
              {item.line}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {[item.title, item.date].filter(Boolean).join(" · ")}
            </p>
          </li>
        ))}
      </ul>
      <button
        onClick={onClose}
        className="w-full py-2.5 rounded-md bg-white/5 text-slate-200 font-bold text-sm hover:bg-white/10"
      >
        {t("common.close")}
      </button>
    </Modal>
  );
};

export default UnreadLines;
