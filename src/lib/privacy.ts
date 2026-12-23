import { getDb } from "./db";
import { utcNow } from "./ids";

export function exportWorkspace(workspaceId: string) {
  const db = getDb();
  const workspace = db.prepare(`SELECT * FROM workspaces WHERE id = ?`).get(workspaceId);
  const members = db
    .prepare(
      `SELECT u.id, u.email, u.name, m.role FROM workspace_members m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ?`,
    )
    .all(workspaceId);
  const agents = db.prepare(`SELECT * FROM agents WHERE workspace_id = ?`).all(workspaceId);
  const agentIds = (agents as { id: string }[]).map((a) => a.id);
  const sources = agentIds.length
    ? db
        .prepare(
          `SELECT * FROM knowledge_sources WHERE agent_id IN (${agentIds.map(() => "?").join(",")})`,
        )
        .all(...agentIds)
    : [];
  const conversations = db.prepare(`SELECT * FROM conversations WHERE workspace_id = ?`).all(workspaceId);
  const convIds = (conversations as { id: string }[]).map((c) => c.id);
  const messages = convIds.length
    ? db
        .prepare(`SELECT * FROM messages WHERE conversation_id IN (${convIds.map(() => "?").join(",")})`)
        .all(...convIds)
    : [];
  const leads = db.prepare(`SELECT * FROM leads WHERE workspace_id = ?`).all(workspaceId);
  return {
    exportedAt: utcNow(),
    workspace,
    members,
    agents,
    sources,
    conversations,
    messages,
    leads,
  };
}

export function eraseWorkspaceData(workspaceId: string) {
  const db = getDb();
  const ws = db.prepare(`SELECT is_demo FROM workspaces WHERE id = ?`).get(workspaceId) as
    | { is_demo: number }
    | undefined;
  if (!ws) throw new Error("Workspace not found");
  if (ws.is_demo) throw new Error("The shared demo workspace cannot be erased.");
  const agents = db.prepare(`SELECT id FROM agents WHERE workspace_id = ?`).all(workspaceId) as { id: string }[];
  const convs = db.prepare(`SELECT id FROM conversations WHERE workspace_id = ?`).all(workspaceId) as { id: string }[];
  const tx = db.transaction(() => {
    for (const c of convs) db.prepare(`DELETE FROM messages WHERE conversation_id = ?`).run(c.id);
    db.prepare(`DELETE FROM conversations WHERE workspace_id = ?`).run(workspaceId);
    db.prepare(`DELETE FROM leads WHERE workspace_id = ?`).run(workspaceId);
    db.prepare(`DELETE FROM credit_events WHERE workspace_id = ?`).run(workspaceId);
    for (const a of agents) {
      const chunks = db.prepare(`SELECT id FROM knowledge_chunks WHERE agent_id = ?`).all(a.id) as { id: string }[];
      for (const ch of chunks) db.prepare(`DELETE FROM knowledge_fts WHERE chunk_id = ?`).run(ch.id);
      db.prepare(`DELETE FROM knowledge_chunks WHERE agent_id = ?`).run(a.id);
      db.prepare(`DELETE FROM knowledge_sources WHERE agent_id = ?`).run(a.id);
      db.prepare(`DELETE FROM widget_settings WHERE agent_id = ?`).run(a.id);
    }
    db.prepare(`DELETE FROM agents WHERE workspace_id = ?`).run(workspaceId);
    db.prepare(`DELETE FROM api_keys WHERE workspace_id = ?`).run(workspaceId);
    db.prepare(`DELETE FROM webhooks WHERE workspace_id = ?`).run(workspaceId);
    db.prepare(`DELETE FROM channels WHERE workspace_id = ?`).run(workspaceId);
  });
  tx();
  return { erasedAt: utcNow() };
}
