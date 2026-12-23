"use client";

import { brand } from "../../../brand.config";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { useApp } from "@/components/providers";

export default function PrivacyPage() {
  const { dict } = useApp();
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">{dict.legal.updated} 23 Dec 2026</p>
        <h1 className="mt-3 text-5xl">{dict.legal.privacyTitle}</h1>
        <div className="mt-8 space-y-5 text-sm leading-7 text-muted">
          <p>
            {brand.legalName} processes workspace content, conversation logs, and lead details to provide {brand.name}.
            We store operational data in SQLite for this self-contained deployment and honor regional residency settings
            selected by the workspace owner.
          </p>
          <p>
            Under GDPR you may request access, export, correction, or erasure. Workspace owners can export a full JSON
            archive and delete workspace data from Settings. Contact {brand.privacyEmail} for controller requests.
          </p>
          <p>
            Essential cookies keep you signed in and remember language, currency, and consent. Optional analytics cookies
            run only after you accept them in the preference banner.
          </p>
          <p>
            Chat widgets may process visitor messages and optional lead forms. Do not submit sensitive personal or health
            information unless your workspace has an appropriate legal basis.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
