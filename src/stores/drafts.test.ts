import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  clearDraft,
  hasDraft,
  useDraftField,
  useDraftStore,
} from "@/stores/drafts";

beforeEach(() => {
  useDraftStore.setState({ drafts: {} });
  sessionStorage.clear();
});

describe("draft fields", () => {
  it("outlive the form and come back when it reopens", () => {
    const first = renderHook(() => useDraftField("income:add", "name", ""));
    act(() => first.result.current[1]("Gaji"));
    first.unmount();

    const again = renderHook(() => useDraftField("income:add", "name", ""));
    expect(again.result.current[0]).toBe("Gaji");
    expect(hasDraft("income:add")).toBe(true);
    expect(sessionStorage.getItem("pocketly-drafts")).toContain("Gaji");
  });

  it("fall back to the starting value once cleared", () => {
    const field = renderHook(() => useDraftField("bill:add", "times", "6"));
    act(() => field.result.current[1]((n) => n + "0"));
    expect(field.result.current[0]).toBe("60");
    act(() => clearDraft("bill:add"));
    expect(field.result.current[0]).toBe("6");
    expect(hasDraft("bill:add")).toBe(false);
  });

  it("stay plain state without a key", () => {
    const field = renderHook(() => useDraftField(undefined, "name", "x"));
    act(() => field.result.current[1]("y"));
    expect(field.result.current[0]).toBe("y");
    expect(useDraftStore.getState().drafts).toEqual({});
  });
});
