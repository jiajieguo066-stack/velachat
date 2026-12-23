"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";

type Citation = { index: number; sourceName: string; sourceUrl: string | null; excerpt: string };
type Msg = {
  id?: string;
  role: "user" | "assistant" | "human";
  content: string;
  citations?: Citation[];
};

type WidgetConfig = {
  name: string;
  poweredBy: string | null;
  autoTranslate: boolean;
  widget: {
    primary_color: string;
    theme: string;
    welcome_message: string;
    starters: string[];
    avatar_label: string;
    lead_capture: number;
    remove_branding: boolean;
  };
};

export function ChatPanel({
  agentId,
  compact = false,
  localeHint,
}: {
  agentId: string;
  compact?: boolean;
  localeHint?: string;
}) {
  const locale = normalizeLocale(localeHint || (typeof navigator !== "undefined" ? navigator.language : "en"));
  const dict = getDictionary(locale);
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [askLead, setAskLead] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/widget/${agentId}`)
      .then((r) => r.json())
      .then((data) => {
        setConfig(data);
        setSuggestions(data.widget?.starters || []);
      })
      .catch(() => setError("Unable to load this agent."));
  }, [agentId]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, askLead]);

  useEffect(() => {
    if (!conversationId) return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/chat/${agentId}?conversationId=${conversationId}`);
      if (!res.ok) return;
      const data = await res.json();
      const next = (data.messages || []).map((m: { id: string; role: Msg["role"]; content: string; citations_json?: string }) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        citations: m.citations_json ? JSON.parse(m.citations_json) : undefined,
      }));
      if (next.length > messages.length) setMessages(next);
    }, 3500);
    return () => clearInterval(timer);
  }, [agentId, conversationId, messages.length]);

  const theme = config?.widget.theme === "dark" ? "dark" : "light";
  const color = config?.widget.primary_color || "#1F6FEB";
  const surface = theme === "dark" ? "#121820" : "#ffffff";
  const text = theme === "dark" ? "#f4f0e8" : "#122033";

  async function send(textValue: string) {
    const message = textValue.trim();
    if (!message || busy) return;
    setBusy(true);
    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const res = await fetch(`/api/chat/${agentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          conversationId,
          locale,
          channel: compact ? "sandbox" : "embed",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chat failed");
      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, citations: data.citations },
      ]);
      setSuggestions(data.suggestions || []);
      setAskLead(!!data.askLead);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitLead() {
    if (!leadEmail.includes("@")) return;
    await fetch(`/api/chat/${agentId}/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: leadName, email: leadEmail, conversationId }),
    });
    setAskLead(false);
  }

  async function escalate() {
    if (!conversationId) return;
    await fetch(`/api/chat/${agentId}/escalate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId }),
    });
    setMessages((prev) => [
      ...prev,
      { role: "human", content: "A specialist has been notified and will join this thread." },
    ]);
  }

  const welcome = useMemo(() => config?.widget.welcome_message || "Hello — how can I help?", [config]);

  return (
    <div
      className={`flex h-full flex-col overflow-hidden ${compact ? "rounded-[22px] border border-line" : ""}`}
      style={{ background: surface, color: text }}
    >
      <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: theme === "dark" ? "#243041" : "#e3eaf2" }}>
        <div className="grid h-9 w-9 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: color }}>
          {config?.widget.avatar_label || "AI"}
        </div>
        <div>
          <div className="text-sm font-semibold">{config?.name || "Agent"}</div>
          <div className="text-xs opacity-70">{dict.widget.online}</div>
        </div>
      </div>
      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div className="max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-6" style={{ background: theme === "dark" ? "#1b2430" : "#f3f8ff" }}>
          {welcome}
        </div>
        {messages.map((m, i) => (
          <div key={m.id || i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-6"
              style={{
                background: m.role === "user" ? color : theme === "dark" ? "#1b2430" : "#f3f8ff",
                color: m.role === "user" ? "white" : text,
              }}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
              {!!m.citations?.length && (
                <div className="mt-2 space-y-1">
                  <div className="text-[11px] uppercase tracking-wide opacity-70">{dict.widget.sources}</div>
                  {m.citations.map((c) => (
                    <a
                      key={c.index}
                      href={c.sourceUrl || "#"}
                      className="block text-xs underline underline-offset-2"
                      onClick={(e) => {
                        if (!c.sourceUrl) e.preventDefault();
                      }}
                    >
                      [{c.index}] {c.sourceName}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {askLead && (
          <div className="rounded-2xl border p-3" style={{ borderColor: theme === "dark" ? "#243041" : "#e3eaf2" }}>
            <p className="text-sm font-medium">{dict.widget.leadTitle}</p>
            <input className="input mt-2" placeholder={dict.widget.leadName} value={leadName} onChange={(e) => setLeadName(e.target.value)} />
            <input className="input mt-2" placeholder={dict.widget.leadEmail} value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} />
            <button className="btn mt-2 w-full text-white" style={{ background: color }} onClick={submitLead}>
              {dict.widget.leadSubmit}
            </button>
          </div>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
      {!!suggestions.length && (
        <div className="flex flex-wrap gap-2 px-4 pb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              className="rounded-full border px-3 py-1 text-xs font-medium"
              style={{
                borderColor: theme === "dark" ? "#243041" : "#d5e4f7",
                background: theme === "dark" ? "#1b2430" : "#f3f8ff",
              }}
              onClick={() => send(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="border-t p-3" style={{ borderColor: theme === "dark" ? "#243041" : "#e3eaf2" }}>
        <div className="flex gap-2">
          <input
            className="input"
            value={input}
            placeholder={dict.widget.placeholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
          />
          <button className="btn text-white" style={{ background: color }} onClick={() => send(input)} disabled={busy}>
            {dict.widget.send}
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] opacity-70">
          <button onClick={escalate}>{dict.widget.escalate}</button>
          {config?.poweredBy && <span>{config.poweredBy}</span>}
        </div>
      </div>
    </div>
  );
}
