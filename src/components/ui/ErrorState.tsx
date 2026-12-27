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
  /**
   * "card" (default) replaces the whole view; "inline" is a one-line amber
   * banner for a secondary load that fails while the rest of the view works.
   */
  variant?: "card" | "inline";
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
  variant = "card",
}) => {
  const { t } = useT();
  if (variant === "inline") {
    return (
      <div
        role="alert"
        className="flex items-center justify-between px-3 py-2 bg-amber-500/10 rounded-md border border-amber-500/20 text-xs font-bold text-amber-400"
      >
        <span>{title ?? t("errorState.title")}</span>
        <button
          onClick={onRetry}
          disabled={retrying}
          className="ml-2 underline hover:text-amber-300 transition-colors shrink-0 disabled:opacity-50"
        >
          {t("common.retry")}
        </button>
      </div>
    );
  }
  return (
    <div className="glass-card p-10 text-center flex flex-col items-center gap-4">
      <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-center">
        <AlertTriangle size={24} className="text-red-400" />
      </div>
      <div>
        <p className="text-white font-bold text-lg">
          {title ?? t("errorState.title")}
        </p>
        <p className="text-subtle text-sm mt-1.5 max-w-[280px] mx-auto leading-relaxed">
          {message ?? t("errorState.message")}
        </p>
      </div>
      <button
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex items-center gap-2 px-4 py-2 bg-primary-strong hover:bg-primary-strong disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md font-bold transition-colors"
      >
        <RefreshCw size={16} className={retrying ? "animate-spin" : ""} />
        {retrying ? t("common.retrying") : t("common.retry")}
      </button>
    </div>
  );
};

export default ErrorState;
