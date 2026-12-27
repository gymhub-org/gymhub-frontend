import { Z } from "../../constants/zIndex";
import { useEscapeKey } from "../ui/useEscapeKey";
import React, {
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Brain, Loader2, Send, Sparkles, Trash2, X } from "lucide-react";
import {
  type ChatMemoryItem,
  type ChatMessage,
  clearHistory,
  getHistory,
  getMemories,
  getUsage,
  streamChat,
} from "../../services/chat";
import { SkeletonBlock } from "../ui/Skeleton";
import {
  CHAT_COUNTER_THRESHOLD,
  CHAT_MESSAGE_MAX_LENGTH,
} from "../../constants/chatLimits";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import ConfirmButton from "../ui/ConfirmButton";
import ChatMemoryPanel from "./ChatMemoryPanel";
import CardRenderer from "./cards/CardRenderer";
import type { ChatCard } from "./cards/cardSchema";
import { statusLabelKey } from "./cards/statusLabel";
import { useAiWakeup } from "./hooks/useAiWakeup";
import { useChatUsage } from "./hooks/useChatUsage";
import { useConsents } from "../consent/useConsents";
import ConsentForm from "../consent/ConsentForm";
import ErrorState from "../ui/ErrorState";

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

const EXAMPLE_PROMPT_KEYS = [
  "chat.example.month",
  "chat.example.record",
  "chat.example.cardio",
  "chat.example.neglected",
] as const;

const ThinkingDots: React.FC<{ label?: string }> = ({ label }) => (
  <div className="mr-auto max-w-[80%] px-4 py-3 rounded-lg rounded-tl-sm bg-white/5 border border-white/8 flex items-center gap-1.5">
    <span
      className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
      style={{ animationDelay: "0ms" }}
    />
    <span
      className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
      style={{ animationDelay: "150ms" }}
    />
    <span
      className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
      style={{ animationDelay: "300ms" }}
    />
    {label && <span className="ml-2 text-sm text-slate-300">{label}</span>}
  </div>
);

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const AssistantBubble: React.FC<{ content: string; cursor?: boolean }> = ({
  content,
  cursor = false,
}) => (
  <div className="mr-auto max-w-[80%] px-4 py-2.5 rounded-lg rounded-tl-sm bg-white/5 border border-white/8 text-slate-200 text-sm">
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }: { children?: ReactNode }) => (
            <div className="overflow-x-auto my-2">
              <table className="text-xs border-collapse w-full">
                {children}
              </table>
            </div>
          ),
          th: ({ children }: { children?: ReactNode }) => (
            <th className="border border-white/20 px-2 py-1 text-left font-semibold bg-white/10">
              {children}
            </th>
          ),
          td: ({ children }: { children?: ReactNode }) => (
            <td className="border border-white/20 px-2 py-1">{children}</td>
          ),
          p: ({ children }: { children?: ReactNode }) => (
            <p className="mb-1 last:mb-0">{children}</p>
          ),
          strong: ({ children }: { children?: ReactNode }) => (
            <strong className="font-semibold text-white">{children}</strong>
          ),
          code: ({ children }: { children?: ReactNode }) => (
            <code className="bg-white/10 rounded px-1 py-0.5 text-xs font-mono">
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
    {cursor && <span className="animate-pulse">▋</span>}
  </div>
);

const ChatPanel: React.FC<ChatPanelProps> = ({ open, onClose }) => {
  const { t } = useT();
  const { addToast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [streamCards, setStreamCards] = useState<ChatCard[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { usage, setUsage, timeLeft, refreshUsage } = useChatUsage();
  const [memories, setMemories] = useState<ChatMemoryItem[]>([]);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasLoadedHistoryRef = useRef(false);

  const {
    aiReady,
    aiWaking,
    aiElapsed,
    aiFailed,
    retry: handleRetryWakeup,
  } = useAiWakeup(open);
  // Nothing of the assistant is requested before the person says yes.
  const consents = useConsents(open);
  const allowed = consents.isGranted("ai_chat");

  // Load history and usage once (on first ready), then never auto-reload
  useEffect(() => {
    if (!open || !aiReady || !allowed || hasLoadedHistoryRef.current) return;
    hasLoadedHistoryRef.current = true;
    setLoadingHistory(true);
    getHistory().then((history) => {
      if (history.length > 0) setMessages(history);
      setLoadingHistory(false);
    });
    getUsage().then(setUsage);
    getMemories().then(setMemories);
  }, [open, aiReady, allowed]);

  // Auto-scroll to bottom whenever messages or streaming content changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent, thinking]);

  // Focus textarea when panel opens
  useEffect(() => {
    if (open) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [open]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setStreaming(true);
    setThinking(false);
    setStreamingContent("");
    setStatus(null);
    setStreamCards([]);
    setErrorMessage(null);

    // Optimistic usage bump: reflect the new message in the counter immediately
    // for instant visual feedback. The authoritative value is reconciled by
    // refreshUsage() once the stream finishes. Root users have no limit.
    setUsage((u) => (u && !u.is_root ? { ...u, used: u.used + 1 } : u));

    let accumulated = "";
    const turnCards: ChatCard[] = [];

    try {
      const generator = streamChat(nextMessages);
      for await (const event of generator) {
        if (event.type === "thinking") {
          setThinking(true);
        } else if (event.type === "status") {
          setStatus(event.code ?? null);
        } else if (event.type === "card") {
          if (event.card) {
            turnCards.push(event.card);
            setStreamCards([...turnCards]);
          }
        } else if (event.type === "text") {
          setThinking(false);
          accumulated += event.text ?? "";
          setStreamingContent(accumulated);
        } else if (event.type === "done") {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: accumulated,
              ...(turnCards.length > 0 ? { cards: turnCards } : {}),
            },
          ]);
          setStreamingContent("");
          setStreamCards([]);
          setStatus(null);
          setStreaming(false);
          setThinking(false);
          refreshUsage();
          getMemories().then(setMemories);
          break;
        } else if (event.type === "error") {
          if (event.status === 422) {
            // The server rejected the message itself (too long / empty): keep
            // what the user typed so they can fix it instead of retyping.
            setMessages(messages);
            setInput(trimmed);
          }
          setErrorMessage(
            event.messageKey
              ? t(event.messageKey, { status: event.status ?? 0 })
              : (event.message ?? t("chat.error.unknown")),
          );
          setStreamingContent("");
          setStreamCards([]);
          setStatus(null);
          setStreaming(false);
          setThinking(false);
          refreshUsage();
          break;
        }
      }
    } catch {
      setErrorMessage(t("chat.error.assistant"));
      setStreamingContent("");
      setStreaming(false);
      setThinking(false);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    setInput(el.value.slice(0, CHAT_MESSAGE_MAX_LENGTH));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleExampleClick = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  // Delete on the backend first: the view is only cleared once the history is
  // really gone, and a failure is reported instead of hidden. The usage counter
  // lives in a separate table and is preserved, so clearing the chat does not
  // reset the rate limit.
  const handleClearHistory = async (): Promise<boolean> => {
    try {
      await clearHistory();
    } catch {
      addToast(t("chat.clearError"), "error");
      return false;
    }
    setMessages([]);
    setErrorMessage(null);
    setStreamingContent("");
    hasLoadedHistoryRef.current = false;
    return true;
  };

  // Once the reset time has passed, treat the window as open again immediately
  // so the input comes back even before the async usage refresh lands. This
  // depends on timeLeft so it re-evaluates every second as the countdown ticks.
  const windowElapsed =
    !!usage?.reset_at &&
    (timeLeft <= 0 || new Date(usage.reset_at).getTime() <= Date.now());
  const rateLimitReached =
    !usage?.is_root &&
    usage !== null &&
    usage.used >= usage.limit &&
    !windowElapsed;
  useEscapeKey(open, onClose);
  const isEmpty = messages.length === 0 && !streaming && !errorMessage;
  const isInputBlocked = !allowed || streaming || !aiReady || rateLimitReached;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            key="chat-overlay"
            className={`fixed inset-0 bg-black/40 ${Z.backdrop}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Chat panel */}
          <motion.div
            key="chat-panel"
            className={`fixed right-0 top-0 h-full w-full sm:w-[420px] ${Z.drawer} flex flex-col`}
            style={{
              background: "rgba(15, 23, 41, 0.95)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.06)",
              boxShadow: "-8px 0 48px rgba(0, 0, 0, 0.5)",
            }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            {/* Header */}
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
                {aiReady && allowed && (
                  <button
                    onClick={() => setMemoryOpen((v) => !v)}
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
                {allowed && messages.length > 0 && (
                  <ConfirmButton
                    popover
                    message={t("chat.clearConfirm")}
                    onConfirm={handleClearHistory}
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

            <ChatMemoryPanel
              open={memoryOpen && allowed}
              memories={memories}
              setMemories={setMemories}
            />

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {consents.load.state === "loading" ? (
                <div aria-busy="true" className="flex flex-col gap-3 py-4">
                  <SkeletonBlock className="h-4 w-2/3" />
                  <SkeletonBlock className="h-24" />
                </div>
              ) : consents.load.state === "error" ? (
                <ErrorState
                  variant="inline"
                  title={t("consent.loadError")}
                  onRetry={consents.reload}
                />
              ) : !allowed ? (
                <ConsentForm
                  purpose="ai_chat"
                  onDone={() => {}}
                  onDecline={onClose}
                />
              ) : loadingHistory && isEmpty ? (
                /* Loading skeleton while history fetches */
                <div className="flex flex-col gap-3 py-4">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`${
                          i % 2 === 0 ? "mr-auto" : "ml-auto"
                        } max-w-[80%] px-4 py-3 rounded-lg ${
                          i % 2 === 0
                            ? "rounded-tl-sm bg-white/5 border border-white/8"
                            : "rounded-tr-sm bg-primary/20 border border-primary/20"
                        }`}
                      >
                        <div className="flex flex-col gap-2">
                          <SkeletonBlock
                            className={`h-3 ${["w-3/4", "w-1/2", "w-2/3"][i % 3]}`}
                          />
                          <SkeletonBlock className="h-3 w-1/3" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : isEmpty && aiFailed ? (
                /* The ai-server never responded — surface an explicit error */
                <div className="flex flex-col items-center justify-center h-full gap-4 py-8">
                  <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-center">
                    <Bot size={24} className="text-red-400" />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-semibold text-sm">
                      {t("chat.startFailed")}
                    </p>
                    <p className="text-slate-400 text-xs mt-1.5 max-w-[240px] leading-relaxed">
                      {t("chat.startFailedBody", { seconds: aiElapsed })}
                    </p>
                  </div>
                  <button
                    onClick={handleRetryWakeup}
                    className="btn-primary px-4 py-2 rounded-md text-sm font-semibold"
                  >
                    {t("common.retry")}
                  </button>
                </div>
              ) : isEmpty && aiWaking && !aiReady ? (
                /* Wakeup state — ai-server not healthy yet */
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <Loader2 size={28} className="text-primary animate-spin" />
                  <div className="text-center">
                    <p className="text-white font-semibold text-sm">
                      {t("chat.starting")}
                    </p>
                    <p className="text-slate-500 text-xs mt-1.5 leading-relaxed max-w-[220px]">
                      {t("chat.startingBody")}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse"
                          style={{ animationDelay: `${i * 200}ms` }}
                        />
                      ))}
                    </div>
                    <span className="text-slate-600 text-xs font-mono mt-2">
                      {aiElapsed}s
                    </span>
                  </div>
                </div>
              ) : isEmpty ? (
                /* Empty state */
                <div className="flex flex-col items-center justify-center h-full gap-6 py-8">
                  <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center">
                    <Sparkles size={28} className="text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-semibold text-base">
                      GymChat
                    </p>
                    <p className="text-slate-400 text-sm mt-1.5 max-w-[260px] leading-relaxed">
                      {t("chat.emptyHint")}
                    </p>
                  </div>
                  <div className="w-full grid grid-cols-1 gap-2">
                    {EXAMPLE_PROMPT_KEYS.map((key) => (
                      <button
                        key={key}
                        onClick={() => handleExampleClick(t(key))}
                        className="cursor-pointer px-3 py-2 rounded-md bg-white/5 border border-white/8 text-sm text-slate-300 hover:bg-white/10 hover:border-primary/30 transition-all text-left"
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) =>
                    msg.role === "user" ? (
                      <div
                        key={i}
                        className="ml-auto max-w-[80%] px-4 py-2.5 rounded-lg rounded-tr-sm bg-primary/20 border border-primary/20 text-white text-sm whitespace-pre-wrap"
                      >
                        {msg.content}
                      </div>
                    ) : (
                      <Fragment key={i}>
                        {msg.cards?.map((card) => (
                          <CardRenderer key={card.id} card={card} />
                        ))}
                        {msg.content.trim() && (
                          <AssistantBubble content={msg.content} />
                        )}
                      </Fragment>
                    ),
                  )}

                  {/* Thinking dots */}
                  {thinking && (
                    <ThinkingDots
                      label={
                        statusLabelKey(status)
                          ? t(statusLabelKey(status)!)
                          : undefined
                      }
                    />
                  )}

                  {/* Cards of this turn: they come before the text that comments them */}
                  {streamCards.map((card) => (
                    <CardRenderer key={card.id} card={card} />
                  ))}

                  {/* Streaming response */}
                  {streaming && streamingContent && (
                    <AssistantBubble content={streamingContent} cursor />
                  )}

                  {/* Error message */}
                  {errorMessage && (
                    <div className="mr-auto max-w-[80%] px-4 py-2.5 rounded-lg rounded-tl-sm bg-danger/10 border border-danger/20 text-red-300 text-sm">
                      {errorMessage}
                    </div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area — replaced by the rate-limit countdown when the
                allowance is spent, so the history stays visible above it. */}
            {rateLimitReached ? (
              <div className="p-4 border-t border-white/8 shrink-0 flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-md flex items-center justify-center shrink-0">
                  <span className="text-xl">⏳</span>
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm leading-tight">
                    {t("chat.limitReached")}
                  </p>
                  <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                    {t("chat.limitUsed", {
                      used: usage!.used,
                      limit: usage!.limit,
                    })}
                    {usage!.reset_at
                      ? ` ${t("chat.limitAvailable", { time: formatCountdown(timeLeft) })}`
                      : ""}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 border-t border-white/8 flex gap-2 items-end shrink-0 relative">
                {input.length >= CHAT_COUNTER_THRESHOLD && (
                  <span
                    className={`absolute right-16 top-0.5 text-xs tabular-nums ${
                      input.length >= CHAT_MESSAGE_MAX_LENGTH
                        ? "text-red-300"
                        : "text-slate-500"
                    }`}
                  >
                    {input.length}/{CHAT_MESSAGE_MAX_LENGTH}
                  </span>
                )}
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                  disabled={isInputBlocked}
                  placeholder={
                    aiReady ? t("chat.placeholder") : t("chat.starting")
                  }
                  maxLength={CHAT_MESSAGE_MAX_LENGTH}
                  className="input-field flex-1 resize-none min-h-[42px] max-h-[120px] py-2.5 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ lineHeight: "1.5" }}
                />
                <button
                  onClick={handleSend}
                  disabled={isInputBlocked || !input.trim()}
                  className="btn-primary w-10 h-10 rounded-md flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label={t("chat.send")}
                >
                  <Send size={16} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChatPanel;
