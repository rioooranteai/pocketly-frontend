import { create } from "zustand";

/**
 * Modals that open by themselves (an agent report, the "Update catatan"
 * reminder) take turns, so the user never gets one stacked on another.
 * Whoever holds the slot shows; the others wait until it is released.
 */
interface AutoModalState {
  owner: string | null;
  /** Takes the slot if it is free (or already this id's); true when held. */
  claim: (id: string) => boolean;
  release: (id: string) => void;
}

export const useAutoModal = create<AutoModalState>()((set, get) => ({
  owner: null,
  claim: (id) => {
    const { owner } = get();
    if (owner !== null && owner !== id) return false;
    if (owner === null) set({ owner: id });
    return true;
  },
  release: (id) => {
    if (get().owner === id) set({ owner: null });
  },
}));
