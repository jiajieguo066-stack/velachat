import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const agentId = url.searchParams.get("agentId");
    let sql = `SELECT c.*, a.name as agent_name,
      (SELECT content FROM messages m WHERE m.conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
      FROM conversations c JOIN agents a ON a.id = c.agent_id
      WHERE c.workspace_id = ?`;
    const args: unknown[] = [user.workspace.id];
    if (status) {
      sql += ` AND c.status = ?`;
      args.push(status);
    }
    if (agentId) {
      sql += ` AND c.agent_id = ?`;
      args.push(agentId);
    }
    sql += ` ORDER BY c.updated_at DESC LIMIT 200`;
    const conversations = getDb().prepare(sql).all(...args);
    return json({ conversations });
  } catch (err) {
    return errorResponse(err);
  }
}
