import { authenticateApiKey } from "@/lib/auth";
import { runChat } from "@/lib/chat";
import { getDb } from "@/lib/db";
import { json } from "@/lib/http";
import { retrieve } from "@/lib/rag";

export async function GET() {
  return json({
    name: "VelaChat MCP",
    protocol: "mcp",
    tools: ["chat", "search_knowledge", "list_leads"],
  });
}

export async function POST(req: Request) {
  const key = authenticateApiKey(req.headers.get("authorization"));
  if (!key) return json({ error: "Invalid API key" }, 401);
  const body = (await req.json()) as { tool?: string; agentId?: string; query?: string; message?: string };
  const db = getDb();
  if (body.tool === "search_knowledge" && body.agentId && body.query) {
    const agent = db.prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`).get(body.agentId, key.workspace_id);
    if (!agent) return json({ error: "Agent not found" }, 404);
    return json({ results: retrieve(body.agentId, body.query, 5) });
  }
  if (body.tool === "list_leads") {
    const leads = db.prepare(`SELECT name, email, created_at FROM leads WHERE workspace_id = ?`).all(key.workspace_id);
    return json({ leads });
  }
  if (body.tool === "chat" && body.agentId && body.message) {
    const agent = db.prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`).get(body.agentId, key.workspace_id);
    if (!agent) return json({ error: "Agent not found" }, 404);
    const result = await runChat({ agentId: body.agentId, message: body.message, channel: "mcp" });
    return json(result);
  }
  return json({ error: "Unknown tool" }, 400);
}
