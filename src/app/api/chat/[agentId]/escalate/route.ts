import { escalateConversation } from "@/lib/chat";
import { errorResponse, json } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { conversationId?: string };
    if (!body.conversationId) return json({ error: "conversationId required" }, 400);
    const conv = escalateConversation(body.conversationId);
    return json({ ok: true, conversation: conv });
  } catch (err) {
    return errorResponse(err);
  }
}
