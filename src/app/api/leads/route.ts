import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const leads = getDb()
      .prepare(
        `SELECT l.*, a.name as agent_name FROM leads l JOIN agents a ON a.id = l.agent_id WHERE l.workspace_id = ? ORDER BY l.created_at DESC`,
      )
      .all(user.workspace.id) as Array<Record<string, string>>;
    if (new URL(req.url).searchParams.get("format") === "csv") {
      const header = "name,email,agent,created_at";
      const rows = leads.map((l) =>
        [l.name, l.email, l.agent_name, l.created_at].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(","),
      );
      return new Response([header, ...rows].join("\n"), {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": "attachment; filename=leads.csv",
        },
      });
    }
    return json({ leads });
  } catch (err) {
    return errorResponse(err);
  }
}
