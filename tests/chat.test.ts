import { afterEach, describe, expect, it } from "vitest";
import { runChat } from "../src/lib/chat";
import { closeDb } from "../src/lib/db";
import { addKnowledge, cleanup, freshDb, seedWorkspace } from "./helpers";

describe("chat runtime and credit metering", () => {
  let file = "";

  afterEach(() => {
    closeDb();
    if (file) cleanup(file);
  });

  it("returns a grounded citation-backed answer and consumes credits", async () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db);
    await addKnowledge("Atlas Cloud Scale guarantees 99.9% monthly uptime. Data residency options are Oregon, Frankfurt, and Zurich.");
    const result = await runChat({
      agentId: "agt_t",
      message: "What is the Scale SLA?",
      channel: "test",
    });
    expect(result.answer.toLowerCase()).toMatch(/99\.9|uptime|sla/);
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.credits).toBe(1);
    const ws = ctx.db.prepare(`SELECT credits_used FROM workspaces WHERE id = 'wsp_t'`).get() as { credits_used: number };
    expect(ws.credits_used).toBe(1);
  });

  it("rejects chat when the monthly quota is exhausted", async () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db, "free");
    ctx.db.prepare(`UPDATE workspaces SET credits_used = 100 WHERE id = 'wsp_t'`).run();
    await addKnowledge("Free plan knowledge about shipping.");
    await expect(runChat({ agentId: "agt_t", message: "shipping" })).rejects.toThrow(/quota/i);
  });
});
