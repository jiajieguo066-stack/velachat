"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";

const TYPES = ["whatsapp", "telegram", "instagram", "slack", "shopify", "zendesk", "mcp"];

export default function ChannelsPage() {
  const { dict } = useApp();
  const [channels, setChannels] = useState<Array<{ id: string; type: string; status: string; config_json: string }>>([]);
  const [keys, setKeys] = useState<Array<{ id: string; name: string; prefix: string; revoked_at: string | null }>>([]);
  const [webhooks, setWebhooks] = useState<Array<{ id: string; url: string; events: string }>>([]);
  const [mcp, setMcp] = useState<{ endpoint: string } | null>(null);
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [hookUrl, setHookUrl] = useState("https://example.com/hooks");

  async function load() {
    const [c, k, w] = await Promise.all([
      fetch("/api/channels").then((r) => r.json()),
      fetch("/api/keys").then((r) => r.json()),
      fetch("/api/webhooks").then((r) => r.json()),
    ]);
    setChannels(c.channels || []);
    setMcp(c.mcp);
    setKeys(k.keys || []);
    setWebhooks(w.webhooks || []);
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div>
      <h1 className="text-4xl">{dict.app.channels}</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {TYPES.map((type) => {
          const current = channels.find((c) => c.type === type);
          return (
            <div key={type} className="card p-5">
              <p className="text-lg font-semibold capitalize">{type}</p>
              <p className="mt-1 text-sm text-muted">{current ? current.status : "Not configured"}</p>
              <button
                className="btn btn-ghost mt-3"
                onClick={async () => {
                  await fetch("/api/channels", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type, config: { enabled: true } }),
                  });
                  await load();
                }}
              >
                Save adapter
              </button>
            </div>
          );
        })}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="text-2xl">API keys</h2>
        <button
          className="btn btn-primary mt-3"
          onClick={async () => {
            const res = await fetch("/api/keys", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: "Production" }),
            });
            const data = await res.json();
            if (res.ok) setFreshKey(data.key);
            await load();
          }}
        >
          Generate key
        </button>
        {freshKey && <p className="mt-3 break-all text-sm">Copy now: {freshKey}</p>}
        <div className="mt-4 space-y-2 text-sm">
          {keys.map((key) => (
            <div key={key.id} className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
              <span>
                {key.name} · {key.prefix}… {key.revoked_at ? "(revoked)" : ""}
              </span>
              {!key.revoked_at && (
                <button
                  onClick={async () => {
                    await fetch(`/api/keys/${key.id}`, { method: "DELETE" });
                    await load();
                  }}
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">POST /api/v1/chat with Authorization: Bearer &lt;key&gt;</p>
      </div>

      <div className="card mt-6 p-5">
        <h2 className="text-2xl">Webhooks</h2>
        <div className="mt-3 flex gap-2">
          <input className="input" value={hookUrl} onChange={(e) => setHookUrl(e.target.value)} />
          <button
            className="btn btn-primary"
            onClick={async () => {
              await fetch("/api/webhooks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: hookUrl, events: "lead,escalation" }),
              });
              await load();
            }}
          >
            Add
          </button>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {webhooks.map((hook) => (
            <li key={hook.id}>
              {hook.url} · {hook.events}
            </li>
          ))}
        </ul>
      </div>

      <div className="card mt-6 p-5">
        <h2 className="text-2xl">MCP server</h2>
        <p className="mt-2 text-sm text-muted">Endpoint: {mcp?.endpoint}</p>
        <p className="mt-1 text-sm text-muted">Tools: chat, search_knowledge, list_leads. Authenticate with a workspace API key.</p>
      </div>
    </div>
  );
}
