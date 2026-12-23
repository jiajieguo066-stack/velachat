"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { useApp } from "@/components/providers";
import { LanguageSwitcher } from "@/components/switchers";

const NAV = [
  ["overview", "/app"],
  ["agents", "/app/agents"],
  ["knowledge", "/app/knowledge"],
  ["conversations", "/app/conversations"],
  ["leads", "/app/leads"],
  ["analytics", "/app/analytics"],
  ["widget", "/app/widget"],
  ["channels", "/app/channels"],
  ["billing", "/app/billing"],
  ["settings", "/app/settings"],
] as const;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dict } = useApp();
  const [me, setMe] = useState<{ workspace: { name: string; is_demo: number; credits_used: number; plan: string }; plan: { credits: number } } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (r) => {
        if (!r.ok) {
          router.push("/login");
          return;
        }
        setMe(await r.json());
      })
      .catch(() => router.push("/login"));
  }, [router]);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(#ffffff,#f7fbff)]">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <Link href="/app">
              <BrandMark />
            </Link>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold">{me?.workspace.name || "Workspace"}</p>
              {!!me?.workspace.is_demo && <p className="text-xs text-teal">{dict.app.demoBadge}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden text-sm text-muted md:block">
              {dict.app.credits}: {me?.workspace.credits_used ?? "—"} / {me?.plan.credits ?? "—"}
            </p>
            <LanguageSwitcher />
            <button className="text-sm font-semibold text-muted" onClick={signOut}>
              {dict.app.signOut}
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-3">
          {NAV.map(([key, href]) => {
            const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`app-tab ${active ? "app-tab-active" : ""}`}>
                {dict.app[key]}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">{children}</main>
    </div>
  );
}
