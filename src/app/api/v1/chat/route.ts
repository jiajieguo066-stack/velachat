import { authenticateApiKey } from "@/lib/auth";
import { runChat } from "@/lib/chat";
import { getDb } from "@/lib/db";
import { errorResponse, json } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const key = authenticateApiKey(req.headers.get("authorization"));
    if (!key) return json({ error: "Invalid API key" }, 401);
    const body = (await req.json()) as {
      agentId?: string;
      message?: string;
      conversationId?: string;
      locale?: string;
    };
    if (!body.agentId) return json({ error: "agentId required" }, 400);
    const agent = getDb()
      .prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`)
      .get(body.agentId, key.workspace_id);
    if (!agent) return json({ error: "Agent not found in this workspace" }, 404);
    const result = await runChat({
      agentId: body.agentId,
      message: body.message || "",
      conversationId: body.conversationId,
      locale: body.locale,
      channel: "api",
    });
    return json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
