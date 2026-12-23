"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { CurrencySwitcher } from "@/components/switchers";
import { formatMoney } from "@/lib/currency";
import { PLANS, type PlanId } from "@/lib/plans";

export default function BillingPage() {
  const { dict, currency } = useApp();
  const [billing, setBilling] = useState<{
    plan: string;
    creditsUsed: number;
    creditsLimit: number;
    demoMode: boolean;
    vatId: string | null;
    taxCountry: string | null;
  } | null>(null);
  const [vatId, setVatId] = useState("");
  const [taxCountry, setTaxCountry] = useState("US");
  const [interval, setInterval] = useState<"monthly" | "yearly">("yearly");

  async function load() {
    const res = await fetch("/api/billing");
    const data = await res.json();
    setBilling(data.billing);
    setVatId(data.billing?.vatId || "");
    setTaxCountry(data.billing?.taxCountry || "US");
  }

  useEffect(() => {
    void load();
  }, []);

  async function upgrade(plan: PlanId) {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, interval, currency, vatId, taxCountry }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else await load();
  }

  const used = billing?.creditsUsed || 0;
  const limit = billing?.creditsLimit || 1;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-4xl">{dict.app.billing}</h1>
        <CurrencySwitcher />
      </div>
      <div className="card mt-6 p-5">
        <p className="text-sm text-muted">
          Current plan: <strong>{billing?.plan}</strong> {billing?.demoMode ? "· Demo upgrade mode" : ""}
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-ivory">
          <div className="h-full bg-teal" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm">
          {used.toLocaleString()} / {limit.toLocaleString()} credits
        </p>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <input className="input" placeholder={dict.app.vatId} value={vatId} onChange={(e) => setVatId(e.target.value)} />
        <input className="input" placeholder="Tax country" value={taxCountry} onChange={(e) => setTaxCountry(e.target.value)} />
      </div>
      <div className="mt-4 inline-flex rounded-full border border-line p-1">
        <button className={`btn !py-2 ${interval === "monthly" ? "btn-primary" : ""}`} onClick={() => setInterval("monthly")}>
          Monthly
        </button>
        <button className={`btn !py-2 ${interval === "yearly" ? "btn-primary" : ""}`} onClick={() => setInterval("yearly")}>
          Yearly
        </button>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Object.values(PLANS).map((plan) => (
          <div key={plan.id} className="card p-5">
            <h2 className="text-2xl">{plan.name}</h2>
            <p className="mt-2 text-3xl">{formatMoney(interval === "yearly" ? plan.yearlyMonthlyUsd : plan.monthlyUsd, currency)}</p>
            <button className="btn btn-primary mt-4 w-full" onClick={() => upgrade(plan.id)}>
              {billing?.demoMode ? "Demo upgrade" : "Checkout"}
            </button>
          </div>
        ))}
      </div>
      <button
        className="btn btn-ghost mt-6"
        onClick={async () => {
          const res = await fetch("/api/billing/portal", { method: "POST" });
          const data = await res.json();
          if (data.url) window.location.href = data.url;
        }}
      >
        Open billing portal
      </button>
    </div>
  );
}
