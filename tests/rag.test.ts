import { afterEach, describe, expect, it } from "vitest";
import { closeDb } from "../src/lib/db";
import { retrieve } from "../src/lib/rag";
import { addKnowledge, cleanup, freshDb, seedWorkspace } from "./helpers";

describe("RAG ingestion and retrieval", () => {
  let file = "";

  afterEach(() => {
    closeDb();
    if (file) cleanup(file);
  });

  it("chunks, indexes, and retrieves the relevant passage", async () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db);
    await addKnowledge(
      "Northline accepts returns within 30 days of delivery. Standard shipping takes 3 to 5 business days. The Portland store opens at 10 a.m.",
    );
    const hits = retrieve("agt_t", "What is the return window?", 3);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].content.toLowerCase()).toContain("30 days");
    const source = ctx.db.prepare(`SELECT char_count, chunk_count FROM knowledge_sources WHERE agent_id = 'agt_t'`).get() as {
      char_count: number;
      chunk_count: number;
    };
    expect(source.char_count).toBeGreaterThan(40);
    expect(source.chunk_count).toBeGreaterThan(0);
  });
});
