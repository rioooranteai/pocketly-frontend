import { describe, expect, it } from "vitest";

import { useAssistantStore } from "@/stores/assistant";
import { endSession, useAuthStore } from "@/stores/auth";
import { useDraftStore, useMemoryDraftStore } from "@/stores/drafts";

describe("endSession", () => {
  it("leaves nothing of this user for the next one", () => {
    useAuthStore.setState({ token: "t", user: { name: "A", email: "a@x" } });
    useAssistantStore.getState().add({
      id: "m1",
      role: "user",
      text: "Utangku berapa?",
      created_at: "2026-11-28T10:00:00+07:00",
    });
    useDraftStore.getState().setField("income:add:recurring", "name", "Gaji");
    useMemoryDraftStore.getState().setField("wish:add", "photo", "blob:x");

    endSession();

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAssistantStore.getState().messages).toEqual([]);
    expect(useDraftStore.getState().drafts).toEqual({});
    expect(useMemoryDraftStore.getState().drafts).toEqual({});
  });
});
