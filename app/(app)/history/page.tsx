'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/shared/PageHeader'
import { BandBadge } from '@/components/shared/BandBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, skillColor } from '@/lib/utils/format'
import {
  fetchMyReadingSubmissions,
  fetchMyListeningSubmissions,
  fetchMyWritingSubmissions,
  fetchMySpeakingSubmissions,
} from '@/lib/api/ielts'
import { BookMarked, Headphones, PenLine, Mic, ClipboardList } from 'lucide-react'

type ModuleKey = 'reading' | 'listening' | 'writing' | 'speaking'

type HistoryEntry = {
  id: string
  module: ModuleKey
  title: string
  band: number | null
  detail: string | null
  createdAt: string
  href: string | null
}

const moduleMeta: Record<ModuleKey, { label: string; icon: React.ElementType }> = {
  reading: { label: 'Reading', icon: BookMarked },
  listening: { label: 'Listening', icon: Headphones },
  writing: { label: 'Writing', icon: PenLine },
  speaking: { label: 'Speaking', icon: Mic },
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null)
  const [filter, setFilter] = useState<'all' | ModuleKey>('all')

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [reading, listening, writing, speaking] = await Promise.allSettled([
        fetchMyReadingSubmissions(1, 50),
        fetchMyListeningSubmissions(1, 50),
        fetchMyWritingSubmissions(1, 50),
        fetchMySpeakingSubmissions(1, 50),
      ])

      const result: HistoryEntry[] = []

      if (reading.status === 'fulfilled') {
        for (const s of reading.value.items) {
          result.push({
            id: s.id,
            module: 'reading',
            title: s.testTitle,
            band: s.band,
            detail: `${s.score}/${s.totalQuestions} correct`,
            createdAt: s.createdAt,
            href: `/history/reading/${s.id}`,
          })
        }
      }

      if (listening.status === 'fulfilled') {
        for (const s of listening.value.items) {
          result.push({
            id: s.id,
            module: 'listening',
            title: s.testTitle,
            band: s.band,
            detail: `${s.score}/${s.totalQuestions} correct`,
            createdAt: s.createdAt,
            href: `/history/listening/${s.id}`,
          })
        }
      }

      if (writing.status === 'fulfilled') {
        for (const s of writing.value.items) {
          result.push({
            id: s.id,
            module: 'writing',
            title: s.taskTitle,
            band: s.feedback?.overallBand ?? null,
            detail: s.feedback ? null : 'Awaiting feedback',
            createdAt: s.createdAt,
            href: `/writing/${s.writingTaskId}`,
          })
        }
      }

      if (speaking.status === 'fulfilled') {
        for (const s of speaking.value.items) {
          result.push({
            id: s.id,
            module: 'speaking',
            title: s.sessionTitle,
            band: s.feedback?.overallBand ?? null,
            detail: s.feedback ? null : 'Awaiting feedback',
            createdAt: s.createdAt,
            href: `/speaking/${s.speakingSessionId}`,
          })
        }
      }

      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      if (!cancelled) setEntries(result)
    }

    load()
    return () => { cancelled = true }
  }, [])

  const filtered = entries?.filter((e) => filter === 'all' || e.module === filter) ?? []

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl mx-auto min-h-full">
      <PageHeader
        title="Test History"
        description="Review your past attempts and see where you can improve."
      />

      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | ModuleKey)}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="reading">Reading</TabsTrigger>
          <TabsTrigger value="listening">Listening</TabsTrigger>
          <TabsTrigger value="writing">Writing</TabsTrigger>
          <TabsTrigger value="speaking">Speaking</TabsTrigger>
        </TabsList>
      </Tabs>

      {entries === null && (
        <p className="text-sm text-muted-foreground">Loading your history…</p>
      )}

      {entries !== null && filtered.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <ClipboardList className="size-8 text-muted-foreground" />
            <p className="font-medium">No attempts yet</p>
            <p className="text-sm text-muted-foreground">
              Complete a practice test to see your history here.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {filtered.map((entry) => {
          const Icon = moduleMeta[entry.module].icon
          const card = (
            <Card className={entry.href ? 'transition-colors hover:bg-muted/50' : undefined}>
              <CardContent className="flex items-center gap-4 py-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Icon className="size-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={skillColor(entry.module)}>
                      {moduleMeta[entry.module].label}
                    </Badge>
                    <p className="truncate text-sm font-medium">{entry.title}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(entry.createdAt)}
                    {entry.detail ? ` · ${entry.detail}` : ''}
                  </p>
                </div>
                {entry.band !== null && <BandBadge score={entry.band} />}
              </CardContent>
            </Card>
          )

          if (!entry.href) {
            return <div key={`${entry.module}-${entry.id}`}>{card}</div>
          }

          return (
            <Link key={`${entry.module}-${entry.id}`} href={entry.href}>
              {card}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
