import React from "react";
import { Loader2 } from "lucide-react";
import { useT } from "../../i18n/I18nContext";

interface Props {
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: string;
  confirmIcon: React.ReactNode;
  variant?: "primary" | "danger";
  isLoading: boolean;
}

const ModalActions: React.FC<Props> = ({
  onCancel,
  onConfirm,
  confirmLabel,
  confirmIcon,
  variant = "primary",
  isLoading,
}) => {
  const { t } = useT();
  const confirmCls =
    variant === "danger"
      ? "flex-1 py-3 rounded-lg bg-danger-strong text-white font-bold text-xs tracking-wide hover:bg-danger-strong transition-all flex items-center justify-center gap-2 disabled:opacity-40"
      : "flex-1 py-3 rounded-lg bg-primary-strong text-white font-bold text-xs tracking-wide shadow-xl  hover:bg-primary-strong transition-all flex items-center justify-center gap-2 disabled:opacity-40";

  return (
    <div className="flex gap-2">
      <button
        onClick={onCancel}
        disabled={isLoading}
        className="flex-1 py-3 rounded-lg bg-white/5 border border-white/10 text-slate-400 font-bold text-xs tracking-wide hover:bg-white/10 transition-all disabled:opacity-40"
      >
        {t("common.cancel")}
      </button>
      <button onClick={onConfirm} disabled={isLoading} className={confirmCls}>
        {isLoading ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          confirmIcon
        )}
        {confirmLabel}
      </button>
    </div>
  );
};

export default ModalActions;
