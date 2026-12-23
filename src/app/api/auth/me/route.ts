import { getSessionUser } from "@/lib/auth";
import { json } from "@/lib/http";
import { billingSnapshot } from "@/lib/billing";
import { planOf } from "@/lib/plans";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return json({ user: null }, 401);
  const billing = billingSnapshot(user.workspace.id);
  return json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    workspace: user.workspace,
    billing,
    plan: planOf(user.workspace.plan),
  });
}
