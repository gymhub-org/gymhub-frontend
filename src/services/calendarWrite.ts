/** Saves the session again; resolves to whether Google Calendar took it. */
type Retry = () => Promise<boolean>;

let listener: ((retry: Retry) => void) | null = null;

/** The one place that tells the person Calendar did not take a saved session. */
export function onCalendarWriteFailed(next: (retry: Retry) => void) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

export function reportCalendarWriteFailed(retry: Retry) {
  listener?.(retry);
}
