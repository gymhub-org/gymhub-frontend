import { getToken } from "./tokenStore";
import { config } from "../config";
import type { MessageKey } from "../i18n";

const AI_URL = config.aiUrl;

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export type ChatEventType = "text" | "thinking" | "done" | "error";

export interface ChatEvent {
  type: ChatEventType;
  text?: string;
  message?: string;
  /** Bundle key of an error raised by the client itself (the UI translates it). */
  messageKey?: MessageKey;
  /** HTTP status when the error came from a rejected request. */
  status?: number;
}

/**
 * Reads the human-readable `detail` of an error response. FastAPI sends a
 * string for HTTPException and a list of `{ msg }` for validation errors (422).
 */
async function readErrorDetail(
  response: Response,
  fallback: string,
): Promise<string> {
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
    // use fallback
  }
  return fallback;
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}

export async function clearHistory(): Promise<void> {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${AI_URL}/chat/history`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    throw err instanceof Error ? err : new Error("Error al borrar historial");
  }
}

export async function getHistory(): Promise<ChatMessage[]> {
  const token = getToken();
  if (!token) return [];
  try {
    const res = await fetch(`${AI_URL}/chat/history`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    return (await res.json()) as ChatMessage[];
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
      headers: { Authorization: `Bearer ${token}` },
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
      headers: { Authorization: `Bearer ${token}` },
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
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

export async function saveMemoryItem(
  key: string,
  value: string,
): Promise<void> {
  const token = getToken();
  if (!token) return;
  const res = await fetch(`${AI_URL}/chat/memory`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ key: key.trim(), value: value.trim() }),
  });
  if (!res.ok) {
    throw new Error(await readErrorDetail(res, `HTTP ${res.status}`));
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
    const detail = await readErrorDetail(response, `Error ${response.status}`);
    yield { type: "error", message: detail, status: response.status };
    return;
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedTerminal = false;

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
