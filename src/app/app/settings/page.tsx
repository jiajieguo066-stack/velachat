"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { WORKSPACE_TIMEZONES } from "@/lib/time";

export default function SettingsPage() {
  const { dict } = useApp();
  const [form, setForm] = useState({
    name: "",
    timezone: "UTC",
    locale: "en",
    currency: "USD",
    vat_id: "",
    tax_country: "",
    data_residency: "eu",
  });
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setForm({
          name: d.workspace.name,
          timezone: d.workspace.timezone,
          locale: d.workspace.locale,
          currency: d.workspace.currency,
          vat_id: d.workspace.vat_id || "",
          tax_country: d.workspace.tax_country || "",
          data_residency: d.workspace.data_residency,
        });
      });
  }, []);

  async function save() {
    await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setMessage("Settings saved.");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">{dict.app.settings}</h1>
      <div className="card mt-6 space-y-3 p-5">
        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label className="block text-sm">
          {dict.app.timezone}
          <select className="input mt-1" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
            {WORKSPACE_TIMEZONES.map((tz) => (
              <option key={tz}>{tz}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {dict.app.residency}
          <select className="input mt-1" value={form.data_residency} onChange={(e) => setForm({ ...form, data_residency: e.target.value })}>
            <option value="eu">European Union</option>
            <option value="ch">Switzerland</option>
            <option value="us">United States</option>
          </select>
        </label>
        <input className="input" placeholder={dict.app.vatId} value={form.vat_id} onChange={(e) => setForm({ ...form, vat_id: e.target.value })} />
        <input className="input" placeholder="Tax country" value={form.tax_country} onChange={(e) => setForm({ ...form, tax_country: e.target.value })} />
        <button className="btn btn-primary" onClick={save}>
          {dict.app.save}
        </button>
        {message && <p className="text-sm text-teal">{message}</p>}
      </div>
      <div className="card mt-6 space-y-3 p-5">
        <h2 className="text-2xl">Privacy controls</h2>
        <a className="btn btn-ghost" href="/api/workspace/export">
          {dict.app.export}
        </a>
        <button
          className="btn btn-ghost"
          onClick={async () => {
            const res = await fetch("/api/workspace/erase", { method: "POST" });
            const data = await res.json();
            setMessage(res.ok ? "Workspace data erased." : data.error);
          }}
        >
          {dict.app.erase}
        </button>
      </div>
    </div>
  );
}
