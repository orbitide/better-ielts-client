import { httpClient } from '@/lib/api/http'
import type { User, RecentActivity } from '@/lib/types/user'

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await httpClient.get('/api/users/me')
  const u = data.data
  return {
    id: u.id,
    name: u.name ?? '',
    email: u.email ?? '',
    avatarUrl: u.avatarUrl ?? '',
    targetBand: u.targetBand ?? 7,
    currentBand: u.currentBand ?? { overall: 0, listening: 0, reading: 0, writing: 0, speaking: 0 },
    totalStudyHours: u.totalStudyHours ?? 0,
    joinedAt: u.joinedAt ? new Date(u.joinedAt).toISOString().split('T')[0] : '',
    plan: u.plan ?? 'free',
    isEmailVerified: u.isEmailVerified ?? false,
  }
}

export async function fetchRecentActivity(): Promise<RecentActivity[]> {
  const { data } = await httpClient.get('/api/users/me/activity')
  const items = data.data as Array<{
    id: string
    type: string
    title: string
    href: string
    band: number | null
    occurredAt: string
  }>
  return items.map((item) => ({
    id: item.id,
    type: item.type as RecentActivity['type'],
    title: item.title,
    href: item.href,
    date: item.occurredAt,
    band: item.band ?? undefined,
  }))
}

export async function fetchSubscription() {
  const { data } = await httpClient.get('/api/users/me/subscription')
  const s = data.data as { plan: string; status: string; startedAt: string; renewsAt: string }
  return {
    plan: s.plan,
    status: s.status,
    startedAt: s.startedAt,
    renewsAt: s.renewsAt,
  }
}

export async function fetchBillingHistory(page = 1, pageSize = 20) {
  const { data } = await httpClient.get('/api/users/me/billing-history', { params: { page, pageSize } })
  const result = data.data as {
    items: Array<{ id: string; plan: string; amount: number; status: string; paidAt: string }>
    totalCount: number
    page: number
    pageSize: number
  }
  return result
}

export async function fetchBandHistory() {
  const { data } = await httpClient.get('/api/users/me/band-history')
  const entries = (data.data ?? []) as Array<{
    scores: { overall: number; listening: number; reading: number; writing: number; speaking: number }
    recordedAt: string
  }>
  return entries
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
    .slice(-6)
    .map((e) => ({
      month: new Date(e.recordedAt).toLocaleString('default', { month: 'short' }),
      overall: e.scores.overall,
      listening: e.scores.listening,
      reading: e.scores.reading,
      writing: e.scores.writing,
      speaking: e.scores.speaking,
    }))
}
