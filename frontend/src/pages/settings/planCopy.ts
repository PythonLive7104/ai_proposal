import type { UserPlan } from "@/services/auth";

export const PLAN_ORDER: UserPlan[] = ["free", "pro", "team"];

export function normalizePlan(value: string | undefined): UserPlan {
  if (value === "pro" || value === "team") return value;
  return "free";
}

export const PLAN_LABEL: Record<UserPlan, string> = {
  free: "Free",
  pro: "Pro",
  team: "Team",
};

export const PLAN_BLURB: Record<UserPlan, string> = {
  free: "Core AI drafting, exports, and share links for getting started.",
  pro: "Higher limits, full version history, and priority support.",
  team: "Collaboration-ready with seats and onboarding help.",
};

export const PLAN_FEATURES: Record<UserPlan, readonly string[]> = {
  free: ["AI-generated proposals", "PDF export & public share", "Email support"],
  pro: ["Elevated AI usage", "Unlimited version snapshots", "Priority responses"],
  team: ["Team-friendly seats", "Shared standards & tone", "Dedicated success"],
} as const;

export function nextPlan(current: UserPlan): UserPlan | null {
  const i = PLAN_ORDER.indexOf(current);
  if (i < 0 || i >= PLAN_ORDER.length - 1) return null;
  return PLAN_ORDER[i + 1] ?? null;
}
