import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { dayKeyInTimeZone } from "@/lib/time";

export async function GET() {
  try {
    const user = await requireUser();
    const db = getDb();
    const tz = user.workspace.timezone || "UTC";
    const messages = db
      .prepare(
        `SELECT m.created_at, m.role, m.latency_ms, m.credits
         FROM messages m JOIN conversations c ON c.id = m.conversation_id
         WHERE c.workspace_id = ?`,
      )
      .all(user.workspace.id) as { created_at: string; role: string; latency_ms: number | null; credits: number }[];
    const conversations = db
      .prepare(`SELECT status, created_at FROM conversations WHERE workspace_id = ?`)
      .all(user.workspace.id) as { status: string; created_at: string }[];
    const credits = db
      .prepare(`SELECT credits, created_at FROM credit_events WHERE workspace_id = ?`)
      .all(user.workspace.id) as { credits: number; created_at: string }[];
    const userMessages = db
      .prepare(
        `SELECT m.content FROM messages m JOIN conversations c ON c.id = m.conversation_id
         WHERE c.workspace_id = ? AND m.role = 'user'`,
      )
      .all(user.workspace.id) as { content: string }[];

    const byDay = new Map<string, number>();
    const creditByDay = new Map<string, number>();
    for (const m of messages) {
      if (m.role !== "user") continue;
      const key = dayKeyInTimeZone(m.created_at, tz);
      byDay.set(key, (byDay.get(key) || 0) + 1);
    }
    for (const c of credits) {
      const key = dayKeyInTimeZone(c.created_at, tz);
      creditByDay.set(key, (creditByDay.get(key) || 0) + c.credits);
    }
    const days = Array.from(new Set([...byDay.keys(), ...creditByDay.keys()])).sort();
    const series = days.map((day) => ({
      day,
      messages: byDay.get(day) || 0,
      credits: creditByDay.get(day) || 0,
    }));

    const resolved = conversations.filter((c) => c.status === "resolved").length;
    const escalated = conversations.filter((c) => c.status === "escalated").length;
    const latencies = messages.filter((m) => m.role === "assistant" && m.latency_ms).map((m) => m.latency_ms || 0);
    const avgLatency = latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;

    const topicCounts = new Map<string, number>();
    for (const m of userMessages) {
      const topic = m.content.toLowerCase().includes("return")
        ? "Returns"
        : m.content.toLowerCase().includes("ship")
          ? "Shipping"
          : m.content.toLowerCase().includes("sso")
            ? "SSO"
            : m.content.toLowerCase().includes("sla")
              ? "SLA"
              : m.content.toLowerCase().includes("data")
                ? "Residency"
                : "General";
      topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
    }

    return json({
      totals: {
        conversations: conversations.length,
        messages: messages.length,
        resolutionRate: conversations.length ? Math.round((resolved / conversations.length) * 100) : 0,
        escalationRate: conversations.length ? Math.round((escalated / conversations.length) * 100) : 0,
        avgResponseMs: avgLatency,
        creditsUsed: user.workspace.credits_used,
      },
      series,
      topics: Array.from(topicCounts.entries()).map(([name, value]) => ({ name, value })),
      timezone: tz,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
