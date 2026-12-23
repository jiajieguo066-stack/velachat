import { billingSnapshot } from "@/lib/billing";
import { errorResponse, json, requireUser } from "@/lib/http";
import { PLANS, WHITE_LABEL_ADDON } from "@/lib/plans";

export async function GET() {
  try {
    const user = await requireUser();
    return json({ billing: billingSnapshot(user.workspace.id), plans: PLANS, addon: WHITE_LABEL_ADDON });
  } catch (err) {
    return errorResponse(err);
  }
}
