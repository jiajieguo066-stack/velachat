import { errorResponse, requireUser } from "@/lib/http";
import { exportWorkspace } from "@/lib/privacy";

export async function GET() {
  try {
    const user = await requireUser();
    const data = exportWorkspace(user.workspace.id);
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": "attachment; filename=velachat-export.json",
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
