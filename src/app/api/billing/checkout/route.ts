import { createCheckoutSession } from "@/lib/billing";
import { errorResponse, json, requireUser } from "@/lib/http";
import type { PlanId } from "@/lib/plans";
import type { CurrencyCode } from "@/lib/brand";
import { brand } from "@/lib/brand";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = (await req.json()) as {
      plan?: PlanId;
      interval?: "monthly" | "yearly";
      currency?: CurrencyCode;
      vatId?: string;
      taxCountry?: string;
      locale?: string;
    };
    const result = await createCheckoutSession({
      workspaceId: user.workspace.id,
      plan: body.plan || "standard",
      interval: body.interval || "monthly",
      currency: body.currency || "USD",
      vatId: body.vatId,
      taxCountry: body.taxCountry,
      locale: body.locale,
      successUrl: `${brand.url}/app/billing?upgraded=1`,
      cancelUrl: `${brand.url}/app/billing`,
    });
    return json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
