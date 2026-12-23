import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { apiKeyPlain, id, sha256, utcNow } from "@/lib/ids";
import { planOf } from "@/lib/plans";

export async function GET() {
  try {
    const user = await requireUser();
    const keys = getDb()
      .prepare(
        `SELECT id, name, prefix, last_used_at, revoked_at, created_at FROM api_keys WHERE workspace_id = ? ORDER BY created_at DESC`,
      )
      .all(user.workspace.id);
    return json({ keys });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!planOf(user.workspace.plan).apiAccess) {
      return json({ error: "API access requires a paid plan." }, 402);
    }
    const body = (await req.json()) as { name?: string };
    const plain = apiKeyPlain();
    const keyId = id("key");
    getDb()
      .prepare(
        `INSERT INTO api_keys (id, workspace_id, name, prefix, key_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(keyId, user.workspace.id, body.name || "API key", plain.slice(0, 16), sha256(plain), utcNow());
    return json({ id: keyId, key: plain });
  } catch (err) {
    return errorResponse(err);
  }
}
