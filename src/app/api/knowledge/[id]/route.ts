import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { removeSource } from "@/lib/ingest";
import { retrainSource } from "@/lib/rag";

function ownedSource(workspaceId: string, sourceId: string) {
  return getDb()
    .prepare(
      `SELECT s.* FROM knowledge_sources s JOIN agents a ON a.id = s.agent_id WHERE s.id = ? AND a.workspace_id = ?`,
    )
    .get(sourceId, workspaceId);
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    if (!ownedSource(user.workspace.id, id)) return json({ error: "Source not found" }, 404);
    removeSource(id);
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    if (!ownedSource(user.workspace.id, id)) return json({ error: "Source not found" }, 404);
    const url = new URL(req.url);
    if (url.searchParams.get("action") === "retrain") {
      const chunks = retrainSource(id);
      return json({ ok: true, chunks });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    return errorResponse(err);
  }
}
