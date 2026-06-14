'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { PageHeader } from '@/components/shared/PageHeader'
import { BandBadge } from '@/components/shared/BandBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button-variants'
import { formatDate } from '@/lib/utils/format'
import { fetchListeningSubmission } from '@/lib/api/ielts'
import type { ListeningSubmissionDetail } from '@/lib/types/listening'
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react'

export default function ListeningSubmissionPage() {
  const { id } = useParams<{ id: string }>()
  const [submission, setSubmission] = useState<ListeningSubmissionDetail | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchListeningSubmission(id)
      .then((data) => { if (!cancelled) setSubmission(data) })
      .catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [id])

  if (error) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto min-h-full">
        <p className="text-sm text-muted-foreground">Could not load this submission.</p>
      </div>
    )
  }

  if (!submission) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto min-h-full">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl mx-auto min-h-full">
      <Link href="/history" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" />
        Back to history
      </Link>

      <PageHeader title={submission.testTitle} description={formatDate(submission.createdAt)}>
        <Link href={`/listening/${submission.listeningTestId}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          Retake
        </Link>
      </PageHeader>

      <div className="flex items-center justify-center gap-8 rounded-xl border p-6 text-center">
        <div>
          <p className="text-3xl font-bold tabular-nums">
            {submission.score}/{submission.totalQuestions}
          </p>
          <p className="text-sm text-muted-foreground">Correct answers</p>
        </div>
        <div>
          <BandBadge score={submission.band} className="text-lg px-4 py-2" />
          <p className="mt-1 text-sm text-muted-foreground">Band</p>
        </div>
        <div>
          <p className="text-3xl font-bold tabular-nums">
            {Math.round((submission.score / submission.totalQuestions) * 100)}%
          </p>
          <p className="text-sm text-muted-foreground">Accuracy</p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Answer review
        </h3>
        {submission.answers.map((a) => (
          <Card key={a.questionNumber}>
            <CardContent className="flex items-start gap-3 py-3 text-sm">
              {a.isCorrect ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Q{a.questionNumber}</p>
                <p className="mt-0.5">{a.stem}</p>
                {!a.isCorrect && (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {a.userAnswer && (
                      <Badge variant="destructive" className="text-xs">
                        Your answer: {a.userAnswer}
                      </Badge>
                    )}
                    <Badge
                      variant="secondary"
                      className="bg-emerald-100 text-xs text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                    >
                      Correct: {a.correctAnswer}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
