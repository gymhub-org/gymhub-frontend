import { useCallback, useEffect, useState } from "react";
import { type ChatUsage, getUsage } from "../../../services/chat";

/** Message allowance of the user, with a once-per-second reset countdown. */
export function useChatUsage() {
  const [usage, setUsage] = useState<ChatUsage | null>(null);
  /** Milliseconds until the usage window resets; 0 when there is none. */
  const [timeLeft, setTimeLeft] = useState<number>(0);

  const refreshUsage = useCallback(() => {
    getUsage().then(setUsage);
  }, []);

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
  }, [usage?.reset_at, refreshUsage]);

  return { usage, setUsage, timeLeft, refreshUsage };
}
