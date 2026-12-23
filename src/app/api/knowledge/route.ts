import { crawlUrl, extractPdfText, extractPlainFile, ingestSource } from "@/lib/ingest";
import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const agentId = new URL(req.url).searchParams.get("agentId");
    const db = getDb();
    const sources = agentId
      ? db
          .prepare(
            `SELECT s.* FROM knowledge_sources s JOIN agents a ON a.id = s.agent_id WHERE a.workspace_id = ? AND s.agent_id = ? ORDER BY s.created_at DESC`,
          )
          .all(user.workspace.id, agentId)
      : db
          .prepare(
            `SELECT s.*, a.name as agent_name FROM knowledge_sources s JOIN agents a ON a.id = s.agent_id WHERE a.workspace_id = ? ORDER BY s.created_at DESC`,
          )
          .all(user.workspace.id);
    return json({ sources });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const contentType = req.headers.get("content-type") || "";
    const db = getDb();

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const agentId = String(form.get("agentId") || "");
      const file = form.get("file");
      const agent = db.prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`).get(agentId, user.workspace.id);
      if (!agent) return json({ error: "Agent not found" }, 404);
      if (!(file instanceof File)) return json({ error: "File required" }, 400);
      const buffer = Buffer.from(await file.arrayBuffer());
      const name = file.name || "upload";
      let text = "";
      if (name.toLowerCase().endsWith(".pdf")) text = await extractPdfText(buffer);
      else text = extractPlainFile(name, buffer);
      const source = await ingestSource({ agentId, type: "document", name, content: text });
      return json({ source });
    }

    const body = (await req.json()) as {
      agentId?: string;
      type?: "url" | "text" | "qa";
      name?: string;
      content?: string;
      url?: string;
      question?: string;
      answer?: string;
    };
    const agent = db
      .prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`)
      .get(body.agentId, user.workspace.id);
    if (!agent) return json({ error: "Agent not found" }, 404);

    if (body.type === "url") {
      try {
        const crawled = await crawlUrl(body.url || "");
        const source = await ingestSource({
          agentId: body.agentId!,
          type: "url",
          name: body.name || crawled.title,
          content: crawled.text,
          sourceUrl: body.url,
        });
        return json({ source });
      } catch (err) {
        return json({ error: (err as Error).message }, 422);
      }
    }

    const content =
      body.type === "qa"
        ? `Q: ${body.question || ""}\nA: ${body.answer || ""}`
        : body.content || "";
    const source = await ingestSource({
      agentId: body.agentId!,
      type: body.type === "qa" ? "qa" : "text",
      name:
        body.name ||
        (body.type === "qa"
          ? body.question || "Q&A pair"
          : (body.content || "Untitled text").slice(0, 48)),
      content,
    });
    return json({ source });
  } catch (err) {
    return errorResponse(err);
  }
}
