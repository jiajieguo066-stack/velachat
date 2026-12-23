"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { formatInTimeZone } from "@/lib/time";

export default function LeadsPage() {
  const { dict, timezone, locale } = useApp();
  const [leads, setLeads] = useState<Array<{ id: string; name: string; email: string; agent_name: string; created_at: string }>>([]);

  useEffect(() => {
    fetch("/api/leads")
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-4xl">{dict.app.leads}</h1>
        <a className="btn btn-ghost" href="/api/leads?format=csv">
          Export CSV
        </a>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Captured</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b border-line/70">
                <td className="px-4 py-3">{lead.name}</td>
                <td className="px-4 py-3">{lead.email}</td>
                <td className="px-4 py-3">{lead.agent_name}</td>
                <td className="px-4 py-3">{formatInTimeZone(lead.created_at, timezone, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
