import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { postHumanReply } from "@/lib/chat";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const db = getDb();
    const conversation = db
      .prepare(`SELECT * FROM conversations WHERE id = ? AND workspace_id = ?`)
      .get(id, user.workspace.id);
    if (!conversation) return json({ error: "Conversation not found" }, 404);
    const messages = db
      .prepare(`SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`)
      .all(id);
    return json({ conversation, messages });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const conv = getDb()
      .prepare(`SELECT id FROM conversations WHERE id = ? AND workspace_id = ?`)
      .get(id, user.workspace.id);
    if (!conv) return json({ error: "Conversation not found" }, 404);
    const body = (await req.json()) as { content?: string };
    if (!body.content?.trim()) return json({ error: "Reply required" }, 400);
    const msg = postHumanReply(id, body.content);
    return json(msg);
  } catch (err) {
    return errorResponse(err);
  }
}
