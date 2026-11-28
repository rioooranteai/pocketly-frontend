import { useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Unsaved form input, kept while a modal is closed so nothing typed is
 * lost to a stray click outside. One draft per form, keyed by the caller
 * (e.g. "income:add", "deposit:<fund id>"); each draft is a bag of fields.
 *
 * Two stores: `useDraftStore` is copied to sessionStorage, so drafts
 * survive a reload but end with the tab; `useMemoryDraftStore` holds what
 * is too big for storage (photos) and lasts until a reload.
 */

type Fields = Record<string, unknown>;

interface DraftState {
  drafts: Record<string, Fields>;
  setField: (key: string, field: string, value: unknown) => void;
  clearDraft: (key: string) => void;
}

function draftState(
  set: (fn: (state: DraftState) => Partial<DraftState>) => void
): DraftState {
  return {
    drafts: {},
    setField: (key, field, value) =>
      set((state) => ({
        drafts: {
          ...state.drafts,
          [key]: { ...state.drafts[key], [field]: value },
        },
      })),
    clearDraft: (key) =>
      set((state) => {
        const rest = { ...state.drafts };
        delete rest[key];
        return { drafts: rest };
      }),
  };
}

export const useDraftStore = create<DraftState>()(
  persist((set) => draftState(set), {
    name: "pocketly-drafts",
    storage: createJSONStorage(() => sessionStorage),
  })
);

export const useMemoryDraftStore = create<DraftState>()((set) =>
  draftState(set)
);

/** Clears a form's draft in both stores — call it once the form is saved. */
export function clearDraft(key: string) {
  useDraftStore.getState().clearDraft(key);
  useMemoryDraftStore.getState().clearDraft(key);
}

/** Whether a form has anything saved from before. */
export function hasDraft(key: string): boolean {
  const saved = useDraftStore.getState().drafts[key];
  return saved !== undefined && Object.keys(saved).length > 0;
}

type SetValue<T> = (value: T | ((previous: T) => T)) => void;

/**
 * Like `useState` for one form field, but kept in the draft `key` so it
 * outlives the modal. Without a key it is a plain `useState` — forms that
 * edit saved records don't keep drafts. `memory` keeps the field out of
 * sessionStorage (for large values such as photos).
 */
export function useDraftField<T>(
  key: string | undefined,
  field: string,
  initial: T | (() => T),
  { memory = false }: { memory?: boolean } = {}
): [T, SetValue<T>] {
  const store = memory ? useMemoryDraftStore : useDraftStore;
  // Plain state without a key; with one, it only holds the first value,
  // which a cleared draft falls back to.
  const [local, setLocal] = useState<T>(initial);
  const stored = store((state) =>
    key ? (state.drafts[key]?.[field] as T | undefined) : undefined
  );

  if (!key) return [local, setLocal];

  const value = stored === undefined ? local : stored;
  const setValue: SetValue<T> = (next) => {
    const current =
      (store.getState().drafts[key]?.[field] as T | undefined) ?? local;
    const resolved =
      typeof next === "function" ? (next as (previous: T) => T)(current) : next;
    store.getState().setField(key, field, resolved);
  };
  return [value, setValue];
}
