import { useEffect, useRef } from "react";
import { useT } from "./I18nContext";

/**
 * Runs `callback` when the active language changes (not on mount). Used by the
 * screens that load names from the server, which come back in the request
 * language: switching language must refetch them so names change without a reload.
 */
export function useOnLocaleChange(callback: () => void): void {
  const { locale } = useT();
  const previous = useRef(locale);
  const latest = useRef(callback);
  latest.current = callback;

  useEffect(() => {
    if (previous.current === locale) return;
    previous.current = locale;
    latest.current();
  }, [locale]);
}
