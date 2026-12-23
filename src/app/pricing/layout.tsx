import { pageMetadata } from "@/lib/seo";
import { brandTitle } from "../../../brand.config";

export const metadata = pageMetadata({
  title: brandTitle("Pricing"),
  path: "/pricing",
  description: "Credit-based plans for website-embeddable AI support agents.",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
