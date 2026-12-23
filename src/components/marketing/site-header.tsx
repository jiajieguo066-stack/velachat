"use client";

import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { useApp } from "@/components/providers";
import { CurrencySwitcher, LanguageSwitcher } from "@/components/switchers";

export function SiteHeader({ showCurrency = false }: { showCurrency?: boolean }) {
  const { dict } = useApp();
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-5 md:py-4">
        <Link href="/" aria-label="Home">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/#product">{dict.nav.product}</Link>
          <Link href="/pricing">{dict.nav.pricing}</Link>
          <Link href="/privacy">{dict.nav.privacy}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {showCurrency && <CurrencySwitcher />}
          <Link href="/login" className="hidden text-sm md:inline">
            {dict.nav.login}
          </Link>
          <Link href="/login?demo=1" className="btn btn-primary !px-3 !py-2 !text-xs">
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">{dict.nav.demo}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
