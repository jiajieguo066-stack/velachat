import { afterEach, describe, expect, it } from "vitest";
import { billingSnapshot, checkoutMetadata, demoUpgrade } from "../src/lib/billing";
import { closeDb } from "../src/lib/db";
import { formatMoney } from "../src/lib/currency";
import { cleanup, freshDb, seedWorkspace } from "./helpers";

describe("billing routes", () => {
  let file = "";

  afterEach(() => {
    closeDb();
    if (file) cleanup(file);
  });

  it("upgrades in demo mode and records VAT metadata", () => {
    const ctx = freshDb();
    file = ctx.file;
    seedWorkspace(ctx.db, "free");
    const snap = demoUpgrade({
      workspaceId: "wsp_t",
      plan: "standard",
      interval: "yearly",
      currency: "EUR",
      vatId: "DE123456789",
      taxCountry: "DE",
    });
    expect(snap.plan).toBe("standard");
    expect(snap.currency).toBe("EUR");
    expect(snap.vatId).toBe("DE123456789");
    expect(snap.demoMode).toBe(true);
    expect(billingSnapshot("wsp_t").creditsUsed).toBe(0);
  });

  it("builds Stripe Tax / MoR-ready checkout metadata and formats currencies", () => {
    const meta = checkoutMetadata({
      workspaceId: "wsp_t",
      plan: "professional",
      interval: "monthly",
      currency: "GBP",
      vatId: "GB123",
      taxCountry: "GB",
      locale: "en",
    });
    expect(meta.automaticTax).toBe(true);
    expect(meta.taxIdCollection).toBe(true);
    expect(meta.merchantOfRecordReady).toBe(true);
    expect(meta.metadata.mor).toBe("stripe_tax_ready");
    expect(formatMoney(19, "USD")).toContain("19");
    expect(formatMoney(19, "EUR")).toMatch(/€|EUR/);
  });
});
