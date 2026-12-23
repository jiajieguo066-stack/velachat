import { errorResponse, json, requireUser } from "@/lib/http";
import { eraseWorkspaceData } from "@/lib/privacy";

export async function POST() {
  try {
    const user = await requireUser();
    const result = eraseWorkspaceData(user.workspace.id);
    return json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
