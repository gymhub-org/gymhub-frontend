import React, { useId, useState } from "react";
import Modal from "../ui/Modal";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import { accountService } from "../../services/account";
import { leaveSession } from "./leaveSession";

interface Props {
  hasCalendar: boolean;
  onExport: () => void;
  exporting: boolean;
  onClose: () => void;
}

/** Says what goes and what stays, and asks for a typed word before deleting. */
const DeleteAccountDialog: React.FC<Props> = ({
  hasCalendar,
  onExport,
  exporting,
  onClose,
}) => {
  const { t } = useT();
  const { addToast } = useToast();
  const titleId = useId();
  const [typed, setTyped] = useState("");
  const [deleteEvents, setDeleteEvents] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Set once the account is gone but some events stayed in the calendar.
  const [leftEvents, setLeftEvents] = useState(0);
  const word = t("data.delete.word");

  const remove = async () => {
    setDeleting(true);
    try {
      const result = await accountService.deleteAccount(deleteEvents);
      const left = deleteEvents
        ? (result.calendar_events?.not_deleted ?? 0)
        : 0;
      if (left > 0) setLeftEvents(left);
      else leaveSession();
    } catch {
      addToast(t("data.delete.error"), "error");
      setDeleting(false);
    }
  };

  return (
    <Modal
      onClose={leftEvents ? leaveSession : onClose}
      labelledBy={titleId}
      panelClassName="glass-card w-full max-w-md max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
    >
      <h2 id={titleId} className="text-lg font-bold text-white">
        {t("data.delete.title")}
      </h2>
      {leftEvents ? (
        <>
          <p className="text-sm text-slate-300">
            {t("data.delete.left", { count: leftEvents })}
          </p>
          <button
            onClick={leaveSession}
            className="btn-primary py-2.5 rounded-md font-bold text-sm"
          >
            {t("data.delete.leave")}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t("data.delete.goes")}
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t("data.delete.stays")}
          </p>
          <button
            onClick={onExport}
            disabled={exporting}
            className="self-start text-sm text-primary underline disabled:opacity-40"
          >
            {t("data.delete.exportFirst")}
          </button>
          {hasCalendar && (
            <label className="flex items-start gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                className="mt-1 accent-primary"
                checked={deleteEvents}
                onChange={(e) => setDeleteEvents(e.target.checked)}
              />
              <span>{t("data.delete.events")}</span>
            </label>
          )}
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            {t("data.delete.type", { word })}
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="input-field py-2 px-3 text-sm"
            />
          </label>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={deleting}
              className="flex-1 py-2.5 rounded-md bg-white/5 text-slate-300 font-bold text-sm"
            >
              {t("common.cancel")}
            </button>
            <button
              onClick={remove}
              disabled={deleting || typed.trim() !== word}
              className="flex-1 py-2.5 rounded-md bg-danger-strong text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {t("data.delete.confirm")}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
};

export default DeleteAccountDialog;
