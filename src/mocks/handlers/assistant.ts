import { assistantReplyMock } from "@/mocks/assistant";
import {
  conversationMock,
  conversationsMock,
  keepExchangeMock,
  newConversationId,
} from "@/mocks/assistant/conversations";
import { mockDb } from "@/mocks/db";
import { HttpResponse, delay, http } from "msw";
import type { AssistantChatRequest } from "@/types/api";
import { api, authError, fail, previewStatus } from "@/mocks/handlers/shared";

/** Proposed: Asisten's chat and its history. */
export const assistantHandlers = [
  // The assistant, answering from the user's own plan and Dompet.
  // `?status=` mirrors /plan so its numbers match the preview. Every
  // exchange is kept in its conversation (a new one without an id).
  http.post(api("/assistant/chat"), async ({ request }) => {
    await delay(900);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const body = (await request.json()) as AssistantChatRequest;
    const last = body.messages?.[body.messages.length - 1];
    if (!last?.text?.trim()) return fail(400, "message must not be empty");
    const conversationId = body.conversation_id ?? newConversationId();
    const now = new Date();
    const answer = assistantReplyMock(
      { ...body, conversation_id: conversationId },
      previewStatus(request),
      now,
      mockDb.list()
    );
    keepExchangeMock(conversationId, last.text, answer, now);
    return HttpResponse.json({
      data: { ...answer, conversation_id: conversationId },
    });
  }),

  http.get(api("/assistant/conversations"), async ({ request }) => {
    await delay(300);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    return HttpResponse.json({
      data: { conversations: conversationsMock() },
    });
  }),

  http.get(api("/assistant/conversations/:id"), async ({ request, params }) => {
    await delay(300);
    const unauthorized = authError(request);
    if (unauthorized) return unauthorized;
    const conversation = conversationMock(String(params.id));
    if (!conversation) return fail(404, "conversation not found");
    return HttpResponse.json({ data: conversation });
  }),
];
