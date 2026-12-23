"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MODELS } from "@/lib/plans";
import { AUTO_TRANSLATE_LANGUAGES } from "@/lib/i18n";

const PERSONALITIES = ["professional", "friendly", "concise", "luxury"];

export default function AgentStudioPage() {
  const { id } = useParams<{ id: string }>();
  const [agent, setAgent] = useState<Record<string, string | number> | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`/api/agents/${id}`)
      .then((r) => r.json())
      .then((d) => setAgent(d.agent));
  }, [id]);

  async function save() {
    if (!agent) return;
    await fetch(`/api/agents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(agent),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  if (!agent) return <p>Loading agent…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">Agent studio</h1>
      <div className="card mt-6 space-y-4 p-6">
        <label className="block text-sm">
          Name
          <input className="input mt-1" value={String(agent.name || "")} onChange={(e) => setAgent({ ...agent, name: e.target.value })} />
        </label>
        <label className="block text-sm">
          Description
          <input className="input mt-1" value={String(agent.description || "")} onChange={(e) => setAgent({ ...agent, description: e.target.value })} />
        </label>
        <label className="block text-sm">
          System prompt
          <textarea className="input mt-1 min-h-32" value={String(agent.system_prompt || "")} onChange={(e) => setAgent({ ...agent, system_prompt: e.target.value })} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            Personality
            <select className="input mt-1" value={String(agent.personality)} onChange={(e) => setAgent({ ...agent, personality: e.target.value })}>
              {PERSONALITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Model
            <select className="input mt-1" value={String(agent.model)} onChange={(e) => setAgent({ ...agent, model: e.target.value })}>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm">
          Temperature ({agent.temperature})
          <input
            className="mt-2 w-full"
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={Number(agent.temperature)}
            onChange={(e) => setAgent({ ...agent, temperature: Number(e.target.value) })}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!agent.auto_translate}
            onChange={(e) => setAgent({ ...agent, auto_translate: e.target.checked ? 1 : 0 })}
          />
          Auto-translate across {AUTO_TRANSLATE_LANGUAGES.length} languages
        </label>
        <label className="block text-sm">
          Escalation keywords
          <input className="input mt-1" value={String(agent.escalation_keywords || "")} onChange={(e) => setAgent({ ...agent, escalation_keywords: e.target.value })} />
        </label>
        <label className="block text-sm">
          Fallback message
          <input className="input mt-1" value={String(agent.fallback_message || "")} onChange={(e) => setAgent({ ...agent, fallback_message: e.target.value })} />
        </label>
        <button className="btn btn-primary" onClick={save}>
          {saved ? "Saved" : "Save agent"}
        </button>
      </div>
    </div>
  );
}
