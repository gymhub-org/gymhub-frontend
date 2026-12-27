import { createContext } from "react";

/** What a card can do with the chat around it. */
export const ChatActions = createContext<{
  send: (message: string) => void;
  close: () => void;
}>({ send: () => {}, close: () => {} });
