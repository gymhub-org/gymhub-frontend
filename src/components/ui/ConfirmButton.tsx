import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  /** Accessible name of an icon-only trigger. */
  triggerLabel?: string;
  /**
   * Ask in a small floating card under the trigger instead of replacing it,
   * for triggers that live in a tight toolbar.
   */
  popover?: boolean;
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
  triggerLabel,
  popover = false,
}) => {
  const { t } = useT();
  const [asking, setAsking] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const trigger = (
    <button
      onClick={() => setAsking((v) => (popover ? !v : true))}
      aria-label={triggerLabel}
      title={triggerLabel}
      aria-expanded={popover ? asking : undefined}
      className={triggerClassName}
    >
      {children}
    </button>
  );

  if (!asking) {
    return popover ? (
      <span ref={anchorRef} className="inline-flex">
        {trigger}
      </span>
    ) : (
      trigger
    );
  }

  // Portal + fixed: the popover must not be clipped by an `overflow-hidden`
  // ancestor (the chat memory list).
  const popoverPosition = (): React.CSSProperties => {
    const r = anchorRef.current?.getBoundingClientRect();
    if (!r) return {};
    return {
      top: r.bottom + 8,
      left: Math.max(8, Math.min(r.right - 224, window.innerWidth - 232)),
    };
  };

  const question = (
    <div
      className={
        popover ? "fixed w-56 glass-card p-3 space-y-2 z-[150]" : "space-y-2"
      }
      style={popover ? popoverPosition() : undefined}
      role={popover ? "alertdialog" : undefined}
      aria-label={popover ? message : undefined}
    >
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

  return popover ? (
    <span ref={anchorRef} className="inline-flex">
      {trigger}
      {createPortal(question, document.body)}
    </span>
  ) : (
    question
  );
};

export default ConfirmButton;
