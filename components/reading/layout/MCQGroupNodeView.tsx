'use client'

import type { ReadingMcqGroupNode } from '@/lib/types/reading'
import { useTestStore } from '@/lib/store/test-store'
import { cn } from '@/lib/utils'

export function MCQGroupNodeView({ node }: { node: ReadingMcqGroupNode }) {
  const { answers, setAnswer } = useTestStore()

  return (
    <div className="space-y-3">
      {node.title && <p className="text-sm font-semibold">{node.title}</p>}
      {node.instructions && <p className="text-xs text-muted-foreground">{node.instructions}</p>}
      {node.questions.map((q) => {
        const isMulti = !!q.answerCount && q.answerCount > 1
        const selected = isMulti ? (answers[q.inputId] ?? '').split(',').filter(Boolean) : []

        const toggleMulti = (label: string) => {
          let next: string[]
          if (selected.includes(label)) {
            next = selected.filter((l) => l !== label)
          } else if (selected.length < (q.answerCount ?? 1)) {
            next = [...selected, label]
          } else {
            next = selected
          }
          setAnswer(q.inputId, [...next].sort().join(','))
        }

        return (
          <div key={q.id} className="space-y-2">
            <p className="text-sm font-medium">
              <span className="text-muted-foreground mr-1.5">{q.questionNumber}.</span>
              {q.text}
              {isMulti && <span className="ml-1.5 text-xs text-muted-foreground">(Choose {q.answerCount})</span>}
            </p>
            <div className="space-y-1.5">
              {q.options.map((opt) => {
                const isSelected = isMulti ? selected.includes(opt.label) : answers[q.inputId] === opt.label
                return (
                  <button
                    key={opt.label}
                    onClick={() => (isMulti ? toggleMulti(opt.label) : setAnswer(q.inputId, opt.label))}
                    className={cn(
                      'w-full text-left flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors',
                      isSelected ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-accent'
                    )}
                  >
                    <span className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center text-xs font-bold',
                      isMulti ? 'rounded border' : 'rounded-full border',
                      isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'
                    )}>{opt.label}</span>
                    {opt.text}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
