import fs from "fs";
import os from "os";
import path from "path";
import { resetDbForTests } from "../src/lib/db";
import { ingestSource } from "../src/lib/ingest";
import { id, utcNow } from "../src/lib/ids";

export function freshDb() {
  const file = path.join(os.tmpdir(), `vela-test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`);
  const db = resetDbForTests(file);
  return { db, file };
}

export function seedWorkspace(db: ReturnType<typeof resetDbForTests>, plan = "standard") {
  const now = utcNow();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, name, locale, created_at) VALUES ('usr_t', 't@example.com', 'x', 'Tester', 'en', ?)`,
  ).run(now);
  db.prepare(
    `INSERT INTO workspaces (id, name, slug, plan, billing_interval, currency, timezone, locale, data_residency, credits_used, credits_period_start, is_demo, created_at)
     VALUES ('wsp_t', 'Test', 'test', ?, 'monthly', 'USD', 'UTC', 'en', 'eu', 0, ?, 0, ?)`,
  ).run(plan, now, now);
  db.prepare(`INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ('wsp_t', 'usr_t', 'owner')`).run();
  db.prepare(
    `INSERT INTO agents (id, workspace_id, name, description, system_prompt, personality, temperature, model, auto_translate, languages, fallback_message, escalation_enabled, escalation_keywords, is_public, created_at, updated_at)
     VALUES ('agt_t', 'wsp_t', 'Test Agent', '', 'Answer from knowledge.', 'professional', 0.2, 'gpt-5.4-mini', 1, 'en', 'Unknown', 1, 'human', 1, ?, ?)`,
  ).run(now, now);
  db.prepare(
    `INSERT INTO widget_settings (agent_id, welcome_message, starters, avatar_label, updated_at) VALUES ('agt_t', 'Hello', '[]', 'TA', ?)`,
  ).run(now);
}

export async function addKnowledge(content: string) {
  return ingestSource({
    agentId: "agt_t",
    type: "text",
    name: "Handbook",
    content,
  });
}

export function cleanup(file: string) {
  for (const suffix of ["", "-wal", "-shm"]) {
    const p = file + suffix;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
}

export { id };
