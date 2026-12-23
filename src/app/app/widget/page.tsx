"use client";

import { useEffect, useMemo, useState } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { useApp } from "@/components/providers";

export default function WidgetPage() {
  const { dict } = useApp();
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [agentId, setAgentId] = useState("");
  const [widget, setWidget] = useState({
    primary_color: "#1F6FEB",
    theme: "light",
    bubble_icon: "chat",
    position: "right",
    welcome_message: "",
    starters: "What is the return window?",
    avatar_label: "AI",
    lead_capture: true,
    remove_branding: false,
  });
  const [error, setError] = useState<string | null>(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then((d) => {
        setAgents(d.agents || []);
        const first = d.agents?.[0]?.id;
        if (first) setAgentId(first);
      });
  }, []);

  useEffect(() => {
    if (!agentId) return;
    fetch(`/api/widget/${agentId}`)
      .then((r) => r.json())
      .then((d) => {
        setWidget({
          primary_color: d.widget.primary_color,
          theme: d.widget.theme,
          bubble_icon: d.widget.bubble_icon,
          position: d.widget.position,
          welcome_message: d.widget.welcome_message,
          starters: (d.widget.starters || []).join("\n"),
          avatar_label: d.widget.avatar_label,
          lead_capture: !!d.widget.lead_capture,
          remove_branding: !!d.widget.remove_branding,
        });
      });
  }, [agentId]);

  const embed = useMemo(
    () => `<script src="${origin}/widget.js" data-agent-id="${agentId}"></script>`,
    [origin, agentId],
  );
  const iframe = useMemo(() => `${origin}/embed/${agentId}`, [origin, agentId]);

  async function save() {
    const res = await fetch(`/api/widget/${agentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...widget,
        starters: widget.starters.split("\n").map((s) => s.trim()).filter(Boolean),
      }),
    });
    const data = await res.json();
    setError(res.ok ? null : data.error);
  }

  return (
    <div>
      <h1 className="text-4xl">{dict.app.widget}</h1>
      <div className="mt-4">
        <select className="input !w-56" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="card space-y-3 p-5">
          <label className="block text-sm">
            Brand color
            <input className="input mt-1" type="color" value={widget.primary_color} onChange={(e) => setWidget({ ...widget, primary_color: e.target.value })} />
          </label>
          <label className="block text-sm">
            Theme
            <select className="input mt-1" value={widget.theme} onChange={(e) => setWidget({ ...widget, theme: e.target.value })}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label className="block text-sm">
            Position
            <select className="input mt-1" value={widget.position} onChange={(e) => setWidget({ ...widget, position: e.target.value })}>
              <option value="right">Right</option>
              <option value="left">Left</option>
            </select>
          </label>
          <label className="block text-sm">
            Welcome message
            <textarea className="input mt-1 min-h-20" value={widget.welcome_message} onChange={(e) => setWidget({ ...widget, welcome_message: e.target.value })} />
          </label>
          <label className="block text-sm">
            Starter chips, one per line
            <textarea className="input mt-1 min-h-20" value={widget.starters} onChange={(e) => setWidget({ ...widget, starters: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={widget.lead_capture} onChange={(e) => setWidget({ ...widget, lead_capture: e.target.checked })} />
            Lead capture
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={widget.remove_branding} onChange={(e) => setWidget({ ...widget, remove_branding: e.target.checked })} />
            Remove “Powered by” branding
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn btn-primary" onClick={save}>
            {dict.app.save}
          </button>
          <div>
            <p className="text-sm font-semibold">Embed script</p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-ivory p-3 text-xs">{embed}</pre>
            <p className="mt-3 text-sm font-semibold">Iframe URL</p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-ivory p-3 text-xs">{iframe}</pre>
          </div>
        </div>
        <div className="h-[640px]">{agentId && <ChatPanel agentId={agentId} compact />}</div>
      </div>
    </div>
  );
}
