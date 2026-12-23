import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { seedIfNeeded } from "./seed";

const DEFAULT_PATH = path.join(process.cwd(), "data", "velachat.db");

let dbInstance: Database.Database | null = null;
let seeded = false;

export function dbPath() {
  return process.env.DATABASE_PATH || DEFAULT_PATH;
}

export function getDb() {
  if (dbInstance) return dbInstance;
  const file = dbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  dbInstance = db;
  if (!seeded && process.env.SKIP_SEED !== "1") {
    seedIfNeeded(db);
    seeded = true;
  }
  return db;
}

export function resetDbForTests(file: string) {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  seeded = false;
  process.env.DATABASE_PATH = file;
  process.env.SKIP_SEED = "1";
  if (fs.existsSync(file)) fs.unlinkSync(file);
  const db = getDb();
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    seeded = false;
  }
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      locale TEXT DEFAULT 'en',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      plan TEXT NOT NULL DEFAULT 'free',
      billing_interval TEXT DEFAULT 'monthly',
      currency TEXT DEFAULT 'USD',
      vat_id TEXT,
      tax_country TEXT,
      timezone TEXT DEFAULT 'UTC',
      locale TEXT DEFAULT 'en',
      data_residency TEXT DEFAULT 'eu',
      white_label_addon INTEGER DEFAULT 0,
      credits_used INTEGER DEFAULT 0,
      credits_period_start TEXT NOT NULL,
      stripe_customer_id TEXT,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workspace_members (
      workspace_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      PRIMARY KEY (workspace_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      system_prompt TEXT NOT NULL,
      personality TEXT DEFAULT 'professional',
      temperature REAL DEFAULT 0.3,
      model TEXT DEFAULT 'gpt-5.4-mini',
      auto_translate INTEGER DEFAULT 1,
      languages TEXT DEFAULT 'en,es,fr,de,ja,zh',
      fallback_message TEXT,
      escalation_enabled INTEGER DEFAULT 1,
      escalation_keywords TEXT DEFAULT 'human,agent,representative,person',
      is_public INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS widget_settings (
      agent_id TEXT PRIMARY KEY,
      primary_color TEXT DEFAULT '#1F6FEB',
      theme TEXT DEFAULT 'light',
      bubble_icon TEXT DEFAULT 'chat',
      position TEXT DEFAULT 'right',
      welcome_message TEXT,
      starters TEXT,
      avatar_label TEXT,
      lead_capture INTEGER DEFAULT 1,
      lead_capture_after INTEGER DEFAULT 2,
      remove_branding INTEGER DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS knowledge_sources (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      source_url TEXT,
      content TEXT NOT NULL,
      char_count INTEGER NOT NULL,
      chunk_count INTEGER NOT NULL,
      status TEXT DEFAULT 'ready',
      error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS knowledge_chunks (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      ordinal INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_fts USING fts5(
      chunk_id UNINDEXED,
      agent_id UNINDEXED,
      content,
      tokenize = 'porter'
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      visitor_id TEXT,
      channel TEXT DEFAULT 'widget',
      status TEXT DEFAULT 'open',
      locale TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      citations_json TEXT,
      sources_json TEXT,
      suggestions_json TEXT,
      credits INTEGER DEFAULT 0,
      latency_ms INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      conversation_id TEXT,
      name TEXT,
      email TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      prefix TEXT NOT NULL,
      key_hash TEXT NOT NULL,
      last_used_at TEXT,
      revoked_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhooks (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      url TEXT NOT NULL,
      events TEXT NOT NULL,
      secret TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS channels (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      agent_id TEXT,
      type TEXT NOT NULL,
      config_json TEXT NOT NULL,
      status TEXT DEFAULT 'configured',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS credit_events (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      agent_id TEXT,
      conversation_id TEXT,
      credits INTEGER NOT NULL,
      model TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_chunks_agent ON knowledge_chunks(agent_id);
    CREATE INDEX IF NOT EXISTS idx_sources_agent ON knowledge_sources(agent_id);
    CREATE INDEX IF NOT EXISTS idx_conv_agent ON conversations(agent_id);
    CREATE INDEX IF NOT EXISTS idx_msg_conv ON messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_leads_ws ON leads(workspace_id);
  `);
}

export type WorkspaceRow = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  billing_interval: string;
  currency: string;
  vat_id: string | null;
  tax_country: string | null;
  timezone: string;
  locale: string;
  data_residency: string;
  white_label_addon: number;
  credits_used: number;
  credits_period_start: string;
  stripe_customer_id: string | null;
  is_demo: number;
  created_at: string;
};

export type AgentRow = {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  system_prompt: string;
  personality: string;
  temperature: number;
  model: string;
  auto_translate: number;
  languages: string;
  fallback_message: string | null;
  escalation_enabled: number;
  escalation_keywords: string | null;
  is_public: number;
  created_at: string;
  updated_at: string;
};
