import { createContext } from "react";

/** What a card can do with the chat around it. */
export const ChatActions = createContext<{
  send: (message: string) => void;
  close: () => void;
  /** Puts text in the message box for the user to finish. */
  prefill: (text: string) => void;
  /** The newest plan card; older ones are replaced by it. */
  latestPlanId?: string;
}>({ send: () => {}, close: () => {}, prefill: () => {} });
