"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";

export default function AgentsPage() {
  const { dict } = useApp();
  const [agents, setAgents] = useState<Array<{ id: string; name: string; model: string; char_count: number; source_count: number }>>([]);
  const [name, setName] = useState("");

  async function load() {
    const res = await fetch("/api/agents");
    const data = await res.json();
    setAgents(data.agents || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function create() {
    const res = await fetch("/api/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name || "New agent" }),
    });
    const data = await res.json();
    if (res.ok) window.location.href = `/app/agents/${data.id}`;
    else alert(data.error);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl">{dict.app.agents}</h1>
        <div className="flex gap-2">
          <input className="input !w-48" placeholder="Agent name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary" onClick={create}>
            {dict.app.newAgent}
          </button>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {agents.map((agent) => (
          <Link key={agent.id} href={`/app/agents/${agent.id}`} className="card p-5">
            <h2 className="text-2xl">{agent.name}</h2>
            <p className="mt-2 text-sm text-muted">
              {agent.model} · {agent.source_count} sources · {agent.char_count.toLocaleString()} chars
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
