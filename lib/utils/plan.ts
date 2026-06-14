export type PlanTier = 'free' | 'pro' | 'elite'

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  pro: 1,
  elite: 2,
}

export function planRank(tier: string): number {
  return TIER_RANK[tier as PlanTier] ?? 0
}

export function canAccess(userPlan: string, requiredTier: string): boolean {
  return planRank(userPlan) >= planRank(requiredTier)
}
