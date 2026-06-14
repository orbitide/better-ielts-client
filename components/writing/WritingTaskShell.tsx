'use client'

import { useState, useEffect, useRef } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CountdownTimer } from '@/components/shared/CountdownTimer'
import { BandBadge } from '@/components/shared/BandBadge'
import type { WritingTask } from '@/lib/types/writing'
import { Clock, CheckCircle, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ResizableSplitPane } from '@/components/shared/ResizableSplitPane'
import { ExamIntroScreen } from '@/components/exam/ExamIntroScreen'
import { ExamToolbar } from '@/components/exam/ExamToolbar'
import { ExamFooter } from '@/components/exam/ExamFooter'
import { ExamResultsScreen } from '@/components/exam/ExamResultsScreen'
import { examExitHrefs } from '@/lib/utils/exam-routes'
import { useProgressStore } from '@/lib/store/progress-store'
import { submitWritingSubmission } from '@/lib/api/ielts'
import type { WritingSubmission } from '@/lib/types/writing'
import { TASK_FORMAT_GUIDANCE } from '@/lib/constants/writing-taxonomy'

export function WritingTaskShell({ task }: { task: WritingTask }) {
  const { markCompleted } = useProgressStore()
  const [started, setStarted] = useState(false)
  const [text, setText] = useState('')
  const [timeLeft, setTimeLeft] = useState(task.timeMinutes * 60)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submission, setSubmission] = useState<WritingSubmission | null>(null)
  const [showSample, setShowSample] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const result = await submitWritingSubmission(task.id, text, wordCount)
      setSubmission(result)
      markCompleted(task.id)
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  const formatGuidance = task.taskFormat ? TASK_FORMAT_GUIDANCE[task.taskFormat] : undefined

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const wordProgress = Math.min(100, (wordCount / task.wordMinimum) * 100)

  useEffect(() => {
    if (started && !submitted) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => Math.max(0, t - 1))
      }, 1000)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [started, submitted])

  if (!started) {
    return (
      <ExamIntroScreen
        module={`Writing — ${task.type === 'task1' ? 'Task 1' : 'Task 2'}`}
        title={task.title}
        meta={`${task.timeMinutes} minutes · Minimum ${task.wordMinimum} words`}
        instructions={[
          task.prompt,
          ...(formatGuidance ? [formatGuidance] : []),
          task.type === 'task1'
            ? 'Summarise the visual information in your own words.'
            : 'Write a clear, well-structured essay with an introduction, body paragraphs, and conclusion.',
          'The timer starts when you begin. Plan briefly, then write.',
        ]}
        onStart={() => setStarted(true)}
        startLabel="Begin writing task"
        exitHref={examExitHrefs.writing}
      />
    )
  }

  if (submitted) {
    const feedback = submission?.feedback

    return (
      <ExamResultsScreen
        module={`Writing — ${task.type === 'task1' ? 'Task 1' : 'Task 2'}`}
        title="Submission received"
        subtitle={`${task.title} · ${feedback ? 'Feedback based on IELTS marking criteria' : 'Your response is being reviewed'}`}
        exitHref={examExitHrefs.writing}
        exitLabel="Return to practice"
        wide
      >
        {feedback ? (
          <>
            <div className="rounded border border-black/8 bg-[#f8f8f8] p-6 text-center dark:border-white/8 dark:bg-[#161616]">
              <p className="mb-2 text-sm text-muted-foreground">Estimated band score</p>
              <BandBadge score={feedback.overallBand} className="px-5 py-2 text-xl" />
              <p className="mt-2 text-xs text-muted-foreground">Words written: {wordCount}</p>
            </div>

            <div className="mt-6 space-y-4">
              {[
                { name: 'Task Achievement', band: feedback.taskAchievement },
                { name: 'Coherence & Cohesion', band: feedback.coherenceCohesion },
                { name: 'Lexical Resource', band: feedback.lexicalResource },
                { name: 'Grammatical Range & Accuracy', band: feedback.grammaticalRange },
              ].map((c) => (
                <div
                  key={c.name}
                  className="rounded border border-black/8 bg-[#f8f8f8] p-4 dark:border-white/8 dark:bg-[#161616]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="min-w-0 text-sm font-semibold">{c.name}</p>
                    <BandBadge score={c.band} className="shrink-0" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded border border-black/8 bg-[#f8f8f8] p-5 dark:border-white/8 dark:bg-[#161616]">
              <h3 className="mb-3 font-semibold">Examiner comments</h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{feedback.comments}</p>
            </div>
          </>
        ) : (
          <div className="rounded border border-black/8 bg-[#f8f8f8] p-6 text-center dark:border-white/8 dark:bg-[#161616]">
            <p className="text-sm text-muted-foreground">
              Your response has been submitted. Feedback will be available within 2 hours.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Words written: {wordCount}</p>
          </div>
        )}

        {text.trim() && (
          <div className="mt-6 rounded border border-black/8 bg-[#f8f8f8] p-5 dark:border-white/8 dark:bg-[#161616]">
            <h3 className="mb-3 font-semibold">Your response</h3>
            <p className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-foreground/90">
              {text}
            </p>
          </div>
        )}

        {task.sampleAnswer && (
          <div className="mt-6 rounded border border-black/8 bg-[#f8f8f8] p-5 dark:border-white/8 dark:bg-[#161616]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-semibold">Sample band 9 answer</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowSample(!showSample)}>
                {showSample ? 'Hide' : 'Show'}
              </Button>
            </div>
            {showSample && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {task.sampleAnswer}
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" className="flex-1 gap-2 rounded-md" asChild>
            <Link href={`/writing/${task.id}`}>
              <RotateCcw className="size-4" />
              Try again
            </Link>
          </Button>
          <Button
            className="flex-1 rounded-md bg-[#2b2f36] text-white hover:bg-[#3a3f48]"
            asChild
          >
            <Link href={examExitHrefs.writing}>Return to practice</Link>
          </Button>
        </div>
      </ExamResultsScreen>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <ExamToolbar
        module={`Writing — ${task.type === 'task1' ? 'Task 1' : 'Task 2'}`}
        exitHref={examExitHrefs.writing}
        trailing={
          <div className="flex items-center gap-4 text-sm text-white/90">
            <span className={cn('font-mono tabular-nums', wordCount >= task.wordMinimum ? 'text-white' : 'text-white/60')}>
              {wordCount}/{task.wordMinimum} words
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-white/60" />
              <CountdownTimer seconds={timeLeft} warningThreshold={300} className="text-white" />
            </span>
          </div>
        }
      />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden flex-col lg:hidden">
        <div className="border-b p-4 max-h-48 overflow-y-auto shrink-0">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Task Prompt</p>
          <p className="text-sm leading-relaxed mb-4">{task.prompt}</p>
          {formatGuidance && (
            <p className="text-sm leading-relaxed text-muted-foreground mb-4">{formatGuidance}</p>
          )}
          {task.type === 'task1' && task.imageUrl && (
            <img src={task.imageUrl} alt={task.imageAlt} className="w-full rounded-lg border object-cover" />
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 min-h-0">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start writing your response here..."
            className="flex-1 resize-none text-sm leading-relaxed font-serif min-h-64"
          />
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
              <span>Word count progress</span>
              <span>{wordCount} / {task.wordMinimum} minimum</span>
            </div>
            <Progress value={wordProgress} className="h-1.5" />
          </div>
        </div>
      </div>

      <div className="hidden flex-1 overflow-hidden lg:flex">
        <ResizableSplitPane
          storageKey="writing-split-percent"
          defaultLeftPercent={38}
          minLeftPercent={25}
          maxLeftPercent={55}
          className="bg-[#f8f8f8] dark:bg-[#181818]"
          left={
            <ScrollArea className="h-full bg-white dark:bg-[#1e1e1e]">
              <div className="p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Task Prompt</p>
                <p className="text-sm leading-relaxed mb-4">{task.prompt}</p>
                {formatGuidance && (
                  <p className="text-sm leading-relaxed text-muted-foreground mb-4">{formatGuidance}</p>
                )}
                {task.type === 'task1' && task.imageUrl && (
                  <img src={task.imageUrl} alt={task.imageAlt} className="w-full rounded-lg border object-cover" />
                )}
              </div>
            </ScrollArea>
          }
          right={
            <div className="flex h-full flex-col bg-[#fafafa] p-4 dark:bg-[#161616]">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start writing your response here..."
                className="min-h-0 flex-1 resize-none border-black/10 bg-white text-sm leading-relaxed font-serif dark:border-white/10 dark:bg-[#1e1e1e]"
              />
              <div className="mt-3 shrink-0">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                  <span>Word count progress</span>
                  <span>{wordCount} / {task.wordMinimum} minimum</span>
                </div>
                <Progress value={wordProgress} className="h-1.5" />
              </div>
            </div>
          }
        />
      </div>

      <ExamFooter className="justify-end">
        <Button
          onClick={handleSubmit}
          disabled={submitting || wordCount < Math.round(task.wordMinimum * 0.7)}
          className="gap-2 rounded-md bg-[#2b2f36] text-white hover:bg-[#3a3f48] disabled:opacity-50"
        >
          <CheckCircle className="size-4" />
          {submitting ? 'Submitting...' : 'Submit response'}
        </Button>
      </ExamFooter>
    </div>
  )
}
