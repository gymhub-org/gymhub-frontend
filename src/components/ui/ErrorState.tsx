import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useT } from "../../i18n/I18nContext";

interface ErrorStateProps {
  /** Headline shown to the user. */
  title?: string;
  /** Supporting explanation under the headline. */
  message?: string;
  /** Called when the user presses the retry button. */
  onRetry: () => void;
  /** When true, the retry button shows a spinner and is disabled. */
  retrying?: boolean;
}

/**
 * Shared error state for data-loading views. Renders a clear failure message
 * and a prominent call-to-action retry button, so a backend failure is never
 * confused with an empty result. Part of the mandatory 4-state lifecycle
 * (loading / success / empty / error).
 */
const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  onRetry,
  retrying = false,
}) => {
  const { t } = useT();
  return (
    <div className="glass-card p-10 text-center flex flex-col items-center gap-4">
      <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center">
        <AlertTriangle size={24} className="text-red-400" />
      </div>
      <div>
        <p className="text-white font-black text-lg">
          {title ?? t("errorState.title")}
        </p>
        <p className="text-slate-500 text-sm mt-1.5 max-w-[280px] mx-auto leading-relaxed">
          {message ?? t("errorState.message")}
        </p>
      </div>
      <button
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors"
      >
        <RefreshCw size={16} className={retrying ? "animate-spin" : ""} />
        {retrying ? t("common.retrying") : t("common.retry")}
      </button>
    </div>
  );
};

export default ErrorState;
