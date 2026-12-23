"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { formatInTimeZone } from "@/lib/time";

type Conv = { id: string; agent_name: string; status: string; last_message: string; updated_at: string };
type Msg = { id: string; role: string; content: string; sources_json?: string; created_at: string };

export default function ConversationsPage() {
  const { dict, timezone, locale } = useApp();
  const [status, setStatus] = useState("");
  const [list, setList] = useState<Conv[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [reply, setReply] = useState("");

  async function load() {
    const res = await fetch(`/api/conversations${status ? `?status=${status}` : ""}`);
    const data = await res.json();
    setList(data.conversations || []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function open(id: string) {
    setActive(id);
    const res = await fetch(`/api/conversations/${id}`);
    const data = await res.json();
    setMessages(data.messages || []);
  }

  async function sendReply() {
    if (!active || !reply.trim()) return;
    await fetch(`/api/conversations/${active}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: reply }),
    });
    setReply("");
    await open(active);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-4xl">{dict.app.conversations}</h1>
        <select className="input !w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="escalated">Escalated</option>
          <option value="resolved">Resolved</option>
          <option value="open">Open</option>
        </select>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="card max-h-[70vh] overflow-y-auto">
          {list.map((c) => (
            <button key={c.id} className="block w-full border-b border-line px-4 py-3 text-left" onClick={() => open(c.id)}>
              <div className="flex justify-between text-xs text-muted">
                <span>{c.agent_name}</span>
                <span>{c.status}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm">{c.last_message}</p>
              <p className="mt-1 text-[11px] text-muted">{formatInTimeZone(c.updated_at, timezone, locale)}</p>
            </button>
          ))}
        </div>
        <div className="card flex min-h-[70vh] flex-col p-4">
          <div className="flex-1 space-y-3 overflow-y-auto">
            {messages.map((m) => (
              <div key={m.id} className="rounded-2xl bg-ivory px-3 py-2 text-sm">
                <p className="text-[11px] uppercase tracking-wide text-muted">
                  {m.role} · {formatInTimeZone(m.created_at, timezone, locale)}
                </p>
                <p className="mt-1 whitespace-pre-wrap">{m.content}</p>
                {m.sources_json && (
                  <pre className="mt-2 overflow-x-auto text-[11px] text-muted">{m.sources_json}</pre>
                )}
              </div>
            ))}
          </div>
          {active && (
            <div className="mt-3 flex gap-2">
              <input className="input" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Human takeover reply" />
              <button className="btn btn-primary" onClick={sendReply}>
                Send
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
