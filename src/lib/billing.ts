import { getDb } from "./db";
import { utcNow } from "./ids";
import { PLANS, WHITE_LABEL_ADDON, type PlanId } from "./plans";
import { convertFromUsd } from "./currency";
import type { CurrencyCode } from "../../brand.config";

export function billingSnapshot(workspaceId: string) {
  const db = getDb();
  const ws = db.prepare(`SELECT * FROM workspaces WHERE id = ?`).get(workspaceId) as {
    plan: PlanId;
    billing_interval: string;
    currency: CurrencyCode;
    vat_id: string | null;
    tax_country: string | null;
    white_label_addon: number;
    credits_used: number;
    credits_period_start: string;
  };
  const plan = PLANS[ws.plan] || PLANS.free;
  return {
    plan: ws.plan,
    interval: ws.billing_interval,
    currency: ws.currency || "USD",
    vatId: ws.vat_id,
    taxCountry: ws.tax_country,
    whiteLabelAddon: !!ws.white_label_addon,
    creditsUsed: ws.credits_used,
    creditsLimit: plan.credits,
    periodStart: ws.credits_period_start,
    stripeConfigured: !!process.env.STRIPE_SECRET_KEY,
    demoMode: !process.env.STRIPE_SECRET_KEY,
  };
}

export function demoUpgrade(opts: {
  workspaceId: string;
  plan: PlanId;
  interval: "monthly" | "yearly";
  currency: CurrencyCode;
  vatId?: string | null;
  taxCountry?: string | null;
  whiteLabelAddon?: boolean;
}) {
  const db = getDb();
  if (!PLANS[opts.plan]) throw new Error("Unknown plan");
  db.prepare(
    `UPDATE workspaces
     SET plan = ?, billing_interval = ?, currency = ?, vat_id = ?, tax_country = ?, white_label_addon = ?, credits_used = 0, credits_period_start = ?
     WHERE id = ?`,
  ).run(
    opts.plan,
    opts.interval,
    opts.currency,
    opts.vatId || null,
    opts.taxCountry || null,
    opts.whiteLabelAddon ? 1 : 0,
    utcNow(),
    opts.workspaceId,
  );
  return billingSnapshot(opts.workspaceId);
}

export function checkoutMetadata(opts: {
  workspaceId: string;
  plan: PlanId;
  interval: "monthly" | "yearly";
  currency: CurrencyCode;
  vatId?: string | null;
  taxCountry?: string | null;
  locale?: string | null;
}) {
  const plan = PLANS[opts.plan];
  const amountUsd = opts.interval === "yearly" ? plan.yearlyMonthlyUsd * 12 : plan.monthlyUsd;
  return {
    mode: process.env.STRIPE_SECRET_KEY ? "stripe" : "demo",
    merchantOfRecordReady: true,
    automaticTax: true,
    taxIdCollection: true,
    currency: opts.currency,
    amountUsd,
    amountDisplay: convertFromUsd(amountUsd, opts.currency),
    metadata: {
      workspaceId: opts.workspaceId,
      plan: opts.plan,
      interval: opts.interval,
      vatId: opts.vatId || "",
      taxCountry: opts.taxCountry || "",
      locale: opts.locale || "en",
      product: "velachat_subscription",
      mor: "stripe_tax_ready",
    },
    addon: WHITE_LABEL_ADDON,
  };
}

export async function createCheckoutSession(opts: {
  workspaceId: string;
  plan: PlanId;
  interval: "monthly" | "yearly";
  currency: CurrencyCode;
  vatId?: string | null;
  taxCountry?: string | null;
  locale?: string | null;
  successUrl: string;
  cancelUrl: string;
}) {
  const payload = checkoutMetadata(opts);
  if (!process.env.STRIPE_SECRET_KEY) {
    demoUpgrade(opts);
    return { ...payload, url: opts.successUrl, upgraded: true };
  }

  const plan = PLANS[opts.plan];
  const unitAmount = Math.round(
    convertFromUsd(opts.interval === "yearly" ? plan.yearlyMonthlyUsd * 12 : plan.monthlyUsd, opts.currency) * 100,
  );
  const params = new URLSearchParams();
  params.set("mode", "subscription");
  params.set("success_url", opts.successUrl);
  params.set("cancel_url", opts.cancelUrl);
  params.set("automatic_tax[enabled]", "true");
  params.set("tax_id_collection[enabled]", "true");
  params.set("billing_address_collection", "required");
  params.set("currency", opts.currency.toLowerCase());
  params.set("line_items[0][quantity]", "1");
  params.set("line_items[0][price_data][currency]", opts.currency.toLowerCase());
  params.set("line_items[0][price_data][unit_amount]", String(unitAmount));
  params.set("line_items[0][price_data][product_data][name]", `VelaChat ${plan.name}`);
  params.set(
    "line_items[0][price_data][recurring][interval]",
    opts.interval === "yearly" ? "year" : "month",
  );
  for (const [k, v] of Object.entries(payload.metadata)) {
    params.set(`metadata[${k}]`, String(v));
    params.set(`subscription_data[metadata][${k}]`, String(v));
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  const json = (await res.json()) as { url?: string; error?: { message: string } };
  if (!res.ok) throw new Error(json.error?.message || "Stripe checkout failed");
  return { ...payload, url: json.url, upgraded: false };
}

export async function createPortalSession(workspaceId: string, returnUrl: string) {
  const db = getDb();
  const ws = db.prepare(`SELECT stripe_customer_id FROM workspaces WHERE id = ?`).get(workspaceId) as {
    stripe_customer_id: string | null;
  };
  if (!process.env.STRIPE_SECRET_KEY || !ws.stripe_customer_id) {
    return { url: returnUrl, demoMode: true };
  }
  const params = new URLSearchParams();
  params.set("customer", ws.stripe_customer_id);
  params.set("return_url", returnUrl);
  const res = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  const json = (await res.json()) as { url?: string; error?: { message: string } };
  if (!res.ok) throw new Error(json.error?.message || "Stripe portal failed");
  return { url: json.url, demoMode: false };
}
