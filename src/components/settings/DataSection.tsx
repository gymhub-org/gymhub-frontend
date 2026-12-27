import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useT } from "../../i18n/I18nContext";
import type { MessageKey } from "../../i18n";
import { accountService } from "../../services/account";
import ConfirmButton from "../ui/ConfirmButton";
import DeleteAccountDialog from "./DeleteAccountDialog";
import { leaveSession } from "./leaveSession";

const rowButton =
  "px-3 py-2 rounded-md bg-white/5 text-slate-200 text-xs font-bold hover:bg-white/10 disabled:opacity-40";
const dangerButton =
  "px-3 py-2 rounded-md bg-danger/10 text-red-300 border border-danger/20 text-xs font-bold hover:bg-danger hover:text-white disabled:opacity-40";

/** The rights over personal data, usable without writing an email. */
const DataSection: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /** Runs one action: busy while it lasts, and its failure is reported. */
  const run = async (action: () => Promise<void>, error: MessageKey) => {
    setBusy(true);
    try {
      await action();
      return true;
    } catch {
      addToast(t(error), "error");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const download = () =>
    run(async () => {
      const url = URL.createObjectURL(await accountService.exportData());
      const link = document.createElement("a");
      link.href = url;
      link.download = "gymhub-export.json";
      link.click();
      URL.revokeObjectURL(url);
    }, "data.export.error");

  const disconnected = async (
    result: { revoked_at_google?: boolean },
    done: MessageKey,
  ) => {
    await refreshUser();
    addToast(t(done), "success");
    if (result.revoked_at_google === false)
      addToast(t("data.stillListed"), "info", 10000);
  };

  return (
    <section className="glass-card p-5 flex flex-col gap-4">
      <h2 className="text-sm font-bold text-white">{t("data.title")}</h2>
      <ul className="divide-y divide-white/5">
        <Row text={t("data.export.text")}>
          <button onClick={download} disabled={busy} className={rowButton}>
            {t("data.export.action")}
          </button>
        </Row>
        {user?.has_calendar && (
          <Row text={t("data.calendar.text")}>
            <ConfirmButton
              popover
              busy={busy}
              message={t("data.calendar.confirm")}
              onConfirm={() =>
                run(
                  async () =>
                    disconnected(
                      await accountService.disconnectCalendar(),
                      "data.calendar.done",
                    ),
                  "data.calendar.error",
                )
              }
              triggerClassName={rowButton}
            >
              {t("data.calendar.action")}
            </ConfirmButton>
          </Row>
        )}
        <Row text={t("data.health.text")}>
          <ConfirmButton
            popover
            busy={busy}
            message={t("data.health.confirm")}
            onConfirm={() =>
              run(
                async () =>
                  disconnected(
                    await accountService.deleteHealthData(),
                    "data.health.done",
                  ),
                "data.health.error",
              )
            }
            triggerClassName={dangerButton}
          >
            {t("data.health.action")}
          </ConfirmButton>
        </Row>
        <Row text={t("data.sessions.text")}>
          <ConfirmButton
            popover
            busy={busy}
            message={t("data.sessions.confirm")}
            onConfirm={() =>
              run(async () => {
                await accountService.logoutEverywhere();
                leaveSession();
              }, "data.sessions.error")
            }
            triggerClassName={rowButton}
          >
            {t("data.sessions.action")}
          </ConfirmButton>
        </Row>
        <Row text={t("data.delete.text")}>
          <button onClick={() => setDeleting(true)} className={dangerButton}>
            {t("data.delete.action")}
          </button>
        </Row>
      </ul>
      {deleting && (
        <DeleteAccountDialog
          hasCalendar={!!user?.has_calendar}
          onExport={download}
          exporting={busy}
          onClose={() => setDeleting(false)}
        />
      )}
    </section>
  );
};

const Row: React.FC<{ text: string; children: React.ReactNode }> = ({
  text,
  children,
}) => (
  <li className="flex flex-wrap items-center justify-between gap-3 py-3">
    <p className="text-sm text-slate-300 flex-1 min-w-[12rem]">{text}</p>
    {children}
  </li>
);

export default DataSection;
