/**
 * Single source of truth for product branding.
 * Rename the product here and the entire app, widget, emails, SEO, and legal pages follow.
 */
export const brand = {
  name: "VelaChat",
  shortName: "Vela",
  legalName: "VelaChat, Inc.",
  tagline: "The website-embeddable AI support agent for global teams.",
  description:
    "Train grounded AI agents on your knowledge, embed a refined chat widget, escalate to humans, and bill by message credits — with white-label for agencies.",
  domain: "velachat.com",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  supportEmail: "hello@velachat.com",
  privacyEmail: "privacy@velachat.com",
  salesEmail: "sales@velachat.com",
  twitter: "@velachat",
  poweredBy: "Powered by VelaChat",
  demoEmail: "demo@velachat.app",
  demoPassword: "demo1234",
  cookiePrefix: "vela",
  defaultLocale: "en" as const,
  locales: ["en", "es", "fr", "de", "ja", "zh"] as const,
  currencies: ["USD", "EUR", "GBP"] as const,
  colors: {
    ink: "#122033",
    ivory: "#F3F8FF",
    paper: "#FFFFFF",
    teal: "#1F6FEB",
    tealDark: "#1558C0",
    copper: "#FF7A59",
    line: "#E3EAF2",
    muted: "#5B6B7C",
  },
} as const;

export type Brand = typeof brand;
export type Locale = (typeof brand.locales)[number];
export type CurrencyCode = (typeof brand.currencies)[number];

export function brandTitle(page?: string) {
  return page ? `${page} · ${brand.name}` : `${brand.name} — ${brand.tagline}`;
}
