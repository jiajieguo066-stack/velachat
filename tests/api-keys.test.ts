import { afterEach, describe, expect, it } from "vitest";
import { authenticateApiKey } from "../src/lib/auth";
import { closeDb } from "../src/lib/db";
import { apiKeyPlain, id, sha256, utcNow } from "../src/lib/ids";
import { cleanup, freshDb, seedWorkspace } from "./helpers";

describe("API key auth", () => {
  let file = "";

  afterEach(() => {
    closeDb();
    if (file) cleanup(file);
  });

  it("accepts a live key and rejects revoked or unknown keys", () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db);
    const plain = apiKeyPlain();
    const keyId = id("key");
    ctx.db
      .prepare(
        `INSERT INTO api_keys (id, workspace_id, name, prefix, key_hash, created_at) VALUES (?, 'wsp_t', 'Test', ?, ?, ?)`,
      )
      .run(keyId, plain.slice(0, 16), sha256(plain), utcNow());

    expect(authenticateApiKey(`Bearer ${plain}`)?.workspace_id).toBe("wsp_t");
    expect(authenticateApiKey("Bearer vela_live_nope")).toBeNull();
    ctx.db.prepare(`UPDATE api_keys SET revoked_at = ? WHERE id = ?`).run(utcNow(), keyId);
    expect(authenticateApiKey(`Bearer ${plain}`)).toBeNull();
  });
});
