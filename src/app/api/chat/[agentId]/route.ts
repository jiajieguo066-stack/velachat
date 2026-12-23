import { runChat } from "@/lib/chat";
import { errorResponse, json } from "@/lib/http";
import { getDb } from "@/lib/db";

export async function POST(req: Request, ctx: { params: Promise<{ agentId: string }> }) {
  try {
    const { agentId } = await ctx.params;
    const body = (await req.json()) as {
      message?: string;
      conversationId?: string;
      visitorId?: string;
      locale?: string;
      channel?: string;
    };
    const result = await runChat({
      agentId,
      message: body.message || "",
      conversationId: body.conversationId,
      visitorId: body.visitorId,
      locale: body.locale,
      channel: body.channel || "widget",
    });
    return json(result);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function GET(req: Request, ctx: { params: Promise<{ agentId: string }> }) {
  try {
    const { agentId } = await ctx.params;
    const url = new URL(req.url);
    const conversationId = url.searchParams.get("conversationId");
    if (!conversationId) return json({ error: "conversationId required" }, 400);
    const db = getDb();
    const conv = db
      .prepare(`SELECT * FROM conversations WHERE id = ? AND agent_id = ?`)
      .get(conversationId, agentId);
    if (!conv) return json({ error: "Conversation not found" }, 404);
    const messages = db
      .prepare(`SELECT id, role, content, citations_json, suggestions_json, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`)
      .all(conversationId);
    return json({ conversation: conv, messages });
  } catch (err) {
    return errorResponse(err);
  }
}
