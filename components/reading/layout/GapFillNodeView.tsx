'use client'

import type { ReadingGapFillNode } from '@/lib/types/reading'
import { Input } from '@/components/ui/input'
import { useTestStore } from '@/lib/store/test-store'

export function GapFillNodeView({ node }: { node: ReadingGapFillNode }) {
  const { answers, setAnswer } = useTestStore()

  return (
    <div className="space-y-2">
      {node.title && <p className="text-sm font-semibold">{node.title}</p>}
      {node.wordBank && node.wordBank.length > 0 && (
        <div className="rounded-lg border bg-muted/10 p-3 text-sm">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Word bank</p>
          <div className="flex flex-wrap gap-2">
            {node.wordBank.map((word, i) => (
              <span key={i} className="rounded border bg-background px-2 py-0.5 text-xs">{word}</span>
            ))}
          </div>
        </div>
      )}
      <div className="rounded-lg border bg-muted/20 p-4 text-sm leading-loose">
        {node.blocks.map((block, i) =>
          block.type === 'text' ? (
            <span key={i} className="whitespace-pre-wrap">{block.value}</span>
          ) : (
            <span key={i} className="mx-1 inline-flex items-center gap-1 align-middle">
              <span className="text-xs text-muted-foreground">{block.questionNumber}</span>
              <Input
                value={answers[block.inputId] ?? ''}
                onChange={(e) => setAnswer(block.inputId, e.target.value)}
                placeholder="…"
                className="inline-flex h-7 w-32 text-sm"
              />
            </span>
          )
        )}
      </div>
    </div>
  )
}
