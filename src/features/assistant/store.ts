import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AssistantMessage } from "@/types/api";

interface AssistantState {
  messages: AssistantMessage[];
  add: (message: AssistantMessage) => void;
  clear: () => void;
}

/**
 * The conversation, kept for this browser tab (sessionStorage): moving
 * between pages doesn't lose it, closing the tab starts fresh.
 */
export const useAssistantStore = create<AssistantState>()(
  persist(
    (set) => ({
      messages: [],
      add: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),
      clear: () => set({ messages: [] }),
    }),
    {
      name: "pocketly-assistant",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
