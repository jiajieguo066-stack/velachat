import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { id, utcNow } from "@/lib/ids";
import { planOf } from "@/lib/plans";

export async function GET() {
  try {
    const user = await requireUser();
    const agents = getDb()
      .prepare(
        `SELECT a.*, w.primary_color, w.theme,
          (SELECT COUNT(*) FROM knowledge_sources s WHERE s.agent_id = a.id) as source_count,
          (SELECT COALESCE(SUM(char_count),0) FROM knowledge_sources s WHERE s.agent_id = a.id) as char_count
         FROM agents a
         LEFT JOIN widget_settings w ON w.agent_id = a.id
         WHERE a.workspace_id = ?
         ORDER BY a.created_at ASC`,
      )
      .all(user.workspace.id);
    return json({ agents });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const plan = planOf(user.workspace.plan);
    const count = (
      getDb().prepare(`SELECT COUNT(*) as n FROM agents WHERE workspace_id = ?`).get(user.workspace.id) as {
        n: number;
      }
    ).n;
    if (count >= plan.agents) return json({ error: `The ${plan.name} plan includes ${plan.agents} agent(s).` }, 402);
    const body = (await req.json()) as { name?: string; description?: string };
    const agentId = id("agt");
    const now = utcNow();
    const db = getDb();
    db.prepare(
      `INSERT INTO agents
        (id, workspace_id, name, description, system_prompt, personality, temperature, model, auto_translate, languages, fallback_message, escalation_enabled, escalation_keywords, is_public, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'professional', 0.3, 'gpt-5.4-mini', 1, 'en,es,fr,de,ja,zh', ?, 1, 'human,agent', 0, ?, ?)`,
    ).run(
      agentId,
      user.workspace.id,
      body.name || "Untitled agent",
      body.description || "",
      "You are a helpful support agent. Answer only from the knowledge base and cite sources.",
      "I could not find that in the knowledge base.",
      now,
      now,
    );
    db.prepare(
      `INSERT INTO widget_settings (agent_id, welcome_message, starters, avatar_label, updated_at)
       VALUES (?, ?, ?, 'AI', ?)`,
    ).run(agentId, "Hello — how can I help?", JSON.stringify(["What can you help with?"]), now);
    return json({ id: agentId });
  } catch (err) {
    return errorResponse(err);
  }
}
