import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { brand } from "../../brand.config";
import { getDb, type WorkspaceRow } from "./db";
import { id, randomToken, sha256, utcNow } from "./ids";

export const SESSION_COOKIE = `${brand.cookiePrefix}_session`;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  locale: string;
  workspace: WorkspaceRow;
  role: string;
};

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export function createSession(userId: string) {
  const db = getDb();
  const token = randomToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`,
  ).run(id("ses"), userId, sha256(token), expires, utcNow());
  return { token, expires };
}

export function destroySession(token: string) {
  getDb().prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(sha256(token));
}

export function userFromToken(token?: string | null): SessionUser | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.locale, m.role, m.workspace_id
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       JOIN workspace_members m ON m.user_id = u.id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(sha256(token), utcNow()) as
    | { id: string; email: string; name: string; locale: string; role: string; workspace_id: string }
    | undefined;
  if (!row) return null;
  const workspace = db
    .prepare(`SELECT * FROM workspaces WHERE id = ?`)
    .get(row.workspace_id) as WorkspaceRow | undefined;
  if (!workspace) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    locale: row.locale,
    role: row.role,
    workspace,
  };
}

export async function getSessionUser() {
  const jar = await cookies();
  return userFromToken(jar.get(SESSION_COOKIE)?.value);
}

export function authenticateApiKey(header?: string | null) {
  if (!header) return null;
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token.startsWith("vela_live_")) return null;
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM api_keys WHERE key_hash = ? AND revoked_at IS NULL`)
    .get(sha256(token)) as { id: string; workspace_id: string } | undefined;
  if (!row) return null;
  db.prepare(`UPDATE api_keys SET last_used_at = ? WHERE id = ?`).run(utcNow(), row.id);
  return row;
}

export function signup(opts: {
  email: string;
  password: string;
  name: string;
  workspaceName: string;
}) {
  const db = getDb();
  const email = opts.email.trim().toLowerCase();
  if (!email.includes("@") || opts.password.length < 8) {
    throw new Error("Use a valid email and a password of at least 8 characters.");
  }
  const exists = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (exists) throw new Error("An account with that email already exists.");
  const userId = id("usr");
  const workspaceId = id("wsp");
  const now = utcNow();
  const slug = `${opts.workspaceName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace"}-${workspaceId.slice(-4)}`;
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, locale, created_at) VALUES (?, ?, ?, ?, 'en', ?)`,
    ).run(userId, email, hashPassword(opts.password), opts.name.trim() || "Owner", now);
    db.prepare(
      `INSERT INTO workspaces
        (id, name, slug, plan, billing_interval, currency, timezone, locale, data_residency, credits_used, credits_period_start, is_demo, created_at)
       VALUES (?, ?, ?, 'free', 'monthly', 'USD', 'UTC', 'en', 'eu', 0, ?, 0, ?)`,
    ).run(workspaceId, opts.workspaceName.trim() || "My workspace", slug, now, now);
    db.prepare(
      `INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')`,
    ).run(workspaceId, userId);
  });
  tx();
  return { userId, workspaceId };
}

export function login(email: string, password: string) {
  const db = getDb();
  const user = db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email.trim().toLowerCase()) as { id: string; password_hash: string } | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw new Error("Invalid email or password.");
  }
  return user.id;
}

export function demoUserId() {
  const db = getDb();
  const user = db
    .prepare(`SELECT id FROM users WHERE email = ?`)
    .get(brand.demoEmail) as { id: string } | undefined;
  if (!user) throw new Error("Demo workspace is not seeded.");
  return user.id;
}
