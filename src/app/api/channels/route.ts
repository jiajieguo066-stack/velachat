import { brand } from "../../../../brand.config";
import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { id, utcNow } from "@/lib/ids";

const TYPES = ["whatsapp", "telegram", "instagram", "slack", "shopify", "zendesk", "mcp"];

export async function GET() {
  try {
    const user = await requireUser();
    const channels = getDb()
      .prepare(`SELECT * FROM channels WHERE workspace_id = ? ORDER BY type`)
      .all(user.workspace.id);
    return json({
      channels,
      mcp: {
        endpoint: `${brand.url}/api/mcp`,
        transport: "streamable-http",
        auth: "workspace API key",
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = (await req.json()) as { type?: string; agentId?: string; config?: Record<string, unknown> };
    if (!body.type || !TYPES.includes(body.type)) return json({ error: "Unknown channel" }, 400);
    const existing = getDb()
      .prepare(`SELECT id FROM channels WHERE workspace_id = ? AND type = ?`)
      .get(user.workspace.id, body.type) as { id: string } | undefined;
    if (existing) {
      getDb()
        .prepare(`UPDATE channels SET agent_id = ?, config_json = ?, status = 'configured' WHERE id = ?`)
        .run(body.agentId || null, JSON.stringify(body.config || {}), existing.id);
      return json({ id: existing.id });
    }
    const channelId = id("chn");
    getDb()
      .prepare(
        `INSERT INTO channels (id, workspace_id, agent_id, type, config_json, status, created_at) VALUES (?, ?, ?, ?, ?, 'configured', ?)`,
      )
      .run(channelId, user.workspace.id, body.agentId || null, body.type, JSON.stringify(body.config || {}), utcNow());
    return json({ id: channelId });
  } catch (err) {
    return errorResponse(err);
  }
}
