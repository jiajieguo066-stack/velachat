"use client";

import Link from "next/link";
import { brand } from "../../../brand.config";
import { useApp } from "@/components/providers";
import { LanguageSwitcher } from "@/components/switchers";

export function SiteFooter() {
  const { dict } = useApp();
  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4">
        <div>
          <p className="font-semibold">{brand.name}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{brand.tagline}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{dict.footer.product}</p>
          <div className="mt-3 flex flex-col gap-2 text-muted">
            <Link href="/pricing">{dict.nav.pricing}</Link>
            <Link href="/login">{dict.nav.login}</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{dict.footer.legal}</p>
          <div className="mt-3 flex flex-col gap-2 text-muted">
            <Link href="/privacy">{dict.legal.privacyTitle}</Link>
            <Link href="/terms">{dict.legal.termsTitle}</Link>
          </div>
        </div>
        <div className="text-sm text-muted">
          <LanguageSwitcher />
          <p className="mt-4">
            © {new Date().getFullYear()} {brand.legalName}. {dict.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
