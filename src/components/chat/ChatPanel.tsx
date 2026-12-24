import React, { type ReactNode, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  Brain,
  Check,
  Loader2,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  type ChatMemoryItem,
  type ChatMessage,
  type ChatUsage,
  clearHistory,
  deleteMemoryItem,
  getHistory,
  getMemories,
  getUsage,
  saveMemoryItem,
  streamChat,
} from "../../services/chat";
import { SkeletonBlock } from "../ui/Skeleton";
import { config } from "../../config";
import {
  CHAT_COUNTER_THRESHOLD,
  CHAT_MESSAGE_MAX_LENGTH,
  MEMORY_KEY_MAX_LENGTH,
  MEMORY_VALUE_MAX_LENGTH,
} from "../../constants/chatLimits";
import { useT } from "../../i18n/I18nContext";

const AI_HEALTH_URL = `${config.aiUrl}/health`;

const HEALTH_POLL_INTERVAL_MS = 3000;
const WAKEUP_SHOW_DELAY_MS = 1500;
const HEALTH_CHECK_TIMEOUT_MS = 5000;
// After this long without the ai-server becoming healthy, stop pretending it is
// "waking up" and surface an explicit error with a retry action.
const WAKEUP_FAIL_SECONDS = 75;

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

const ThinkingDots: React.FC = () => (
  <div className="mr-auto max-w-[80%] px-4 py-3 rounded-2xl rounded-tl-sm bg-white/5 border border-white/8 flex items-center gap-1.5">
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
  <div className="mr-auto max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tl-sm bg-white/5 border border-white/8 text-slate-200 text-sm">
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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [usage, setUsage] = useState<ChatUsage | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [memories, setMemories] = useState<ChatMemoryItem[]>([]);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [memFormOpen, setMemFormOpen] = useState(false);
  const [memFormKey, setMemFormKey] = useState("");
  const [memFormValue, setMemFormValue] = useState("");
  const [memFormSaving, setMemFormSaving] = useState(false);
  const [memFormError, setMemFormError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasLoadedHistoryRef = useRef(false);

  // ai-server wakeup (Render cold-start can take up to 60s)
  const [aiReady, setAiReady] = useState(false);
  const [aiWaking, setAiWaking] = useState(false);
  const [aiElapsed, setAiElapsed] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const aiReadyRef = useRef(false);
  const aiStartRef = useRef(0);

  useEffect(() => {
    if (!open) {
      setAiReady(false);
      setAiWaking(false);
      setAiElapsed(0);
      aiReadyRef.current = false;
      // Messages and usage persist across open/close
      return;
    }

    let cancelled = false;
    let showTimer: ReturnType<typeof setTimeout>;
    let elapsedTimer: ReturnType<typeof setInterval>;
    aiStartRef.current = Date.now();
    setAiElapsed(0);
    setAiWaking(false);

    let retryDelay = 1000;
    let retryTimer: ReturnType<typeof setTimeout>;

    const scheduleCheck = () => {
      retryTimer = setTimeout(doCheck, retryDelay);
      retryDelay = Math.min(retryDelay * 2, HEALTH_POLL_INTERVAL_MS);
    };

    const doCheck = async () => {
      if (cancelled) return;
      try {
        const res = await fetch(AI_HEALTH_URL, {
          signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT_MS),
        });
        if (res.ok && !cancelled) {
          clearTimeout(showTimer);
          clearInterval(elapsedTimer);
          aiReadyRef.current = true;
          setAiReady(true);
          setAiWaking(false);
          return;
        }
      } catch {
        // still waking up
      }
      scheduleCheck();
    };

    doCheck();

    showTimer = setTimeout(() => {
      if (!cancelled && !aiReadyRef.current) {
        setAiWaking(true);
        elapsedTimer = setInterval(
          () =>
            setAiElapsed(Math.floor((Date.now() - aiStartRef.current) / 1000)),
          1000,
        );
      }
    }, WAKEUP_SHOW_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearTimeout(showTimer);
      clearInterval(elapsedTimer);
    };
  }, [open, retryKey]);

  // Load history and usage once (on first ready), then never auto-reload
  useEffect(() => {
    if (!open || !aiReady || hasLoadedHistoryRef.current) return;
    hasLoadedHistoryRef.current = true;
    setLoadingHistory(true);
    getHistory().then((history) => {
      if (history.length > 0) setMessages(history);
      setLoadingHistory(false);
    });
    getUsage().then(setUsage);
    getMemories().then(setMemories);
  }, [open, aiReady]);

  const refreshUsage = () => {
    getUsage().then(setUsage);
  };

  // Countdown ticker — updates every second. When the window elapses (reaches
  // 0) we pull fresh usage so the allowance resets on its own, without forcing
  // the user to reload the page.
  useEffect(() => {
    if (!usage?.reset_at) {
      setTimeLeft(0);
      return;
    }
    const target = new Date(usage.reset_at).getTime();
    const remaining = () => Math.max(0, target - Date.now());

    const initial = remaining();
    setTimeLeft(initial);
    if (initial === 0) {
      refreshUsage();
      return;
    }
    const id = setInterval(() => {
      const left = remaining();
      setTimeLeft(left);
      if (left === 0) {
        clearInterval(id);
        refreshUsage();
      }
    }, 1_000);
    return () => clearInterval(id);
  }, [usage?.reset_at]);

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
    setErrorMessage(null);

    // Optimistic usage bump: reflect the new message in the counter immediately
    // for instant visual feedback. The authoritative value is reconciled by
    // refreshUsage() once the stream finishes. Root users have no limit.
    setUsage((u) => (u && !u.is_root ? { ...u, used: u.used + 1 } : u));

    let accumulated = "";

    try {
      const generator = streamChat(nextMessages);
      for await (const event of generator) {
        if (event.type === "thinking") {
          setThinking(true);
        } else if (event.type === "text") {
          setThinking(false);
          accumulated += event.text ?? "";
          setStreamingContent(accumulated);
        } else if (event.type === "done") {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: accumulated },
          ]);
          setStreamingContent("");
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
              ? t(event.messageKey)
              : (event.message ?? t("chat.error.unknown")),
          );
          setStreamingContent("");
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

  const handleClearHistory = async () => {
    setMessages([]);
    setErrorMessage(null);
    setStreamingContent("");
    hasLoadedHistoryRef.current = false;
    // Physically delete the messages on the backend. The usage counter lives in
    // a separate table and is intentionally preserved, so clearing the chat does
    // not reset the rate limit.
    try {
      await clearHistory();
    } catch {
      // The local view is already cleared; ignore a backend failure here.
    }
  };

  const handleRetryWakeup = () => {
    aiReadyRef.current = false;
    setAiReady(false);
    setAiWaking(false);
    setAiElapsed(0);
    setRetryKey((k) => k + 1);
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
  // The ai-server never became healthy within the expected window.
  const aiFailed = !aiReady && aiElapsed >= WAKEUP_FAIL_SECONDS;
  const isEmpty = messages.length === 0 && !streaming && !errorMessage;
  const isInputBlocked = streaming || !aiReady || rateLimitReached;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            key="chat-overlay"
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Chat panel */}
          <motion.div
            key="chat-panel"
            className="fixed right-0 top-0 h-full w-full sm:w-[420px] z-50 flex flex-col"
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
                <div className="w-8 h-8 bg-primary/20 border border-primary/30 rounded-xl flex items-center justify-center">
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
                    onClick={() => setMemoryOpen((v) => !v)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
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
                {messages.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-white/8 transition-colors"
                    aria-label={t("chat.clear")}
                    title={t("chat.clear")}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
                  aria-label={t("chat.close")}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Memory panel */}
            <AnimatePresence>
              {memoryOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden border-b border-white/8"
                >
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        {t("chat.memory.title")}
                      </p>
                      <button
                        onClick={() => {
                          setMemFormKey("");
                          setMemFormValue("");
                          setMemFormOpen((v) => !v);
                        }}
                        className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                      >
                        <Plus size={12} />
                        {t("chat.memory.add")}
                      </button>
                    </div>

                    {/* Add / edit form */}
                    <AnimatePresence>
                      {memFormOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-1.5 p-2 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="text"
                              placeholder={t("chat.memory.keyPlaceholder")}
                              value={memFormKey}
                              maxLength={MEMORY_KEY_MAX_LENGTH}
                              onChange={(e) =>
                                setMemFormKey(
                                  e.target.value.slice(
                                    0,
                                    MEMORY_KEY_MAX_LENGTH,
                                  ),
                                )
                              }
                              className="input-field text-xs py-1 px-2"
                            />
                            <input
                              type="text"
                              placeholder={t("chat.memory.valuePlaceholder")}
                              value={memFormValue}
                              maxLength={MEMORY_VALUE_MAX_LENGTH}
                              onChange={(e) =>
                                setMemFormValue(
                                  e.target.value.slice(
                                    0,
                                    MEMORY_VALUE_MAX_LENGTH,
                                  ),
                                )
                              }
                              className="input-field text-xs py-1 px-2"
                            />
                            {memFormError && (
                              <p className="text-xs text-red-300">
                                {memFormError}
                              </p>
                            )}
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setMemFormOpen(false)}
                                className="text-xs text-slate-500 hover:text-slate-300 px-2 py-1"
                              >
                                {t("common.cancel")}
                              </button>
                              <button
                                disabled={
                                  !memFormKey.trim() ||
                                  !memFormValue.trim() ||
                                  memFormSaving
                                }
                                onClick={async () => {
                                  if (
                                    !memFormKey.trim() ||
                                    !memFormValue.trim()
                                  )
                                    return;
                                  setMemFormSaving(true);
                                  setMemFormError(null);
                                  try {
                                    await saveMemoryItem(
                                      memFormKey,
                                      memFormValue,
                                    );
                                    const updated = await getMemories();
                                    setMemories(updated);
                                    setMemFormOpen(false);
                                  } catch (err) {
                                    // Keep the form open with the typed values.
                                    setMemFormError(
                                      err instanceof Error
                                        ? err.message
                                        : t("chat.memory.saveError"),
                                    );
                                  } finally {
                                    setMemFormSaving(false);
                                  }
                                }}
                                className="flex items-center gap-1 text-xs btn-primary px-2 py-1 rounded-lg disabled:opacity-40"
                              >
                                {memFormSaving ? (
                                  <Loader2 size={10} className="animate-spin" />
                                ) : (
                                  <Check size={10} />
                                )}
                                {t("common.save")}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {memories.length === 0 ? (
                      <p className="text-xs text-slate-600 italic">
                        {t("chat.memory.empty")}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {memories.map((mem) => (
                          <span
                            key={mem.id}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300"
                          >
                            <span className="text-primary font-medium">
                              {mem.key}:
                            </span>{" "}
                            {mem.value}
                            <button
                              onClick={() => {
                                setMemFormKey(mem.key);
                                setMemFormValue(mem.value);
                                setMemFormOpen(true);
                              }}
                              className="ml-0.5 text-slate-600 hover:text-primary transition-colors"
                              aria-label={t("chat.memory.edit", {
                                key: mem.key,
                              })}
                            >
                              <Pencil size={10} />
                            </button>
                            <button
                              onClick={async () => {
                                try {
                                  await deleteMemoryItem(mem.id);
                                } catch {
                                  // Keep the item visible: it was not deleted.
                                  return;
                                }
                                setMemories((prev) =>
                                  prev.filter((m) => m.id !== mem.id),
                                );
                              }}
                              className="text-slate-600 hover:text-red-400 transition-colors"
                              aria-label={t("chat.memory.delete", {
                                key: mem.key,
                              })}
                            >
                              <X size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingHistory && isEmpty ? (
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
                        } max-w-[80%] px-4 py-3 rounded-2xl ${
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
                  <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center">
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
                    className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
                  >
                    {t("common.retry")}
                  </button>
                </div>
              ) : isEmpty && aiWaking && !aiReady ? (
                /* Wakeup state — ai-server cold start on Render */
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
                    <span className="text-slate-600 text-[10px] font-mono mt-2">
                      {aiElapsed}s
                    </span>
                  </div>
                </div>
              ) : isEmpty ? (
                /* Empty state */
                <div className="flex flex-col items-center justify-center h-full gap-6 py-8">
                  <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center">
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
                        className="cursor-pointer px-3 py-2 rounded-xl bg-white/5 border border-white/8 text-sm text-slate-300 hover:bg-white/10 hover:border-primary/30 transition-all text-left"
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
                        className="ml-auto max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-primary/20 border border-primary/20 text-white text-sm whitespace-pre-wrap"
                      >
                        {msg.content}
                      </div>
                    ) : (
                      <AssistantBubble key={i} content={msg.content} />
                    ),
                  )}

                  {/* Thinking dots */}
                  {thinking && <ThinkingDots />}

                  {/* Streaming response */}
                  {streaming && streamingContent && (
                    <AssistantBubble content={streamingContent} cursor />
                  )}

                  {/* Error message */}
                  {errorMessage && (
                    <div className="mr-auto max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tl-sm bg-danger/10 border border-danger/20 text-red-300 text-sm">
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
                <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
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
                    className={`absolute right-16 top-0.5 text-[10px] tabular-nums ${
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
                  className="btn-primary w-10 h-10 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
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
