import type Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { brand } from "../../brand.config";
import { id, sha256, utcNow } from "./ids";
import { chunkText } from "./rag";

const NORTHLINE_KB = `
Northline Commerce Help Center

Shipping
Northline Commerce ships from Portland, Oregon. Standard shipping within the contiguous United States takes 3 to 5 business days and is free on orders over $75. Express shipping takes 1 to 2 business days and costs $18. Orders placed before 1:00 p.m. Pacific Time on a business day leave the warehouse the same day.

International shipping
Northline ships to Canada, the United Kingdom, Germany, France, Japan, and Australia. International delivery takes 7 to 14 business days. Duties and VAT are calculated at checkout for the United Kingdom and European Union. We do not currently ship to PO boxes outside the United States.

Returns
Northline accepts returns within 30 days of delivery. Items must be unworn, unwashed, and in original packaging with tags attached. Start a return from the order page or email returns@northline.example. Refunds are issued to the original payment method within 5 business days after the warehouse receives the item. Final-sale items marked Final Sale cannot be returned.

Exchanges
Size exchanges are free within the United States. If the requested size is unavailable, Northline issues a refund instead of a substitute item.

Payments
Northline accepts Visa, Mastercard, American Express, Apple Pay, Google Pay, and PayPal. We do not accept cash on delivery. Gift cards never expire and can be combined with one promotional code.

Warranty
Leather goods include a 2-year craftsmanship warranty covering stitching and hardware. The warranty does not cover normal wear, water damage, or unauthorized repairs.

Store hours
The Portland flagship at 418 NW 11th Avenue is open Monday through Saturday, 10:00 a.m. to 7:00 p.m. Pacific Time, and Sunday 11:00 a.m. to 6:00 p.m. Customer support chat is available 24/7. Phone support is available weekdays 8:00 a.m. to 6:00 p.m. Pacific Time at +1 (503) 555-0148.

Sizing
Northline footwear uses US sizing. If you are between sizes, choose the larger size for leather boots and the smaller size for knit sneakers. A printable size chart is available on every product page.

Order changes
You can change the shipping address within 45 minutes of placing an order. After that window the order is locked for fulfillment. Cancelled orders are refunded in full.

Sustainability
Northline packaging is plastic-free. Returns can be dropped at any Northline store or sent with the prepaid label included in the original shipment for US orders.
`.trim();

const ATLAS_KB = `
Atlas Cloud Support Handbook

Product
Atlas Cloud is a managed application platform for deploying APIs, workers, and static sites. Every workspace includes preview environments, log drains, and role-based access.

Plans
The Atlas Launch plan includes 2 services and community support. Atlas Scale includes 20 services, SSO, and a 99.9% uptime SLA. Atlas Enterprise includes private networking, custom SLAs, and a named technical account manager.

SSO
Atlas Cloud supports SAML 2.0 and OIDC. To reset SSO, a workspace owner opens Settings, then Security, then Identity Provider, and clicks Rotate certificate. After rotation, users must sign in again. If the identity provider metadata URL is unreachable, Atlas keeps the previous certificate active for 24 hours.

SLA
The Scale SLA guarantees 99.9% monthly uptime for production services. Credits are 10% of the monthly fee for each 0.1% below the target, capped at 50%. SLA claims must be filed within 15 days of month end.

Data residency
Atlas stores customer data in the region selected at workspace creation: United States (Oregon), European Union (Frankfurt), or Switzerland (Zurich). Backups remain in the same residency region. Cross-region replication is available only on Enterprise.

API rate limits
The public Atlas API allows 120 requests per minute on Launch, 600 on Scale, and 2,000 on Enterprise. Rate-limited responses return HTTP 429 with a Retry-After header.

Onboarding
New workspaces complete onboarding by connecting a Git provider, creating a service, and adding a custom domain. Domain DNS usually propagates within 30 minutes. TLS certificates are issued automatically.

Incidents
Atlas publishes incidents at status.atlas.example. Subscribe to email or webhook notifications from the status page. Severity 1 incidents receive updates every 30 minutes.

Security
Atlas encrypts data at rest with AES-256 and in transit with TLS 1.2 or higher. SOC 2 Type II and ISO 27001 reports are available under NDA. HIPAA BAAs are available on Enterprise.

Billing
Atlas invoices on the first of each month in USD, EUR, or GBP. VAT is reverse-charged for valid EU VAT IDs. Failed payments retry for 7 days before services are paused.
`.trim();

const QA_NORTHLINE = `
Q: What is the return window?
A: Northline accepts returns within 30 days of delivery if items are unworn and in original packaging.

Q: How long does standard shipping take?
A: Standard US shipping takes 3 to 5 business days and is free on orders over $75.

Q: Do you ship to Japan?
A: Yes. Northline ships to Japan with international delivery in 7 to 14 business days.
`.trim();

function isoDaysAgo(days: number, hour = 15) {
  const d = new Date(Date.UTC(2026, 11, 23, hour, 12, 0));
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

function insertSource(
  db: Database.Database,
  agentId: string,
  type: string,
  name: string,
  content: string,
  sourceUrl: string | null,
  createdAt: string,
) {
  const sourceId = id("src");
  const chunks = chunkText(content);
  db.prepare(
    `INSERT INTO knowledge_sources
      (id, agent_id, type, name, source_url, content, char_count, chunk_count, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ready', ?, ?)`,
  ).run(sourceId, agentId, type, name, sourceUrl, content, content.length, chunks.length, createdAt, createdAt);
  const insertChunk = db.prepare(
    `INSERT INTO knowledge_chunks (id, source_id, agent_id, ordinal, content, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const insertFts = db.prepare(
    `INSERT INTO knowledge_fts (chunk_id, agent_id, content) VALUES (?, ?, ?)`,
  );
  chunks.forEach((chunk, ordinal) => {
    const chunkId = id("chk");
    insertChunk.run(chunkId, sourceId, agentId, ordinal, chunk, createdAt);
    insertFts.run(chunkId, agentId, chunk);
  });
}

export function seedIfNeeded(db: Database.Database) {
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(brand.demoEmail);
  if (existing) return;

  const now = utcNow();
  const userId = "usr_demo_owner";
  const workspaceId = "wsp_demo";
  const northlineId = "agt_northline";
  const atlasId = "agt_atlas";

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, locale, created_at) VALUES (?, ?, ?, ?, 'en', ?)`,
    ).run(userId, brand.demoEmail, bcrypt.hashSync(brand.demoPassword, 10), "Avery Chen", now);

    db.prepare(
      `INSERT INTO workspaces
        (id, name, slug, plan, billing_interval, currency, vat_id, tax_country, timezone, locale, data_residency, white_label_addon, credits_used, credits_period_start, is_demo, created_at)
       VALUES (?, ?, ?, 'standard', 'yearly', 'USD', NULL, 'US', 'America/Los_Angeles', 'en', 'eu', 0, 1864, ?, 1, ?)`,
    ).run(workspaceId, "Vela Demo", "vela-demo", isoDaysAgo(12, 8), isoDaysAgo(40, 9));

    db.prepare(
      `INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')`,
    ).run(workspaceId, userId);

    db.prepare(
      `INSERT INTO agents
        (id, workspace_id, name, description, system_prompt, personality, temperature, model, auto_translate, languages, fallback_message, escalation_enabled, escalation_keywords, is_public, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'friendly', 0.3, 'gpt-5.4-mini', 1, 'en,es,fr,de,ja,zh', ?, 1, 'human,agent,representative,person,manager', 1, ?, ?)`,
    ).run(
      northlineId,
      workspaceId,
      "Northline Concierge",
      "Customer support agent for Northline Commerce.",
      "You are Northline Concierge, a precise and warm support agent for Northline Commerce. Answer only from the knowledge base. Cite sources. Offer a human handoff when the shopper is frustrated.",
      "I could not find that in the Northline help center. I can connect you with a specialist.",
      isoDaysAgo(38, 10),
      now,
    );

    db.prepare(
      `INSERT INTO agents
        (id, workspace_id, name, description, system_prompt, personality, temperature, model, auto_translate, languages, fallback_message, escalation_enabled, escalation_keywords, is_public, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'professional', 0.2, 'claude-sonnet', 1, 'en,es,fr,de,ja,zh', ?, 1, 'human,agent,outage,incident', 1, ?, ?)`,
    ).run(
      atlasId,
      workspaceId,
      "Atlas Guide",
      "Technical support agent for Atlas Cloud.",
      "You are Atlas Guide, a calm technical support agent for Atlas Cloud. Prefer exact policy language from the handbook. Cite sources and never invent SLAs.",
      "That detail is not in the Atlas handbook. I can escalate this to a support engineer.",
      isoDaysAgo(36, 11),
      now,
    );

    db.prepare(
      `INSERT INTO widget_settings
        (agent_id, primary_color, theme, bubble_icon, position, welcome_message, starters, avatar_label, lead_capture, lead_capture_after, remove_branding, updated_at)
       VALUES (?, '#1F6FEB', 'light', 'chat', 'right', ?, ?, 'NL', 1, 2, 0, ?)`,
    ).run(
      northlineId,
      "Hello — I’m the Northline Concierge. Ask about shipping, returns, sizing, or store hours.",
      JSON.stringify(["What is the return window?", "How long does shipping take?", "Do you ship to Japan?"]),
      now,
    );
    db.prepare(
      `INSERT INTO widget_settings
        (agent_id, primary_color, theme, bubble_icon, position, welcome_message, starters, avatar_label, lead_capture, lead_capture_after, remove_branding, updated_at)
       VALUES (?, '#1F3A5F', 'dark', 'spark', 'right', ?, ?, 'AT', 1, 3, 0, ?)`,
    ).run(
      atlasId,
      "Atlas Guide here. Ask about SSO, SLAs, residency, or API limits.",
      JSON.stringify(["How do I reset SSO?", "Where is customer data stored?", "What is the Scale SLA?"]),
      now,
    );

    insertSource(db, northlineId, "document", "Northline Help Center.md", NORTHLINE_KB, null, isoDaysAgo(38, 10));
    insertSource(db, northlineId, "qa", "Northline FAQ pairs", QA_NORTHLINE, null, isoDaysAgo(30, 12));
    insertSource(db, atlasId, "text", "Atlas Cloud Handbook", ATLAS_KB, null, isoDaysAgo(36, 11));
    insertSource(
      db,
      atlasId,
      "url",
      "status.atlas.example",
      "Atlas publishes incidents at status.atlas.example. Subscribe to email or webhook notifications from the status page. Severity 1 incidents receive updates every 30 minutes. Planned maintenance windows are announced 72 hours in advance.",
      "https://status.atlas.example",
      isoDaysAgo(20, 9),
    );

    const topics = [
      { agent: northlineId, q: "What is the return window?", a: "Northline accepts returns within 30 days of delivery if items are unworn and in original packaging. [1]" },
      { agent: northlineId, q: "How long does shipping take?", a: "Standard US shipping takes 3 to 5 business days and is free over $75. [1]" },
      { agent: northlineId, q: "Do you ship to Japan?", a: "Yes. International delivery to Japan takes 7 to 14 business days. [1]" },
      { agent: northlineId, q: "When is the Portland store open?", a: "The flagship is open Monday–Saturday 10:00–19:00 and Sunday 11:00–18:00 Pacific Time. [1]" },
      { agent: atlasId, q: "How do I reset SSO?", a: "A workspace owner rotates the certificate under Settings → Security → Identity Provider. [1]" },
      { agent: atlasId, q: "Where is customer data stored?", a: "Data stays in the residency region chosen at workspace creation: Oregon, Frankfurt, or Zurich. [1]" },
      { agent: atlasId, q: "What is the Scale SLA?", a: "Scale guarantees 99.9% monthly uptime, with credits up to 50% of the monthly fee. [1]" },
      { agent: atlasId, q: "What are the API rate limits?", a: "Launch allows 120 requests per minute, Scale 600, and Enterprise 2,000. [1]" },
    ];

    for (let day = 29; day >= 0; day--) {
      const volume = 2 + ((day * 3) % 5);
      for (let i = 0; i < volume; i++) {
        const topic = topics[(day + i) % topics.length];
        const convId = id("cnv");
        const created = isoDaysAgo(day, 9 + (i % 8));
        const escalated = day % 9 === 0 && i === 0;
        db.prepare(
          `INSERT INTO conversations (id, agent_id, workspace_id, visitor_id, channel, status, locale, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'en', ?, ?)`,
        ).run(
          convId,
          topic.agent,
          workspaceId,
          `vis_${day}_${i}`,
          i % 4 === 0 ? "website" : "widget",
          escalated ? "escalated" : day % 5 === 0 ? "resolved" : "open",
          created,
          created,
        );
        db.prepare(
          `INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'user', ?, ?)`,
        ).run(id("msg"), convId, topic.q, created);
        const replyAt = new Date(new Date(created).getTime() + 1400 + i * 200).toISOString();
        db.prepare(
          `INSERT INTO messages (id, conversation_id, role, content, citations_json, suggestions_json, credits, latency_ms, created_at)
           VALUES (?, ?, 'assistant', ?, ?, ?, 1, ?, ?)`,
        ).run(
          id("msg"),
          convId,
          topic.a,
          JSON.stringify([{ index: 1, sourceName: topic.agent === northlineId ? "Northline Help Center.md" : "Atlas Cloud Handbook", excerpt: topic.a }]),
          JSON.stringify(["How do I contact a human?", "Can you share the source?"]),
          1200 + i * 80,
          replyAt,
        );
        if (escalated) {
          db.prepare(
            `INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'human', ?, ?)`,
          ).run(id("msg"), convId, "A specialist has joined and will follow up from here.", new Date(new Date(replyAt).getTime() + 60000).toISOString());
        }
        db.prepare(
          `INSERT INTO credit_events (id, workspace_id, agent_id, conversation_id, credits, model, created_at)
           VALUES (?, ?, ?, ?, 1, 'gpt-5.4-mini', ?)`,
        ).run(id("crd"), workspaceId, topic.agent, convId, replyAt);
      }
    }

    const leads = [
      ["Mina Alvarez", "mina@northline-buyer.example", northlineId],
      ["Jonas Weber", "jonas@atlas-eval.example", atlasId],
      ["Priya Shah", "priya@shop.example", northlineId],
      ["Kenji Sato", "kenji@atlas-jp.example", atlasId],
      ["Amelia Brooks", "amelia@retail.example", northlineId],
      ["Luca Rossi", "luca@cloud.example", atlasId],
    ];
    leads.forEach((lead, i) => {
      db.prepare(
        `INSERT INTO leads (id, workspace_id, agent_id, conversation_id, name, email, created_at)
         VALUES (?, ?, ?, NULL, ?, ?, ?)`,
      ).run(id("led"), workspaceId, lead[2], lead[0], lead[1], isoDaysAgo(12 - i, 16));
    });

    db.prepare(
      `INSERT INTO api_keys (id, workspace_id, name, prefix, key_hash, created_at)
       VALUES (?, ?, 'Demo server key', 'vela_live_demo', ?, ?)`,
    ).run(id("key"), workspaceId, sha256("vela_live_demo_do_not_use_in_production"), isoDaysAgo(20, 10));

    db.prepare(
      `INSERT INTO webhooks (id, workspace_id, url, events, secret, active, created_at)
       VALUES (?, ?, 'https://example.com/vela/hooks', 'lead,escalation', 'whsec_demo', 1, ?)`,
    ).run(id("whk"), workspaceId, isoDaysAgo(18, 10));

    const channels = ["whatsapp", "telegram", "slack", "instagram", "shopify", "zendesk", "mcp"];
    channels.forEach((type) => {
      db.prepare(
        `INSERT INTO channels (id, workspace_id, agent_id, type, config_json, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'ready', ?)`,
      ).run(
        id("chn"),
        workspaceId,
        northlineId,
        type,
        JSON.stringify({ enabled: type === "mcp" || type === "slack", note: "Configure credentials to go live." }),
        isoDaysAgo(15, 11),
      );
    });
  });

  tx();
}
