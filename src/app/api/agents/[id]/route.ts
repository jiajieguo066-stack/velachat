import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { utcNow } from "@/lib/ids";

function owned(workspaceId: string, agentId: string) {
  return getDb()
    .prepare(`SELECT * FROM agents WHERE id = ? AND workspace_id = ?`)
    .get(agentId, workspaceId);
}

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const agent = owned(user.workspace.id, id);
    if (!agent) return json({ error: "Agent not found" }, 404);
    const widget = getDb().prepare(`SELECT * FROM widget_settings WHERE agent_id = ?`).get(id);
    const sources = getDb()
      .prepare(`SELECT id, type, name, source_url, char_count, chunk_count, status, error, created_at, updated_at FROM knowledge_sources WHERE agent_id = ? ORDER BY created_at DESC`)
      .all(id);
    return json({ agent, widget, sources });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    if (!owned(user.workspace.id, id)) return json({ error: "Agent not found" }, 404);
    const body = (await req.json()) as Record<string, unknown>;
    const fields = [
      "name",
      "description",
      "system_prompt",
      "personality",
      "temperature",
      "model",
      "auto_translate",
      "languages",
      "fallback_message",
      "escalation_enabled",
      "escalation_keywords",
      "is_public",
    ];
    const sets: string[] = [];
    const values: unknown[] = [];
    for (const field of fields) {
      if (field in body) {
        sets.push(`${field} = ?`);
        values.push(body[field]);
      }
    }
    if (sets.length) {
      values.push(utcNow(), id);
      getDb()
        .prepare(`UPDATE agents SET ${sets.join(", ")}, updated_at = ? WHERE id = ?`)
        .run(...values);
    }
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    if (!owned(user.workspace.id, id)) return json({ error: "Agent not found" }, 404);
    const db = getDb();
    const chunks = db.prepare(`SELECT id FROM knowledge_chunks WHERE agent_id = ?`).all(id) as { id: string }[];
    const tx = db.transaction(() => {
      for (const c of chunks) db.prepare(`DELETE FROM knowledge_fts WHERE chunk_id = ?`).run(c.id);
      db.prepare(`DELETE FROM knowledge_chunks WHERE agent_id = ?`).run(id);
      db.prepare(`DELETE FROM knowledge_sources WHERE agent_id = ?`).run(id);
      db.prepare(`DELETE FROM widget_settings WHERE agent_id = ?`).run(id);
      db.prepare(`DELETE FROM agents WHERE id = ?`).run(id);
    });
    tx();
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
