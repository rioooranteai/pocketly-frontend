import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AssistantMessage } from "@/types/api";

interface AssistantState {
  messages: AssistantMessage[];
  /** Where the server keeps this conversation; null until the first answer. */
  conversationId: string | null;
  /**
   * Goes up on every start-over, so an answer still on its way from
   * before it can tell it no longer belongs here.
   */
  session: number;
  add: (message: AssistantMessage) => void;
  setConversationId: (id: string) => void;
  /** Starts over; the conversation so far stays in the history. */
  clear: () => void;
}

/**
 * The open conversation, kept for this browser tab (sessionStorage):
 * moving between pages doesn't lose it. Past ones live on the server
 * (Asisten's history), not here.
 */
export const useAssistantStore = create<AssistantState>()(
  persist(
    (set) => ({
      messages: [],
      conversationId: null,
      session: 0,
      add: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),
      setConversationId: (conversationId) => set({ conversationId }),
      clear: () =>
        set((state) => ({
          messages: [],
          conversationId: null,
          session: state.session + 1,
        })),
    }),
    {
      name: "pocketly-assistant",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
