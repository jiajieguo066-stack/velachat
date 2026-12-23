"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { useApp } from "@/components/providers";
import { formatMoney } from "@/lib/currency";
import { PLANS, WHITE_LABEL_ADDON } from "@/lib/plans";
import { faqJsonLd } from "@/lib/seo";

const ROWS: { label: string; values: (string | boolean)[] }[] = [
  { label: "Message credits / month", values: ["100", "1,500", "10,000", "40,000"] },
  { label: "AI agents", values: ["1", "1", "7", "20"] },
  { label: "Characters / agent", values: ["400K", "33M", "44M", "55M"] },
  { label: "Team members", values: ["1", "5", "20", "1,000"] },
  { label: "Live chat escalation", values: [false, false, true, true] },
  { label: "Custom branding", values: [false, false, true, true] },
  { label: "Analytics sharing", values: [false, false, true, true] },
  { label: "White-label / remove branding", values: [false, false, false, true] },
  { label: "Custom domain SSO", values: [false, false, false, true] },
  { label: "API access", values: [false, true, true, true] },
  { label: "Webhooks", values: [false, false, true, true] },
];

export default function PricingPage() {
  const { dict, currency } = useApp();
  const [yearly, setYearly] = useState(true);
  const plans = useMemo(() => [PLANS.free, PLANS.entry, PLANS.standard, PLANS.professional], []);
  const faqs = [
    { q: "Does a free plan exist?", a: "Yes. Free includes 100 message credits, one agent, and 400K characters." },
    { q: "How do yearly prices work?", a: "Yearly billing is the monthly equivalent with two months free." },
  ];

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />
      <SiteHeader showCurrency />
      <main className="hero-wash">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-2xl">
          <h1 className="text-5xl">{dict.pricing.title}</h1>
          <p className="mt-4 text-muted">{dict.pricing.subtitle}</p>
        </div>
        <div className="mt-8 inline-flex rounded-full border border-line p-1">
          <button className={`btn !py-2 ${!yearly ? "btn-primary" : ""}`} onClick={() => setYearly(false)}>
            {dict.pricing.monthly}
          </button>
          <button className={`btn !py-2 ${yearly ? "btn-primary" : ""}`} onClick={() => setYearly(true)}>
            {dict.pricing.yearly}
          </button>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-4">
          {plans.map((plan) => {
            const price = yearly ? plan.yearlyMonthlyUsd : plan.monthlyUsd;
            return (
              <div key={plan.id} className={`card p-6 ${plan.id === "standard" ? "ring-2 ring-teal" : ""}`}>
                {plan.id === "standard" && (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">{dict.pricing.popular}</p>
                )}
                <h2 className="mt-2 text-3xl">{plan.name}</h2>
                <p className="mt-4 text-4xl">
                  {formatMoney(price, currency)}
                  <span className="text-base text-muted">{dict.pricing.perMonth}</span>
                </p>
                {yearly && plan.monthlyUsd > 0 && (
                  <p className="mt-1 text-xs text-muted">{dict.pricing.billedYearly}</p>
                )}
                <ul className="mt-5 space-y-2 text-sm text-muted">
                  <li>{plan.credits.toLocaleString()} credits / month</li>
                  <li>{plan.agents} agent{plan.agents > 1 ? "s" : ""}</li>
                  <li>{plan.charsPerAgent.toLocaleString()} characters</li>
                  <li>{plan.teamMembers} team members</li>
                </ul>
                <Link href="/signup" className="btn btn-primary mt-6 w-full">
                  {plan.id === "free" ? dict.pricing.ctaFree : dict.pricing.ctaPaid}
                </Link>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-muted">{dict.pricing.vatNote}</p>

        <div className="card mt-12 overflow-x-auto p-4">
          <h2 className="px-2 py-3 text-2xl">{dict.pricing.compare}</h2>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-3 py-3">{dict.pricing.feature}</th>
                {plans.map((p) => (
                  <th key={p.id} className="px-3 py-3">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-b border-line/70">
                  <td className="px-3 py-3">{row.label}</td>
                  {row.values.map((value, i) => (
                    <td key={i} className="px-3 py-3">
                      {typeof value === "boolean" ? (value ? "Yes" : "—") : value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card mt-8 p-6">
          <h2 className="text-3xl">{dict.pricing.addonTitle}</h2>
          <p className="mt-2 text-muted">{dict.pricing.addonBody}</p>
          <p className="mt-4 text-2xl">
            {formatMoney(WHITE_LABEL_ADDON.monthlyUsd, currency)}
            {dict.pricing.perMonth}
          </p>
        </div>
      </div>
      </main>
      <SiteFooter />
    </div>
  );
}
