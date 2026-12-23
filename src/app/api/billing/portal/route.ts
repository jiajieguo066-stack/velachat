import { brand } from "@/lib/brand";
import { createPortalSession } from "@/lib/billing";
import { errorResponse, json, requireUser } from "@/lib/http";

export async function POST() {
  try {
    const user = await requireUser();
    const result = await createPortalSession(user.workspace.id, `${brand.url}/app/billing`);
    return json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
