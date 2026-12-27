import React from "react";
import { Bot, Brain, Trash2, X } from "lucide-react";
import { useT } from "../../i18n/I18nContext";
import type { ChatUsage } from "../../services/chat";
import ConfirmButton from "../ui/ConfirmButton";
import { formatCountdown } from "./formatCountdown";

interface Props {
  usage: ChatUsage | null;
  timeLeft: number;
  aiReady: boolean;
  memoryOpen: boolean;
  onToggleMemory: () => void;
  canClear: boolean;
  onClear: () => Promise<boolean>;
  onClose: () => void;
}

const ChatHeader: React.FC<Props> = ({
  usage,
  timeLeft,
  aiReady,
  memoryOpen,
  onToggleMemory,
  canClear,
  onClear,
  onClose,
}) => {
  const { t } = useT();
  return (
    <div className="p-4 border-b border-white/8 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/20 border border-primary/30 rounded-md flex items-center justify-center">
          <Bot size={16} className="text-primary" />
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-none">
            GymChat
          </p>
          {usage?.is_root ? (
            <span className="text-xs text-emerald-400 font-medium">
              {t("chat.unlimited")}
            </span>
          ) : usage ? (
            <p
              className={`text-xs mt-0.5 ${
                usage.used >= usage.limit
                  ? "text-red-400"
                  : usage.used >= usage.limit - 1
                    ? "text-amber-400"
                    : "text-slate-500"
              }`}
            >
              <span className="text-xs text-white/50">
                {`${usage.used}/${usage.limit} · ${formatCountdown(timeLeft)}`}
              </span>
            </p>
          ) : (
            <p className="text-slate-500 text-xs mt-0.5">
              {t("chat.subtitle")}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {aiReady && (
          <button
            onClick={onToggleMemory}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
              memoryOpen
                ? "text-primary bg-primary/15"
                : "text-slate-500 hover:text-primary hover:bg-white/8"
            }`}
            aria-label={t("chat.memory.aria")}
            title={t("chat.memory.title")}
          >
            <Brain size={15} />
          </button>
        )}
        {canClear && (
          <ConfirmButton
            popover
            message={t("chat.clearConfirm")}
            onConfirm={onClear}
            triggerLabel={t("chat.clear")}
            triggerClassName="w-8 h-8 rounded-md flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-white/8 transition-colors"
          >
            <Trash2 size={15} />
          </ConfirmButton>
        )}
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
          aria-label={t("chat.close")}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
