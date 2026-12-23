import { getDb, type AgentRow } from "./db";
import { id, utcNow } from "./ids";
import { consumeCredits } from "./credits";
import { generateAnswer, type ChatTurn } from "./llm";
import { retrieve } from "./rag";
import { dispatchWebhooks } from "./webhooks";

export type ChatRequest = {
  agentId: string;
  message: string;
  conversationId?: string | null;
  visitorId?: string | null;
  locale?: string | null;
  channel?: string;
  skipCredits?: boolean;
};

export async function runChat(req: ChatRequest) {
  const db = getDb();
  const started = Date.now();
  const agent = db.prepare(`SELECT * FROM agents WHERE id = ?`).get(req.agentId) as AgentRow | undefined;
  if (!agent) {
    const err = new Error("Agent not found");
    (err as Error & { status: number }).status = 404;
    throw err;
  }
  const message = req.message.trim();
  if (!message) {
    const err = new Error("Message is required");
    (err as Error & { status: number }).status = 400;
    throw err;
  }

  let conversationId = req.conversationId || "";
  const now = utcNow();
  if (conversationId) {
    const existing = db
      .prepare(`SELECT id FROM conversations WHERE id = ? AND agent_id = ?`)
      .get(conversationId, agent.id);
    if (!existing) conversationId = "";
  }
  if (!conversationId) {
    conversationId = id("cnv");
    db.prepare(
      `INSERT INTO conversations (id, agent_id, workspace_id, visitor_id, channel, status, locale, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
    ).run(
      conversationId,
      agent.id,
      agent.workspace_id,
      req.visitorId || id("vis"),
      req.channel || "widget",
      req.locale || "en",
      now,
      now,
    );
  }

  db.prepare(
    `INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'user', ?, ?)`,
  ).run(id("msg"), conversationId, message, now);

  const history = db
    .prepare(
      `SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
    )
    .all(conversationId) as ChatTurn[];

  const chunks = retrieve(agent.id, message, 5);
  const answer = await generateAnswer({
    agentName: agent.name,
    systemPrompt: agent.system_prompt,
    personality: agent.personality,
    temperature: agent.temperature,
    model: agent.model,
    query: message,
    history: history.slice(0, -1),
    chunks,
    locale: req.locale,
    autoTranslate: !!agent.auto_translate,
    fallbackMessage: agent.fallback_message,
  });

  let credits = 0;
  if (!req.skipCredits) {
    credits = consumeCredits({
      workspaceId: agent.workspace_id,
      agentId: agent.id,
      conversationId,
      model: agent.model,
    });
  }

  const latency = Date.now() - started;
  const assistantId = id("msg");
  db.prepare(
    `INSERT INTO messages
      (id, conversation_id, role, content, citations_json, sources_json, suggestions_json, credits, latency_ms, created_at)
     VALUES (?, ?, 'assistant', ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    assistantId,
    conversationId,
    answer.content,
    JSON.stringify(answer.citations),
    JSON.stringify(chunks),
    JSON.stringify(answer.suggestions),
    credits,
    latency,
    utcNow(),
  );
  db.prepare(`UPDATE conversations SET updated_at = ?, locale = COALESCE(?, locale) WHERE id = ?`).run(
    utcNow(),
    req.locale || null,
    conversationId,
  );

  const keywords = (agent.escalation_keywords || "")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  const shouldEscalate =
    !!agent.escalation_enabled && keywords.some((k) => message.toLowerCase().includes(k));
  if (shouldEscalate) {
    db.prepare(`UPDATE conversations SET status = 'escalated', updated_at = ? WHERE id = ?`).run(
      utcNow(),
      conversationId,
    );
    await dispatchWebhooks(agent.workspace_id, "escalation", {
      conversationId,
      agentId: agent.id,
      message,
    });
  }

  const widget = db.prepare(`SELECT * FROM widget_settings WHERE agent_id = ?`).get(agent.id) as
    | { lead_capture: number; lead_capture_after: number }
    | undefined;
  const userTurns = history.filter((m) => m.role === "user").length;
  const lead = db
    .prepare(`SELECT id FROM leads WHERE conversation_id = ?`)
    .get(conversationId);
  const askLead =
    !!widget?.lead_capture && !lead && userTurns >= (widget.lead_capture_after || 2);

  return {
    conversationId,
    messageId: assistantId,
    answer: answer.content,
    citations: answer.citations,
    suggestions: answer.suggestions,
    sources: chunks.map((c) => ({
      sourceName: c.sourceName,
      sourceUrl: c.sourceUrl,
      score: Number(c.score.toFixed(4)),
      excerpt: c.content.slice(0, 280),
    })),
    credits,
    latencyMs: latency,
    usedFallback: answer.usedFallback,
    escalated: shouldEscalate,
    askLead,
    escalationEnabled: !!agent.escalation_enabled,
  };
}

export function captureLead(opts: {
  agentId: string;
  conversationId?: string | null;
  name: string;
  email: string;
}) {
  const db = getDb();
  const agent = db.prepare(`SELECT * FROM agents WHERE id = ?`).get(opts.agentId) as AgentRow | undefined;
  if (!agent) throw new Error("Agent not found");
  const leadId = id("led");
  db.prepare(
    `INSERT INTO leads (id, workspace_id, agent_id, conversation_id, name, email, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    leadId,
    agent.workspace_id,
    agent.id,
    opts.conversationId || null,
    opts.name.trim(),
    opts.email.trim().toLowerCase(),
    utcNow(),
  );
  void dispatchWebhooks(agent.workspace_id, "lead", {
    leadId,
    name: opts.name,
    email: opts.email,
    conversationId: opts.conversationId,
  });
  return { id: leadId };
}

export function escalateConversation(conversationId: string) {
  const db = getDb();
  const conv = db.prepare(`SELECT * FROM conversations WHERE id = ?`).get(conversationId) as
    | { id: string; workspace_id: string; agent_id: string }
    | undefined;
  if (!conv) throw new Error("Conversation not found");
  db.prepare(`UPDATE conversations SET status = 'escalated', updated_at = ? WHERE id = ?`).run(
    utcNow(),
    conversationId,
  );
  void dispatchWebhooks(conv.workspace_id, "escalation", {
    conversationId,
    agentId: conv.agent_id,
  });
  return conv;
}

export function postHumanReply(conversationId: string, content: string) {
  const db = getDb();
  const conv = db.prepare(`SELECT * FROM conversations WHERE id = ?`).get(conversationId);
  if (!conv) throw new Error("Conversation not found");
  const msgId = id("msg");
  db.prepare(
    `INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'human', ?, ?)`,
  ).run(msgId, conversationId, content.trim(), utcNow());
  db.prepare(`UPDATE conversations SET status = 'escalated', updated_at = ? WHERE id = ?`).run(
    utcNow(),
    conversationId,
  );
  return { id: msgId };
}
