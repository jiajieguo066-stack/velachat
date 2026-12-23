import * as cheerio from "cheerio";
import { PDFParse } from "pdf-parse";
import { getDb } from "./db";
import { id, utcNow } from "./ids";
import { deleteSourceIndex, indexSource } from "./rag";
import { planOf } from "./plans";

export type SourceType = "document" | "url" | "text" | "qa";

export async function extractPdfText(buffer: Buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return (result.text || "").trim();
  } finally {
    await parser.destroy?.();
  }
}

export function extractPlainFile(filename: string, buffer: Buffer) {
  const lower = filename.toLowerCase();
  const raw = buffer.toString("utf8");
  if (lower.endsWith(".json")) {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }
  if (lower.endsWith(".csv")) {
    return raw
      .split(/\r?\n/)
      .map((line) => line.replace(/,/g, " · "))
      .join("\n");
  }
  return raw;
}

export async function crawlUrl(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Enter a valid http(s) URL.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http and https URLs can be crawled.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "VelaChatBot/1.0 (+https://velachat.com)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
    });
    if (!res.ok) {
      throw new Error(`The site returned HTTP ${res.status}.`);
    }
    const contentType = res.headers.get("content-type") || "";
    const body = await res.text();
    if (contentType.includes("text/plain")) {
      return { title: parsed.hostname, text: body.slice(0, 200_000) };
    }
    const $ = cheerio.load(body);
    $("script, style, noscript, iframe, svg, nav, footer, form").remove();
    const title = $("title").first().text().trim() || parsed.hostname;
    const main = $("main, article, [role=main]").first();
    const text = (main.length ? main : $("body"))
      .text()
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 40) {
      throw new Error("Could not extract readable text from that page.");
    }
    return { title, text: text.slice(0, 200_000) };
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error("The crawl timed out after 12 seconds.");
    }
    throw err instanceof Error ? err : new Error("Crawl failed.");
  } finally {
    clearTimeout(timer);
  }
}

export function workspaceCharUsage(workspaceId: string) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(s.char_count), 0) as chars
       FROM knowledge_sources s
       JOIN agents a ON a.id = s.agent_id
       WHERE a.workspace_id = ?`,
    )
    .get(workspaceId) as { chars: number };
  return row.chars;
}

export function agentCharUsage(agentId: string) {
  const db = getDb();
  const row = db
    .prepare(`SELECT COALESCE(SUM(char_count), 0) as chars FROM knowledge_sources WHERE agent_id = ?`)
    .get(agentId) as { chars: number };
  return row.chars;
}

export async function ingestSource(opts: {
  agentId: string;
  type: SourceType;
  name: string;
  content: string;
  sourceUrl?: string | null;
}) {
  const db = getDb();
  const agent = db.prepare(`SELECT * FROM agents WHERE id = ?`).get(opts.agentId) as
    | { id: string; workspace_id: string }
    | undefined;
  if (!agent) throw new Error("Agent not found");
  const workspace = db
    .prepare(`SELECT plan FROM workspaces WHERE id = ?`)
    .get(agent.workspace_id) as { plan: string };
  const plan = planOf(workspace.plan);
  const content = opts.content.trim();
  if (!content) throw new Error("No readable text was found in that source.");
  const nextChars = agentCharUsage(opts.agentId) + content.length;
  if (nextChars > plan.charsPerAgent) {
    throw new Error(
      `This source would exceed the ${plan.charsPerAgent.toLocaleString()} character limit for the ${plan.name} plan.`,
    );
  }
  const sourceId = id("src");
  const now = utcNow();
  db.prepare(
    `INSERT INTO knowledge_sources
      (id, agent_id, type, name, source_url, content, char_count, chunk_count, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'indexing', ?, ?)`,
  ).run(
    sourceId,
    opts.agentId,
    opts.type,
    opts.name,
    opts.sourceUrl || null,
    content,
    content.length,
    now,
    now,
  );
  try {
    const chunkCount = indexSource({ agentId: opts.agentId, sourceId, content });
    db.prepare(
      `UPDATE knowledge_sources SET chunk_count = ?, status = 'ready', updated_at = ? WHERE id = ?`,
    ).run(chunkCount, utcNow(), sourceId);
    return db.prepare(`SELECT * FROM knowledge_sources WHERE id = ?`).get(sourceId);
  } catch (err) {
    db.prepare(
      `UPDATE knowledge_sources SET status = 'error', error = ?, updated_at = ? WHERE id = ?`,
    ).run((err as Error).message, utcNow(), sourceId);
    throw err;
  }
}

export function removeSource(sourceId: string) {
  deleteSourceIndex(sourceId);
}
