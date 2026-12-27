import React, { forwardRef } from "react";
import { Send } from "lucide-react";
import {
  CHAT_COUNTER_THRESHOLD,
  CHAT_MESSAGE_MAX_LENGTH,
} from "../../constants/chatLimits";
import { useT } from "../../i18n/I18nContext";
import type { ChatUsage } from "../../services/chat";
import { formatCountdown } from "./formatCountdown";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  blocked: boolean;
  aiReady: boolean;
  /** Set when the allowance is spent: shown instead of the box. */
  limit: ChatUsage | null;
  timeLeft: number;
}

const ChatInput = forwardRef<HTMLTextAreaElement, Props>(
  ({ value, onChange, onSend, blocked, aiReady, limit, timeLeft }, ref) => {
    const { t } = useT();

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const el = e.target;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
      onChange(el.value.slice(0, CHAT_MESSAGE_MAX_LENGTH));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onSend();
      }
    };

    if (limit) {
      return (
        <div className="p-4 border-t border-white/8 shrink-0">
          <p className="text-white font-semibold text-sm">
            {t("chat.limitReached")}
          </p>
          <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
            {t("chat.limitUsed", { used: limit.used, limit: limit.limit })}
            {limit.reset_at
              ? ` ${t("chat.limitAvailable", { time: formatCountdown(timeLeft) })}`
              : ""}
          </p>
        </div>
      );
    }

    return (
      <div className="p-4 border-t border-white/8 flex gap-2 items-end shrink-0 relative">
        {value.length >= CHAT_COUNTER_THRESHOLD && (
          <span
            className={`absolute right-16 top-0.5 text-xs tabular-nums ${
              value.length >= CHAT_MESSAGE_MAX_LENGTH
                ? "text-red-300"
                : "text-slate-500"
            }`}
          >
            {value.length}/{CHAT_MESSAGE_MAX_LENGTH}
          </span>
        )}
        <textarea
          ref={ref}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={blocked}
          placeholder={aiReady ? t("chat.placeholder") : t("chat.starting")}
          maxLength={CHAT_MESSAGE_MAX_LENGTH}
          className="input-field flex-1 resize-none min-h-[42px] max-h-[120px] py-2.5 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ lineHeight: "1.5" }}
        />
        <button
          onClick={onSend}
          disabled={blocked || !value.trim()}
          className="btn-primary w-10 h-10 rounded-md flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={t("chat.send")}
        >
          <Send size={16} />
        </button>
      </div>
    );
  },
);
ChatInput.displayName = "ChatInput";

export default ChatInput;
