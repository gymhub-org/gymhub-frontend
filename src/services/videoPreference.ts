import { useSyncExternalStore } from "react";

/**
 * Whether YouTube players may load without a click. It is a choice of this
 * browser, not of the account: what it allows is this device reaching YouTube.
 */
const KEY = "gymhub.youtube-autoload";
const listeners = new Set<() => void>();

const read = () => localStorage.getItem(KEY) === "1";

export function setVideoAutoload(allowed: boolean) {
  if (allowed) localStorage.setItem(KEY, "1");
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useVideoAutoload = () => useSyncExternalStore(subscribe, read);
