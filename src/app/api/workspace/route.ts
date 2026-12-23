import { getDb } from "@/lib/db";
import { errorResponse, json, requireUser } from "@/lib/http";

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const body = (await req.json()) as Record<string, string>;
    getDb()
      .prepare(
        `UPDATE workspaces SET
          name = COALESCE(?, name),
          timezone = COALESCE(?, timezone),
          locale = COALESCE(?, locale),
          currency = COALESCE(?, currency),
          vat_id = COALESCE(?, vat_id),
          tax_country = COALESCE(?, tax_country),
          data_residency = COALESCE(?, data_residency)
         WHERE id = ?`,
      )
      .run(
        body.name ?? null,
        body.timezone ?? null,
        body.locale ?? null,
        body.currency ?? null,
        body.vat_id ?? null,
        body.tax_country ?? null,
        body.data_residency ?? null,
        user.workspace.id,
      );
    return json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
