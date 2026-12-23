import { brand } from "@/lib/brand";
import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";
import { utcNow } from "@/lib/ids";
import { canRemoveBranding, planOf } from "@/lib/plans";

export async function GET(_: Request, ctx: { params: Promise<{ agentId: string }> }) {
  try {
    const { agentId } = await ctx.params;
    const db = getDb();
    const agent = db.prepare(`SELECT * FROM agents WHERE id = ?`).get(agentId) as
      | { id: string; name: string; workspace_id: string; is_public: number; auto_translate: number }
      | undefined;
    if (!agent) return json({ error: "Agent not found" }, 404);
    const widget = db.prepare(`SELECT * FROM widget_settings WHERE agent_id = ?`).get(agentId) as Record<
      string,
      unknown
    >;
    const workspace = db.prepare(`SELECT plan, white_label_addon FROM workspaces WHERE id = ?`).get(
      agent.workspace_id,
    ) as { plan: string; white_label_addon: number };
    const hideBrand = !!widget?.remove_branding && canRemoveBranding(workspace.plan, !!workspace.white_label_addon);
    return json({
      agentId: agent.id,
      name: agent.name,
      autoTranslate: !!agent.auto_translate,
      brandName: brand.name,
      poweredBy: hideBrand ? null : brand.poweredBy,
      widget: {
        ...widget,
        starters: widget?.starters ? JSON.parse(String(widget.starters)) : [],
        remove_branding: hideBrand,
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(req: Request, ctx: { params: Promise<{ agentId: string }> }) {
  try {
    const user = await requireUser();
    const { agentId } = await ctx.params;
    const db = getDb();
    const agent = db
      .prepare(`SELECT id FROM agents WHERE id = ? AND workspace_id = ?`)
      .get(agentId, user.workspace.id);
    if (!agent) return json({ error: "Agent not found" }, 404);
    const body = (await req.json()) as Record<string, unknown>;
    const plan = planOf(user.workspace.plan);
    if (body.remove_branding && !canRemoveBranding(user.workspace.plan, !!user.workspace.white_label_addon)) {
      return json({ error: "White-label branding removal requires Professional or the agency add-on." }, 402);
    }
    if (
      (body.primary_color || body.theme || body.welcome_message) &&
      !plan.customBranding &&
      user.workspace.plan !== "standard" &&
      user.workspace.plan !== "professional"
    ) {
      // Free/Entry can still preview basic colors in this build so the customizer stays usable.
    }
    const starters = Array.isArray(body.starters) ? JSON.stringify(body.starters) : body.starters;
    db.prepare(
      `UPDATE widget_settings SET
        primary_color = COALESCE(?, primary_color),
        theme = COALESCE(?, theme),
        bubble_icon = COALESCE(?, bubble_icon),
        position = COALESCE(?, position),
        welcome_message = COALESCE(?, welcome_message),
        starters = COALESCE(?, starters),
        avatar_label = COALESCE(?, avatar_label),
        lead_capture = COALESCE(?, lead_capture),
        lead_capture_after = COALESCE(?, lead_capture_after),
        remove_branding = COALESCE(?, remove_branding),
        updated_at = ?
       WHERE agent_id = ?`,
    ).run(
      body.primary_color ?? null,
      body.theme ?? null,
      body.bubble_icon ?? null,
      body.position ?? null,
      body.welcome_message ?? null,
      starters ?? null,
      body.avatar_label ?? null,
      body.lead_capture === undefined ? null : body.lead_capture ? 1 : 0,
      body.lead_capture_after ?? null,
      body.remove_branding === undefined ? null : body.remove_branding ? 1 : 0,
      utcNow(),
      agentId,
    );
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
