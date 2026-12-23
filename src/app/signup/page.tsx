"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { useApp } from "@/components/providers";
import { LanguageSwitcher } from "@/components/switchers";

export default function SignupPage() {
  const { dict } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", workspaceName: "" });
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Unable to create account");
    else router.push("/app");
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
        <h1 className="text-3xl">{dict.auth.signupTitle}</h1>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <input className="input" placeholder={dict.auth.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder={dict.auth.workspace} value={form.workspaceName} onChange={(e) => setForm({ ...form, workspaceName: e.target.value })} />
          <input className="input" placeholder={dict.auth.email} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder={dict.auth.password} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn btn-primary w-full">{dict.auth.submitSignup}</button>
        </form>
        <p className="mt-4 text-sm text-muted">
          {dict.auth.hasAccount} <Link href="/login">{dict.nav.login}</Link>
        </p>
      </div>
    </div>
  );
}
