"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./providers";

export function CookieBanner() {
  const { consent, setConsent, dict } = useApp();
  const pathname = usePathname();
  if (pathname?.startsWith("/embed")) return null;
  if (consent !== "unknown") return null;
  return (
    <div className="fixed inset-x-0 top-[73px] z-40 px-4">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow)] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold">{dict.cookie.title}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{dict.cookie.body}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary !py-2 !text-xs" onClick={() => setConsent("all")}>
            {dict.cookie.accept}
          </button>
          <button className="btn btn-ghost !py-2 !text-xs" onClick={() => setConsent("essential")}>
            {dict.cookie.essential}
          </button>
          <Link href="/privacy" className="self-center text-xs underline underline-offset-4">
            {dict.cookie.privacy}
          </Link>
        </div>
      </div>
    </div>
  );
}
