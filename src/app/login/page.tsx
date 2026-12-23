"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { brand } from "../../../brand.config";
import { BrandMark } from "@/components/brand-mark";
import { useApp } from "@/components/providers";
import { LanguageSwitcher } from "@/components/switchers";

function LoginForm() {
  const { dict } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState<string>(brand.demoEmail);
  const [password, setPassword] = useState<string>(brand.demoPassword);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function demo() {
    setBusy(true);
    const res = await fetch("/api/auth/demo", { method: "POST" });
    if (res.ok) router.push("/app");
    else setError("Demo workspace is unavailable.");
    setBusy(false);
  }

  useEffect(() => {
    if (params.get("demo") === "1") void demo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Unable to sign in");
    else router.push(params.get("next") || "/app");
    setBusy(false);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/">
          <BrandMark />
        </Link>
        <LanguageSwitcher />
      </div>
      <div className="card p-7">
        <h1 className="text-3xl">{dict.auth.loginTitle}</h1>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={dict.auth.email} />
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={dict.auth.password} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>
            {dict.auth.submitLogin}
          </button>
        </form>
        <button className="btn btn-teal mt-3 w-full" onClick={demo} disabled={busy}>
          {dict.auth.demo}
        </button>
        <p className="mt-4 text-sm text-muted">
          {dict.auth.noAccount} <Link href="/signup">{dict.nav.start}</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
