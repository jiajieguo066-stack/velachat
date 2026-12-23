import { getDb } from "./db";
import { id, utcNow } from "./ids";
import { MODEL_CREDITS, planOf } from "./plans";

export function creditCost(model: string) {
  return MODEL_CREDITS[model] ?? 1;
}

export function remainingCredits(workspaceId: string) {
  const db = getDb();
  const ws = db.prepare(`SELECT plan, credits_used FROM workspaces WHERE id = ?`).get(workspaceId) as
    | { plan: string; credits_used: number }
    | undefined;
  if (!ws) return 0;
  return Math.max(0, planOf(ws.plan).credits - ws.credits_used);
}

export function consumeCredits(opts: {
  workspaceId: string;
  agentId: string;
  conversationId: string;
  model: string;
}) {
  const db = getDb();
  const cost = creditCost(opts.model);
  const remaining = remainingCredits(opts.workspaceId);
  if (remaining < cost) {
    const err = new Error("Monthly message credit quota exhausted.");
    (err as Error & { status: number }).status = 402;
    throw err;
  }
  const now = utcNow();
  const tx = db.transaction(() => {
    db.prepare(`UPDATE workspaces SET credits_used = credits_used + ? WHERE id = ?`).run(
      cost,
      opts.workspaceId,
    );
    db.prepare(
      `INSERT INTO credit_events (id, workspace_id, agent_id, conversation_id, credits, model, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(id("crd"), opts.workspaceId, opts.agentId, opts.conversationId, cost, opts.model, now);
  });
  tx();
  return cost;
}
