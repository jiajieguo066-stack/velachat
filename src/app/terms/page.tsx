"use client";

import { brand } from "../../../brand.config";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { useApp } from "@/components/providers";

export default function TermsPage() {
  const { dict } = useApp();
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">{dict.legal.updated} 23 Dec 2026</p>
        <h1 className="mt-3 text-5xl">{dict.legal.termsTitle}</h1>
        <div className="mt-8 space-y-5 text-sm leading-7 text-muted">
          <p>
            These terms govern use of {brand.name}. You are responsible for the knowledge you upload, the agents you
            publish, and the messages your visitors send.
          </p>
          <p>
            Plans renew monthly or yearly. Message credits refresh each billing period. Taxes and VAT are calculated from
            the billing country and Tax ID supplied at checkout.
          </p>
          <p>
            You may not use the service to generate unlawful, deceptive, or harmful content. We may suspend workspaces
            that abuse credits, scraping, or embed endpoints.
          </p>
          <p>Questions: {brand.supportEmail}.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
