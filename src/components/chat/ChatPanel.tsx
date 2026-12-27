import { Z } from "../../constants/zIndex";
import { useEscapeKey } from "../ui/useEscapeKey";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  type ChatMemoryItem,
  type ChatMessage,
  clearHistory,
  getHistory,
  getMemories,
  getUsage,
  streamChat,
} from "../../services/chat";
import { AuthContext } from "../../context/AuthContext";
import { useT } from "../../i18n/I18nContext";
import { useToast } from "../../context/ToastContext";
import { useConsents } from "../consent/useConsents";
import ConsentForm from "../consent/ConsentForm";
import ErrorState from "../ui/ErrorState";
import { SkeletonBlock } from "../ui/Skeleton";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMemoryPanel from "./ChatMemoryPanel";
import MessageList from "./MessageList";
import { type ProposedMemory } from "./MemoryProposal";
import { ChatActions } from "./cards/chatActions";
import type { ChatCard } from "./cards/cardSchema";
import { useAiWakeup } from "./hooks/useAiWakeup";
import { useChatUsage } from "./hooks/useChatUsage";

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ open, onClose }) => {
  const { t } = useT();
  const { addToast } = useToast();
  const auth = useContext(AuthContext);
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
  /** Not kept across reloads: an undecided proposal is simply not stored. */
  const [proposals, setProposals] = useState<ProposedMemory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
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

  // Focus textarea when panel opens
  useEffect(() => {
    if (open) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [open]);

  const sendText = async (content: string) => {
    if (streaming) return;
    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content },
    ];
    setMessages(nextMessages);
    await stream(nextMessages);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    await sendText(trimmed);
  };

  const stream = async (nextMessages: ChatMessage[]) => {
    const previous = nextMessages.slice(0, -1);
    const sent = nextMessages[nextMessages.length - 1].content;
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
        } else if (event.type === "memory_pending") {
          const memory = event.memory;
          if (memory?.key && memory.value)
            setProposals((prev) => [
              ...prev.filter((p) => p.key !== memory.key),
              memory,
            ]);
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
            setMessages(previous);
            setInput(sent);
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
    setProposals([]);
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
            <ChatHeader
              usage={usage}
              timeLeft={timeLeft}
              aiReady={aiReady && allowed}
              memoryOpen={memoryOpen}
              onToggleMemory={() => setMemoryOpen((v) => !v)}
              canClear={allowed && messages.length > 0}
              onClear={handleClearHistory}
              onClose={onClose}
            />

            <ChatMemoryPanel
              open={memoryOpen && allowed}
              memories={memories}
              setMemories={setMemories}
            />

            {allowed ? (
              <ChatActions.Provider
                value={{
                  send: sendText,
                  close: onClose,
                  prefill: (text) => {
                    setInput(text);
                    textareaRef.current?.focus();
                  },
                  latestPlanId: [
                    ...messages.flatMap((m) => m.cards ?? []),
                    ...streamCards,
                  ]
                    .filter((c) => c.kind === "weekly_plan")
                    .pop()?.id,
                }}
              >
                <MessageList
                  messages={messages}
                  loadingHistory={loadingHistory}
                  aiReady={aiReady}
                  aiWaking={aiWaking}
                  aiFailed={aiFailed}
                  aiElapsed={aiElapsed}
                  onRetryWakeup={handleRetryWakeup}
                  userName={auth?.user?.name}
                  onExample={handleExampleClick}
                  streaming={streaming}
                  thinking={thinking}
                  status={status}
                  streamCards={streamCards}
                  streamingContent={streamingContent}
                  errorMessage={errorMessage}
                  onRetry={
                    messages[messages.length - 1]?.role === "user"
                      ? () => void stream(messages)
                      : undefined
                  }
                  proposals={proposals}
                  onProposalDone={(memory, saved) => {
                    setProposals((prev) => prev.filter((p) => p !== memory));
                    if (saved) getMemories().then(setMemories);
                  }}
                />
              </ChatActions.Provider>
            ) : (
              <div className="flex-1 overflow-y-auto p-4">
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
                ) : (
                  <ConsentForm
                    purpose="ai_chat"
                    onDone={() => {}}
                    onDecline={onClose}
                  />
                )}
              </div>
            )}

            <ChatInput
              ref={textareaRef}
              value={input}
              onChange={setInput}
              onSend={handleSend}
              blocked={isInputBlocked}
              aiReady={aiReady}
              limit={rateLimitReached ? usage : null}
              timeLeft={timeLeft}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChatPanel;
