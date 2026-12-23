"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";

type Source = {
  id: string;
  name: string;
  type: string;
  char_count: number;
  chunk_count: number;
  status: string;
  agent_name?: string;
  agent_id: string;
};

export default function KnowledgePage() {
  const { dict } = useApp();
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [agentId, setAgentId] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load(nextAgent = agentId) {
    const res = await fetch(`/api/knowledge${nextAgent ? `?agentId=${nextAgent}` : ""}`);
    const data = await res.json();
    setSources(data.sources || []);
  }

  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then((d) => {
        setAgents(d.agents || []);
        const first = d.agents?.[0]?.id || "";
        setAgentId(first);
        void load(first);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function upload(file: File) {
    const form = new FormData();
    form.set("agentId", agentId);
    form.set("file", file);
    const res = await fetch("/api/knowledge", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else {
      setError(null);
      await load();
    }
  }

  async function addText(type: "text" | "qa" | "url") {
    const res = await fetch("/api/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, type, content: text, url, question, answer, name: type === "url" ? url : undefined }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else {
      setError(null);
      setText("");
      setUrl("");
      setQuestion("");
      setAnswer("");
      await load();
    }
  }

  return (
    <div>
      <h1 className="text-4xl">{dict.app.knowledge}</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <select
          className="input !w-56"
          value={agentId}
          onChange={(e) => {
            setAgentId(e.target.value);
            void load(e.target.value);
          }}
        >
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <label className="btn btn-ghost cursor-pointer">
          {dict.app.upload}
          <input
            type="file"
            className="hidden"
            accept=".txt,.md,.csv,.json,.pdf"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-4">
          <p className="font-semibold">Raw text</p>
          <textarea className="input mt-2 min-h-28" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-primary mt-3" onClick={() => addText("text")}>
            Index text
          </button>
        </div>
        <div className="card p-4">
          <p className="font-semibold">Website URL</p>
          <input className="input mt-2" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
          <button className="btn btn-primary mt-3" onClick={() => addText("url")}>
            Crawl URL
          </button>
        </div>
        <div className="card p-4">
          <p className="font-semibold">Q&A pair</p>
          <input className="input mt-2" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Question" />
          <textarea className="input mt-2 min-h-20" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Answer" />
          <button className="btn btn-primary mt-3" onClick={() => addText("qa")}>
            Add pair
          </button>
        </div>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Chars</th>
              <th className="px-4 py-3">Chunks</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id} className="border-b border-line/70">
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.type}</td>
                <td className="px-4 py-3">{s.char_count.toLocaleString()}</td>
                <td className="px-4 py-3">{s.chunk_count}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="mr-3 text-teal"
                    onClick={async () => {
                      await fetch(`/api/knowledge/${s.id}?action=retrain`, { method: "POST" });
                      await load();
                    }}
                  >
                    Retrain
                  </button>
                  <button
                    className="text-red-700"
                    onClick={async () => {
                      await fetch(`/api/knowledge/${s.id}`, { method: "DELETE" });
                      await load();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
