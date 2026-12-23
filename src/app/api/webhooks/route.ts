import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { id, randomToken, utcNow } from "@/lib/ids";
import { planOf } from "@/lib/plans";

export async function GET() {
  try {
    const user = await requireUser();
    const webhooks = getDb()
      .prepare(`SELECT id, url, events, active, created_at FROM webhooks WHERE workspace_id = ?`)
      .all(user.workspace.id);
    return json({ webhooks });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!planOf(user.workspace.plan).webhooks) {
      return json({ error: "Webhooks require the Standard plan or above." }, 402);
    }
    const body = (await req.json()) as { url?: string; events?: string };
    if (!body.url) return json({ error: "URL required" }, 400);
    const hookId = id("whk");
    getDb()
      .prepare(
        `INSERT INTO webhooks (id, workspace_id, url, events, secret, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)`,
      )
      .run(hookId, user.workspace.id, body.url, body.events || "lead,escalation", randomToken(12), utcNow());
    return json({ id: hookId });
  } catch (err) {
    return errorResponse(err);
  }
}
