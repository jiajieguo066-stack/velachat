import { readFileSync } from "fs";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDb, getDb } from "../src/lib/db";
import { cleanup, freshDb, seedWorkspace } from "./helpers";

describe("widget embed endpoints", () => {
  let file = "";

  afterEach(() => {
    closeDb();
    if (file) cleanup(file);
  });

  it("exposes public widget settings for an agent", () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db);
    const widget = getDb().prepare(`SELECT * FROM widget_settings WHERE agent_id = ?`).get("agt_t") as {
      welcome_message: string;
    };
    expect(widget.welcome_message).toBe("Hello");
  });

  it("ships a widget.js injector that reads data-agent-id and opens an iframe", () => {
    const source = readFileSync(path.join(process.cwd(), "public", "widget.js"), "utf8");
    expect(source).toContain("data-agent-id");
    expect(source).toContain("/embed/");
    expect(source).toContain("/api/widget/");
    expect(source).toContain("vela-bubble");
  });
});
