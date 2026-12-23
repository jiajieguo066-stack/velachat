"use client";

import Link from "next/link";
import { ChatPanel } from "@/components/chat/chat-panel";
import { LiveWidget } from "@/components/live-widget";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { useApp } from "@/components/providers";
import { faqJsonLd, softwareJsonLd } from "@/lib/seo";

const CHANNELS = ["Website Widget", "WhatsApp", "Telegram", "Slack", "Instagram", "Shopify", "Zendesk", "MCP"];

const FAQS = [
  {
    q: "How does the live widget work?",
    a: "Add one script tag. VelaChat injects a floating bubble that opens a grounded chat iframe for the selected agent.",
  },
  {
    q: "What happens if no model key is configured?",
    a: "The runtime still retrieves knowledge chunks and synthesizes a citation-backed answer from the indexed sources.",
  },
  {
    q: "Can agencies white-label the widget?",
    a: "Professional plans and the agency add-on can remove product branding and ship under their own name.",
  },
];

export default function HomePage() {
  const { dict, locale } = useApp();
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
      <SiteHeader />
      <main>
        <section className="hero-wash border-b border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
            <div>
              <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-teal shadow-sm">
                {dict.hero.eyebrow}
              </p>
              <h1 className="mt-5 max-w-xl text-5xl leading-[1.05] md:text-6xl">{dict.hero.title}</h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted">{dict.hero.subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#sandbox" className="btn btn-teal">
                  {dict.hero.ctaPrimary}
                </a>
                <Link href="/pricing" className="btn btn-ghost">
                  {dict.hero.ctaSecondary}
                </Link>
              </div>
              <p className="mt-8 text-sm text-muted">{dict.home.trusted}</p>
            </div>
            <div id="sandbox" className="card mb-16 overflow-hidden lg:mb-0">
              <div className="border-b border-line bg-ivory px-5 py-4">
                <p className="text-sm font-semibold">{dict.hero.sandboxTitle}</p>
                <p className="text-xs text-muted">{dict.hero.sandboxHint}</p>
              </div>
              <div className="h-[520px]">
                <ChatPanel agentId="agt_northline" compact localeHint={locale} />
              </div>
            </div>
          </div>
        </section>

        <section id="product" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-2xl text-4xl">{dict.home.channelsTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted">{dict.home.channelsSubtitle}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNELS.map((channel) => (
              <div key={channel} className="rounded-2xl border border-line bg-white px-5 py-6 shadow-[0_10px_24px_rgba(18,32,51,.04)]">
                <p className="text-sm font-bold">{channel}</p>
                <p className="mt-2 text-sm leading-6 text-muted">Configure from the workspace hub and keep one knowledge base.</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-ivory">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="text-4xl">{dict.home.architectureTitle}</h2>
            <p className="mt-3 max-w-2xl text-muted">{dict.home.architectureSubtitle}</p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                [dict.home.ingest, dict.home.ingestBody],
                [dict.home.retrieve, dict.home.retrieveBody],
                [dict.home.ground, dict.home.groundBody],
              ].map(([title, body], i) => (
                <div key={title} className="rounded-[22px] bg-white p-6 shadow-[0_12px_30px_rgba(18,32,51,.06)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-copper">0{i + 1}</p>
                  <h3 className="mt-3 text-2xl">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-4xl">{dict.home.trustTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted">{dict.home.trustSubtitle}</p>
          <div className="mt-8 grid gap-3 md:grid-cols-4">
            {["GDPR", "SOC 2 readiness", "EU / CH residency", "Right to erasure"].map((badge) => (
              <div key={badge} className="rounded-2xl bg-ivory px-4 py-5 text-sm font-bold">
                {badge}
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="text-4xl">{dict.home.faqTitle}</h2>
          <div className="mt-8 space-y-4">
            {FAQS.map((faq) => (
              <details key={faq.q} className="card p-5">
                <summary className="cursor-pointer font-semibold">{faq.q}</summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <LiveWidget agentId="agt_northline" />
    </div>
  );
}
