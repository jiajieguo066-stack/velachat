"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApp } from "@/components/providers";

export default function AnalyticsPage() {
  const { dict } = useApp();
  const [data, setData] = useState<{
    totals: { conversations: number; resolutionRate: number; avgResponseMs: number; creditsUsed: number };
    series: { day: string; messages: number; credits: number }[];
    topics: { name: string; value: number }[];
    timezone: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData);
  }, []);

  return (
    <div>
      <h1 className="text-4xl">{dict.app.analytics}</h1>
      <p className="mt-2 text-sm text-muted">Rendered in workspace timezone {data?.timezone || "UTC"}.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {[
          ["Conversations", data?.totals.conversations],
          ["Resolution rate", data ? `${data.totals.resolutionRate}%` : "—"],
          ["Avg response", data ? `${data.totals.avgResponseMs} ms` : "—"],
          ["Credit burn", data?.totals.creditsUsed],
        ].map(([label, value]) => (
          <div key={String(label)} className="card p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-2 text-3xl">{value ?? "—"}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card h-80 p-4">
          <p className="mb-3 text-sm font-semibold">Messages over time</p>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={data?.series || []}>
              <CartesianGrid stroke="#e3eaf2" />
              <XAxis dataKey="day" hide />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="messages" stroke="#1f6feb" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card h-80 p-4">
          <p className="mb-3 text-sm font-semibold">Credit burn rate</p>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={data?.series || []}>
              <CartesianGrid stroke="#e3eaf2" />
              <XAxis dataKey="day" hide />
              <YAxis />
              <Tooltip />
              <Bar dataKey="credits" fill="#ff7a59" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card h-80 p-4 lg:col-span-2">
          <p className="mb-3 text-sm font-semibold">Top topics</p>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={data?.topics || []}>
              <CartesianGrid stroke="#e3eaf2" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#122033" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
