import { useRef, useState } from "react";

export interface CardOutcome<T> {
  result: T;
  at: Date;
}

/** What each card already did in this session: the message list unmounts with the panel. */
const done = new Map<string, CardOutcome<unknown>>();

/** The backend's `detail`: a sentence, or the list of a validation error. */
const reason = (error: unknown): string => {
  const detail = (error as { response?: { data?: { detail?: unknown } } })
    ?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  const first = Array.isArray(detail) ? (detail[0] as { msg?: unknown }) : null;
  return typeof first?.msg === "string" ? first.msg : "";
};

/**
 * The life of a card button: idle, loading, then success or error. A click while loading or after success
 * does nothing; a retry runs the same action, so the card id stays the idempotency key.
 */
export function useCardAction<T>(cardId: string, action: () => Promise<T>) {
  const [outcome, setOutcome] = useState(
    () => done.get(cardId) as CardOutcome<T> | undefined,
  );
  const [failure, setFailure] = useState<string>();
  const [loading, setLoading] = useState(false);
  const running = useRef(false);

  const run = async () => {
    if (running.current || outcome) return;
    running.current = true;
    setLoading(true);
    setFailure(undefined);
    try {
      const next = { result: await action(), at: new Date() };
      done.set(cardId, next);
      setOutcome(next);
    } catch (error) {
      setFailure(reason(error));
    } finally {
      running.current = false;
      setLoading(false);
    }
  };

  const status = outcome
    ? "success"
    : loading
      ? "loading"
      : failure === undefined
        ? "idle"
        : "error";

  return { status, outcome, detail: failure, run } as const;
}
