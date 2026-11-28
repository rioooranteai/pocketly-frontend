import { assistantReplyMock } from "@/mocks/assistant";
import { mockDb } from "@/mocks/db";
import { HttpResponse, delay, http } from "msw";
import type { AssistantChatRequest } from "@/types/api";
import { api, authError, fail, previewStatus } from "@/mocks/handlers/shared";

/** Proposed: Asisten's chat, answering from the user's own plan and Dompet. */
export const assistantHandlers = [
  // Proposed: the assistant, answering from the user's own plan and
  // Dompet. `?status=` mirrors /plan so its numbers match the preview.
  http.post(api("/assistant/chat"), async ({ request }) => {
    await delay(900);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as AssistantChatRequest;
    const last = body.messages?.[body.messages.length - 1];
    if (!last?.text?.trim()) return fail(400, "message must not be empty");
    const status = previewStatus(request);
    return HttpResponse.json({
      data: assistantReplyMock(body, status, new Date(), mockDb.list()),
    });
  }),
];
