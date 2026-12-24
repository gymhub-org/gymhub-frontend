import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "../../../config";

const AI_HEALTH_URL = `${config.aiUrl}/health`;
// How often to poll the ai-server while it wakes up (Render cold-start).
const HEALTH_POLL_INTERVAL_MS = 3000;
// Don't flash the "waking up" state for a fast response.
const WAKEUP_SHOW_DELAY_MS = 1500;
const HEALTH_CHECK_TIMEOUT_MS = 5000;
// After this long without a healthy answer the wake-up is reported as failed.
export const WAKEUP_FAIL_SECONDS = 75;

export interface AiWakeup {
  aiReady: boolean;
  aiWaking: boolean;
  aiElapsed: number;
  /** The ai-server never became healthy within the expected window. */
  aiFailed: boolean;
  retry: () => void;
}

/**
 * Polls the ai-server health endpoint while the chat is open, because a cold
 * start on Render can take up to a minute. Closing the panel resets it.
 */
export function useAiWakeup(open: boolean): AiWakeup {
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

  const retry = useCallback(() => {
    aiReadyRef.current = false;
    setAiReady(false);
    setAiWaking(false);
    setAiElapsed(0);
    setRetryKey((k) => k + 1);
  }, []);

  const aiFailed = !aiReady && aiElapsed >= WAKEUP_FAIL_SECONDS;
  return { aiReady, aiWaking, aiElapsed, aiFailed, retry };
}
