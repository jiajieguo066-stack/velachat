import { getDb } from "./db";
import { id, utcNow } from "./ids";

const STOP = new Set(
  "a an the and or but if of to in on for with at by from as is are was were be been being this that these those it its i you we they he she them our your my me do does did not no yes can could should would will just about into over after before than then so such also very more most other some any each few own same too only".split(
    " ",
  ),
);

export function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f\u4e00-\u9fff\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP.has(t));
}

export function chunkText(text: string, size = 720, overlap = 120) {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").trim();
  if (!clean) return [];
  const paragraphs = clean.split(/\n{2,}/);
  const chunks: string[] = [];
  let buffer = "";
  for (const para of paragraphs) {
    const piece = para.trim();
    if (!piece) continue;
    if ((buffer + "\n\n" + piece).trim().length <= size) {
      buffer = (buffer ? buffer + "\n\n" : "") + piece;
    } else {
      if (buffer) chunks.push(buffer);
      if (piece.length <= size) {
        buffer = piece;
      } else {
        let i = 0;
        while (i < piece.length) {
          chunks.push(piece.slice(i, i + size));
          i += size - overlap;
        }
        buffer = "";
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function termFreq(tokens: string[]) {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
}

function cosine(a: Map<string, number>, b: Map<string, number>) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const v of a.values()) na += v * v;
  for (const v of b.values()) nb += v * v;
  for (const [k, v] of a) {
    const w = b.get(k);
    if (w) dot += v * w;
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export type RetrievedChunk = {
  chunkId: string;
  sourceId: string;
  sourceName: string;
  sourceType: string;
  sourceUrl: string | null;
  content: string;
  score: number;
};

export function indexSource(opts: {
  agentId: string;
  sourceId: string;
  content: string;
}) {
  const db = getDb();
  const chunks = chunkText(opts.content);
  const insertChunk = db.prepare(
    `INSERT INTO knowledge_chunks (id, source_id, agent_id, ordinal, content, created_at)
     VALUES (@id, @source_id, @agent_id, @ordinal, @content, @created_at)`,
  );
  const insertFts = db.prepare(
    `INSERT INTO knowledge_fts (chunk_id, agent_id, content) VALUES (?, ?, ?)`,
  );
  const now = utcNow();
  const tx = db.transaction(() => {
    chunks.forEach((content, ordinal) => {
      const chunkId = id("chk");
      insertChunk.run({
        id: chunkId,
        source_id: opts.sourceId,
        agent_id: opts.agentId,
        ordinal,
        content,
        created_at: now,
      });
      insertFts.run(chunkId, opts.agentId, content);
    });
  });
  tx();
  return chunks.length;
}

export function deleteSourceIndex(sourceId: string) {
  const db = getDb();
  const chunks = db
    .prepare(`SELECT id FROM knowledge_chunks WHERE source_id = ?`)
    .all(sourceId) as { id: string }[];
  const delFts = db.prepare(`DELETE FROM knowledge_fts WHERE chunk_id = ?`);
  const tx = db.transaction(() => {
    for (const c of chunks) delFts.run(c.id);
    db.prepare(`DELETE FROM knowledge_chunks WHERE source_id = ?`).run(sourceId);
    db.prepare(`DELETE FROM knowledge_sources WHERE id = ?`).run(sourceId);
  });
  tx();
}

export function retrainSource(sourceId: string) {
  const db = getDb();
  const source = db
    .prepare(`SELECT * FROM knowledge_sources WHERE id = ?`)
    .get(sourceId) as
    | { id: string; agent_id: string; content: string }
    | undefined;
  if (!source) throw new Error("Source not found");
  const chunks = db
    .prepare(`SELECT id FROM knowledge_chunks WHERE source_id = ?`)
    .all(sourceId) as { id: string }[];
  const delFts = db.prepare(`DELETE FROM knowledge_fts WHERE chunk_id = ?`);
  const tx = db.transaction(() => {
    for (const c of chunks) delFts.run(c.id);
    db.prepare(`DELETE FROM knowledge_chunks WHERE source_id = ?`).run(sourceId);
  });
  tx();
  const count = indexSource({
    agentId: source.agent_id,
    sourceId: source.id,
    content: source.content,
  });
  db.prepare(
    `UPDATE knowledge_sources SET chunk_count = ?, updated_at = ?, status = 'ready', error = NULL WHERE id = ?`,
  ).run(count, utcNow(), sourceId);
  return count;
}

export function retrieve(agentId: string, query: string, limit = 5): RetrievedChunk[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id as chunkId, c.source_id as sourceId, c.content, s.name as sourceName, s.type as sourceType, s.source_url as sourceUrl
       FROM knowledge_chunks c
       JOIN knowledge_sources s ON s.id = c.source_id
       WHERE c.agent_id = ?`,
    )
    .all(agentId) as Array<{
    chunkId: string;
    sourceId: string;
    content: string;
    sourceName: string;
    sourceType: string;
    sourceUrl: string | null;
  }>;
  if (!rows.length) return [];

  const qTokens = tokenize(query);
  const qTf = termFreq(qTokens);
  const docs = rows.map((r) => ({ row: r, tokens: tokenize(r.content) }));
  const df = new Map<string, number>();
  for (const d of docs) {
    for (const t of new Set(d.tokens)) df.set(t, (df.get(t) || 0) + 1);
  }
  const N = docs.length;
  const idf = (term: string) => Math.log((N + 1) / ((df.get(term) || 0) + 1)) + 1;
  const tfidf = (tf: Map<string, number>) => {
    const out = new Map<string, number>();
    for (const [term, freq] of tf) out.set(term, (1 + Math.log(freq)) * idf(term));
    return out;
  };
  const qVec = tfidf(qTf);

  let ftsHits = new Map<string, number>();
  const ftsQuery = qTokens.slice(0, 12).map((t) => `"${t.replace(/"/g, "")}"`).join(" OR ");
  if (ftsQuery) {
    try {
      const hits = db
        .prepare(
          `SELECT chunk_id as chunkId, bm25(knowledge_fts) as rank
           FROM knowledge_fts
           WHERE knowledge_fts MATCH ? AND agent_id = ?
           ORDER BY rank LIMIT 20`,
        )
        .all(ftsQuery, agentId) as { chunkId: string; rank: number }[];
      const best = Math.min(...hits.map((h) => h.rank), 0);
      const worst = Math.max(...hits.map((h) => h.rank), 1);
      for (const h of hits) {
        const norm = worst === best ? 1 : 1 - (h.rank - best) / (worst - best + 1e-6);
        ftsHits.set(h.chunkId, norm);
      }
    } catch {
      ftsHits = new Map();
    }
  }

  const scored = docs.map((d) => {
    const cosineScore = cosine(qVec, tfidf(termFreq(d.tokens)));
    const fts = ftsHits.get(d.row.chunkId) || 0;
    const overlap =
      qTokens.filter((t) => d.row.content.toLowerCase().includes(t)).length /
      Math.max(qTokens.length, 1);
    const score = cosineScore * 0.55 + fts * 0.3 + overlap * 0.15;
    return { ...d.row, score };
  });

  return scored
    .filter((s) => s.score > 0.02)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function splitSentences(text: string) {
  return text
    .replace(/([.!?])([A-Z])/g, "$1 $2")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}
