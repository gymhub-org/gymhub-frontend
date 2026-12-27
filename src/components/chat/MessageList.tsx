import React, { type ReactNode, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Loader2, Sparkles } from "lucide-react";
import type { ChatMessage } from "../../services/chat";
import { SkeletonBlock } from "../ui/Skeleton";
import { useT } from "../../i18n/I18nContext";
import MemoryProposal, { type ProposedMemory } from "./MemoryProposal";
import CardRenderer from "./cards/CardRenderer";
import type { ChatCard } from "./cards/cardSchema";
import { statusLabelKey } from "./cards/statusLabel";

const EXAMPLE_PROMPT_KEYS = [
  "chat.example.month",
  "chat.example.record",
  "chat.example.cardio",
  "chat.example.neglected",
] as const;

const Heading: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <p className="font-semibold text-white mt-2 mb-1">{children}</p>
);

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

const AssistantBubble: React.FC<{ content: string; cursor?: boolean }> = ({
  content,
  cursor = false,
}) => (
  <div className="mr-auto max-w-full px-4 py-2.5 rounded-lg bg-white/[0.04] text-slate-200 text-sm">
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
          ul: ({ children }: { children?: ReactNode }) => (
            <ul className="list-disc pl-5 my-1">{children}</ul>
          ),
          ol: ({ children }: { children?: ReactNode }) => (
            <ol className="list-decimal pl-5 my-1">{children}</ol>
          ),
          h1: Heading,
          h2: Heading,
          h3: Heading,
          blockquote: ({ children }: { children?: ReactNode }) => (
            <blockquote className="border-l-2 border-white/20 pl-3 text-slate-300">
              {children}
            </blockquote>
          ),
          a: ({ children, href }: { children?: ReactNode; href?: string }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {children}
            </a>
          ),
          pre: ({ children }: { children?: ReactNode }) => (
            <pre className="overflow-x-auto bg-white/10 rounded p-2 my-2 text-xs">
              {children}
            </pre>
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

interface Props {
  messages: ChatMessage[];
  loadingHistory: boolean;
  aiReady: boolean;
  aiWaking: boolean;
  aiFailed: boolean;
  aiElapsed: number;
  onRetryWakeup: () => void;
  userName?: string;
  onExample: (prompt: string) => void;
  streaming: boolean;
  thinking: boolean;
  status: string | null;
  streamCards: ChatCard[];
  streamingContent: string;
  errorMessage: string | null;
  /** Sends the last message again; absent when there is nothing to resend. */
  onRetry?: () => void;
  proposals: ProposedMemory[];
  onProposalDone: (memory: ProposedMemory, saved: boolean) => void;
}

const MessageList: React.FC<Props> = ({
  messages,
  loadingHistory,
  aiReady,
  aiWaking,
  aiFailed,
  aiElapsed,
  onRetryWakeup,
  userName,
  onExample,
  streaming,
  thinking,
  status,
  streamCards,
  streamingContent,
  errorMessage,
  onRetry,
  proposals,
  onProposalDone,
}) => {
  const { t } = useT();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isEmpty = messages.length === 0 && !streaming && !errorMessage;

  // Auto-scroll to the bottom whenever something new shows up
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, streamingContent, thinking, proposals]);

  return (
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
            onClick={onRetryWakeup}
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
          <div className="text-center">
            <p className="text-white font-semibold text-base">
              {userName
                ? t("chat.greeting", { name: userName.split(" ")[0] })
                : "GymChat"}
            </p>
            <p className="text-slate-400 text-sm mt-1.5 max-w-[260px] leading-relaxed">
              {t("chat.emptyHint")}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {EXAMPLE_PROMPT_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => onExample(t(key))}
                className="cursor-pointer px-3 py-2 rounded-full bg-white/5 border border-white/8 text-sm text-slate-300 hover:bg-white/10 hover:border-primary/30 transition-all text-left"
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {messages.map((msg, i) => {
            const first = messages[i - 1]?.role !== msg.role;
            return msg.role === "user" ? (
              <div
                key={i}
                className={`ml-auto w-fit max-w-[80%] px-4 py-2.5 rounded-lg bg-primary/15 text-white text-sm whitespace-pre-wrap ${first ? "rounded-tr-sm" : "!mt-1"}`}
              >
                {msg.content}
              </div>
            ) : (
              <div key={i} className={`flex gap-2 ${first ? "" : "!mt-1"}`}>
                <div className="w-6 shrink-0 pt-2" aria-hidden="true">
                  {first && <Sparkles size={16} className="text-primary" />}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  {msg.cards
                    ?.filter((card) => card.kind !== "quick_replies")
                    .map((card) => (
                      <CardRenderer key={card.id} card={card} />
                    ))}
                  {msg.content.trim() && (
                    <AssistantBubble content={msg.content} />
                  )}
                  {/* Replies answer the whole turn, so they close it */}
                  {!streaming &&
                    i === messages.length - 1 &&
                    msg.cards
                      ?.filter((card) => card.kind === "quick_replies")
                      .map((card) => (
                        <CardRenderer key={card.id} card={card} />
                      ))}
                </div>
              </div>
            );
          })}

          {/* Thinking dots */}
          {thinking && (
            <ThinkingDots
              label={
                statusLabelKey(status) ? t(statusLabelKey(status)!) : undefined
              }
            />
          )}

          {/* Cards of this turn: they come before the text that comments them */}
          {streamCards
            .filter((card) => card.kind !== "quick_replies")
            .map((card) => (
              <CardRenderer key={card.id} card={card} />
            ))}

          {/* Streaming response */}
          {streaming && streamingContent && (
            <AssistantBubble content={streamingContent} cursor />
          )}

          {/* Error message */}
          {errorMessage && (
            <div className="mr-auto max-w-[80%] px-4 py-2.5 rounded-lg rounded-tl-sm bg-danger/10 border border-danger/20 text-red-300 text-sm">
              <p>{errorMessage}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="mt-1 font-bold text-white underline"
                >
                  {t("common.retry")}
                </button>
              )}
            </div>
          )}
        </>
      )}
      {proposals.map((memory) => (
        <MemoryProposal
          key={memory.key}
          memory={memory}
          onDone={(saved) => onProposalDone(memory, saved)}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
