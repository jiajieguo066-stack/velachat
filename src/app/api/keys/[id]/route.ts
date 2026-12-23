import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { utcNow } from "@/lib/ids";

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const result = getDb()
      .prepare(`UPDATE api_keys SET revoked_at = ? WHERE id = ? AND workspace_id = ? AND revoked_at IS NULL`)
      .run(utcNow(), id, user.workspace.id);
    if (!result.changes) return json({ error: "Key not found" }, 404);
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
