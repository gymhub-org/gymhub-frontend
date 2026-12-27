import { getToken } from "./tokenStore";
import { config } from "../config";
import type { MessageKey } from "../i18n";
import { getApiLocale } from "./localeStore";
import {
  MAX_CARDS_PER_MESSAGE,
  parseCard,
  parseCards,
  type ChatCard,
} from "../components/chat/cards/cardSchema";

const AI_URL = config.aiUrl;

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
  /** Cards shown with an assistant message (already validated). */
  cards?: ChatCard[];
}

export type ChatEventType =
  "text" | "thinking" | "status" | "card" | "memory_pending" | "done" | "error";

export interface ChatEvent {
  type: ChatEventType;
  text?: string;
  /** `status` events: what the server is doing (the UI maps it to a label). */
  code?: string;
  /** `memory_pending` events: a fact the assistant proposes to remember. */
  memory?: { key: string; value: string };
  /** `card` events: one validated card. */
  card?: ChatCard;
  message?: string;
  /** Bundle key of an error raised by the client itself (the UI translates it). */
  messageKey?: MessageKey;
  /** HTTP status when the error came from a rejected request. */
  status?: number;
}

/**
 * Error raised by the client itself. It carries a bundle key (and its
 * variables) so the UI translates it in the active language; `message` is only
 * a fallback for logs.
 */
export class ChatRequestError extends Error {
  readonly messageKey: MessageKey;
  readonly vars?: Record<string, string | number>;

  constructor(messageKey: MessageKey, vars?: Record<string, string | number>) {
    super(messageKey);
    this.name = "ChatRequestError";
    this.messageKey = messageKey;
    this.vars = vars;
  }
}

/** An error answered by the AI service: its text is already in the request language. */
export class ChatServerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatServerError";
  }
}

/**
 * Reads the human-readable `detail` of an error response. FastAPI sends a
 * string for HTTPException and a list of `{ msg }` for validation errors (422).
 */
async function readErrorDetail(response: Response): Promise<string | null> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
    if (Array.isArray(body?.detail)) {
      const msgs = body.detail
        .map((d: { msg?: unknown }) =>
          typeof d?.msg === "string" ? d.msg : "",
        )
        .filter(Boolean);
      if (msgs.length > 0) return msgs.join(". ");
    }
  } catch {
    // no server detail: the caller falls back to a translated message
  }
  return null;
}

/** Language and auth headers shared by every request to the AI service. */
function baseHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Accept-Language": getApiLocale(),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function authHeaders(): HeadersInit {
  return { "Content-Type": "application/json", ...baseHeaders(getToken()) };
}

export async function clearHistory(): Promise<void> {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${AI_URL}/chat/history`, {
      method: "DELETE",
      headers: baseHeaders(token),
    });
    if (!res.ok)
      throw new ChatRequestError("chat.error.http", { status: res.status });
  } catch (err) {
    // A network failure carries the browser's English text: show our own.
    throw err instanceof ChatRequestError
      ? err
      : new ChatRequestError("chat.clearError");
  }
}

export async function getHistory(): Promise<ChatMessage[]> {
  const token = getToken();
  if (!token) return [];
  try {
    const res = await fetch(`${AI_URL}/chat/history`, {
      headers: baseHeaders(token),
    });
    if (!res.ok) return [];
    const items = (await res.json()) as ChatMessage[];
    // Cards are untrusted: keep the valid ones, leave messages without cards as they came.
    return items.map((m) => {
      if (m.cards === undefined) return m;
      const cards = parseCards(m.cards);
      const { cards: _raw, ...rest } = m;
      return cards.length > 0 ? { ...rest, cards } : rest;
    });
  } catch {
    return [];
  }
}

export interface ChatUsage {
  used: number;
  limit: number;
  reset_at: string | null;
  is_root: boolean;
}

export async function getUsage(): Promise<ChatUsage | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${AI_URL}/chat/usage`, {
      headers: baseHeaders(token),
    });
    if (!res.ok) return null;
    return (await res.json()) as ChatUsage;
  } catch {
    return null;
  }
}

export interface ChatMemoryItem {
  id: string;
  key: string;
  value: string;
  created_at: string;
}

export async function getMemories(): Promise<ChatMemoryItem[]> {
  const token = getToken();
  if (!token) return [];
  try {
    const res = await fetch(`${AI_URL}/chat/memory`, {
      headers: baseHeaders(token),
    });
    if (!res.ok) return [];
    return (await res.json()) as ChatMemoryItem[];
  } catch {
    return [];
  }
}

export async function deleteMemoryItem(id: string): Promise<void> {
  const token = getToken();
  if (!token) return;
  const res = await fetch(`${AI_URL}/chat/memory/${id}`, {
    method: "DELETE",
    headers: baseHeaders(token),
  });
  if (!res.ok) {
    throw new ChatRequestError("chat.error.http", { status: res.status });
  }
}

export async function saveMemoryItem(
  key: string,
  value: string,
): Promise<void> {
  const token = getToken();
  if (!token) return;
  const res = await fetch(`${AI_URL}/chat/memory`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ key: key.trim(), value: value.trim() }),
  });
  if (!res.ok) {
    const detail = await readErrorDetail(res);
    throw detail
      ? new ChatServerError(detail)
      : new ChatRequestError("chat.error.http", { status: res.status });
  }
}

export async function* streamChat(
  messages: ChatMessage[],
): AsyncGenerator<ChatEvent> {
  const token = getToken();
  if (!token) {
    yield {
      type: "error",
      messageKey: "chat.error.noSession",
    };
    return;
  }

  const trimmed = messages.slice(-10);
  const lastUserMessage = [...trimmed].reverse().find((m) => m.role === "user");
  if (!lastUserMessage) {
    yield { type: "error", messageKey: "chat.error.noMessage" };
    return;
  }

  let response: Response;
  try {
    response = await fetch(`${AI_URL}/chat`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ message: lastUserMessage.content }),
    });
  } catch {
    yield {
      type: "error",
      messageKey: "chat.error.connect",
    };
    return;
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    yield detail
      ? { type: "error", message: detail, status: response.status }
      : {
          type: "error",
          messageKey: "chat.error.http",
          status: response.status,
        };
    return;
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedTerminal = false;
  let cardsInTurn = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const event: ChatEvent = JSON.parse(line.slice(6));
          if (event.type === "card") {
            // An invalid card (or a fifth one) is skipped, never thrown.
            const card = parseCard(event.card);
            if (!card || cardsInTurn >= MAX_CARDS_PER_MESSAGE) continue;
            cardsInTurn += 1;
            yield { type: "card", card };
            continue;
          }
          yield event;
          if (event.type === "done" || event.type === "error") {
            receivedTerminal = true;
            return;
          }
        } catch {
          // ignore malformed lines
        }
      }
    }
  } catch {
    // Network error mid-stream: surface it below as a terminal event.
  }

  // The stream closed without a "done"/"error" event (backend crash, dropped
  // connection, cold-start timeout). Emit a synthetic error so the caller can
  // always leave the loading state instead of hanging in "thinking" forever.
  if (!receivedTerminal) {
    yield {
      type: "error",
      messageKey: "chat.error.connectionLost",
    };
  }
}
