// Planos Premium do Brasa & Verso IA.
// O Premium cobra recursos do aplicativo, nunca texto bíblico protegido.
export const PREMIUM_PLANS = {
  mensal: {
    id: "mensal",
    label: "Premium mensal",
    reason: "Brasa & Verso IA Premium mensal",
    amount: 9.9,
    amountCents: 990,
    currency: "BRL",
    frequency: 1,
    frequencyType: "months",
    periodMonths: 1,
  },
  anual: {
    id: "anual",
    label: "Premium anual",
    reason: "Brasa & Verso IA Premium anual",
    amount: 79.9,
    amountCents: 7990,
    currency: "BRL",
    frequency: 12,
    frequencyType: "months",
    periodMonths: 12,
  },
} as const;

export type PremiumPlanId = keyof typeof PREMIUM_PLANS;

export function isPremiumPlanId(value: unknown): value is PremiumPlanId {
  return value === "mensal" || value === "anual";
}
