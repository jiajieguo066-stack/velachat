import { captureLead } from "@/lib/chat";
import { errorResponse, json } from "@/lib/http";

export async function POST(req: Request, ctx: { params: Promise<{ agentId: string }> }) {
  try {
    const { agentId } = await ctx.params;
    const body = (await req.json()) as { name?: string; email?: string; conversationId?: string };
    if (!body.email || !body.email.includes("@")) return json({ error: "Valid email required" }, 400);
    const lead = captureLead({
      agentId,
      conversationId: body.conversationId,
      name: body.name || "",
      email: body.email,
    });
    return json(lead);
  } catch (err) {
    return errorResponse(err);
  }
}
