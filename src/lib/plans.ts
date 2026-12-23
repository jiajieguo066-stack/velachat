export type PlanId = "free" | "entry" | "standard" | "professional";

export type Plan = {
  id: PlanId;
  name: string;
  monthlyUsd: number;
  yearlyMonthlyUsd: number;
  credits: number;
  agents: number;
  charsPerAgent: number;
  teamMembers: number;
  liveChat: boolean;
  customBranding: boolean;
  analyticsSharing: boolean;
  whiteLabel: boolean;
  customDomainSso: boolean;
  apiAccess: boolean;
  webhooks: boolean;
  advancedModels: boolean;
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Free",
    monthlyUsd: 0,
    yearlyMonthlyUsd: 0,
    credits: 100,
    agents: 1,
    charsPerAgent: 400_000,
    teamMembers: 1,
    liveChat: false,
    customBranding: false,
    analyticsSharing: false,
    whiteLabel: false,
    customDomainSso: false,
    apiAccess: false,
    webhooks: false,
    advancedModels: false,
  },
  entry: {
    id: "entry",
    name: "Entry",
    monthlyUsd: 19,
    yearlyMonthlyUsd: 15.83,
    credits: 1500,
    agents: 1,
    charsPerAgent: 33_000_000,
    teamMembers: 5,
    liveChat: false,
    customBranding: false,
    analyticsSharing: false,
    whiteLabel: false,
    customDomainSso: false,
    apiAccess: true,
    webhooks: false,
    advancedModels: true,
  },
  standard: {
    id: "standard",
    name: "Standard",
    monthlyUsd: 99,
    yearlyMonthlyUsd: 82.5,
    credits: 10_000,
    agents: 7,
    charsPerAgent: 44_000_000,
    teamMembers: 20,
    liveChat: true,
    customBranding: true,
    analyticsSharing: true,
    whiteLabel: false,
    customDomainSso: false,
    apiAccess: true,
    webhooks: true,
    advancedModels: true,
  },
  professional: {
    id: "professional",
    name: "Professional",
    monthlyUsd: 399,
    yearlyMonthlyUsd: 332.5,
    credits: 40_000,
    agents: 20,
    charsPerAgent: 55_000_000,
    teamMembers: 1000,
    liveChat: true,
    customBranding: true,
    analyticsSharing: true,
    whiteLabel: true,
    customDomainSso: true,
    apiAccess: true,
    webhooks: true,
    advancedModels: true,
  },
};

export const WHITE_LABEL_ADDON = {
  id: "white_label",
  name: "White-Label Agency Add-on",
  monthlyUsd: 59,
  description:
    "Remove product branding, ship under your agency name, and unlock custom embed domains.",
};

export const MODEL_CREDITS: Record<string, number> = {
  "gpt-5.4-mini": 1,
  "gpt-5.4": 4,
  "claude-sonnet": 3,
  "claude-opus": 8,
  gemini: 1,
  deepseek: 1,
};

export const MODELS = [
  { id: "gpt-5.4", label: "GPT-5.4", provider: "openai" },
  { id: "gpt-5.4-mini", label: "GPT-5.4 Mini", provider: "openai" },
  { id: "claude-opus", label: "Claude Opus", provider: "anthropic" },
  { id: "claude-sonnet", label: "Claude Sonnet", provider: "anthropic" },
  { id: "gemini", label: "Gemini", provider: "google" },
  { id: "deepseek", label: "DeepSeek", provider: "deepseek" },
] as const;

export function planOf(id: string): Plan {
  return PLANS[(id as PlanId) in PLANS ? (id as PlanId) : "free"];
}

export function canRemoveBranding(planId: string, addon: boolean) {
  return planOf(planId).whiteLabel || addon;
}
