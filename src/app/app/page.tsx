"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { formatInTimeZone } from "@/lib/time";

export default function OverviewPage() {
  const { dict, timezone } = useApp();
  const [data, setData] = useState<{
    totals: { conversations: number; messages: number; resolutionRate: number; creditsUsed: number };
    series: { day: string; messages: number }[];
  } | null>(null);
  const [agents, setAgents] = useState<{ id: string; name: string; source_count: number }[]>([]);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setData);
    fetch("/api/agents").then((r) => r.json()).then((d) => setAgents(d.agents || []));
  }, []);

  return (
    <div>
      <h1 className="text-4xl">{dict.app.overview}</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {[
          ["Conversations", data?.totals.conversations],
          ["Messages", data?.totals.messages],
          ["Resolution", data ? `${data.totals.resolutionRate}%` : "—"],
          ["Credits used", data?.totals.creditsUsed],
        ].map(([label, value]) => (
          <div key={String(label)} className="card p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-2 text-3xl">{value ?? "—"}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-2xl">{dict.app.agents}</h2>
          <div className="mt-4 space-y-3">
            {agents.map((agent) => (
              <Link key={agent.id} href={`/app/agents/${agent.id}`} className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
                <span>{agent.name}</span>
                <span className="text-xs text-muted">{agent.source_count} sources</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-2xl">Recent volume</h2>
          <div className="mt-4 space-y-2 text-sm">
            {(data?.series || []).slice(-7).map((row) => (
              <div key={row.day} className="flex justify-between">
                <span>{formatInTimeZone(`${row.day}T12:00:00.000Z`, timezone, "en", { hour: undefined, minute: undefined })}</span>
                <span>{row.messages} messages</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
