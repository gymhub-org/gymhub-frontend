import React, { useState } from "react";
import { useT } from "../../i18n/I18nContext";

interface ConfirmButtonProps {
  /** Content of the trigger button (usually an icon and a label). */
  children: React.ReactNode;
  /** Question shown once the trigger is pressed. */
  message: string;
  /** Resolve `false` to keep the question open (e.g. the action failed). */
  onConfirm: () => void | boolean | Promise<void | boolean>;
  /** Disables both choices while the action runs. */
  busy?: boolean;
  /** Classes of the trigger button; the confirmation row is fixed. */
  triggerClassName: string;
}

/**
 * A destructive action that needs a second press: the trigger turns into
 * "message — Cancel / Confirm", and only Confirm runs `onConfirm`.
 */
const ConfirmButton: React.FC<ConfirmButtonProps> = ({
  children,
  message,
  onConfirm,
  busy = false,
  triggerClassName,
}) => {
  const { t } = useT();
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} className={triggerClassName}>
        {children}
      </button>
    );
  }
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-black text-danger text-center uppercase tracking-wider">
        {message}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => setAsking(false)}
          disabled={busy}
          className="flex-1 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
        >
          {t("common.cancel")}
        </button>
        <button
          onClick={async () => {
            if ((await onConfirm()) !== false) setAsking(false);
          }}
          disabled={busy}
          className="flex-1 py-2 rounded-xl bg-danger text-white font-black text-[10px] uppercase tracking-widest hover:bg-danger/90 transition-all disabled:opacity-40"
        >
          {t("common.confirm")}
        </button>
      </div>
    </div>
  );
};

export default ConfirmButton;
