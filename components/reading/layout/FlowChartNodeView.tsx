'use client'

import type { ReadingFlowChartNode } from '@/lib/types/reading'
import { Input } from '@/components/ui/input'
import { useTestStore } from '@/lib/store/test-store'

export function FlowChartNodeView({ node }: { node: ReadingFlowChartNode }) {
  const { answers, setAnswer } = useTestStore()

  return (
    <div className="space-y-2">
      {node.title && <p className="text-sm font-semibold">{node.title}</p>}
      <div className="space-y-2">
        {node.steps.map((step, i) => (
          <div key={step.id}>
            <div className="rounded-lg border bg-muted/20 p-3 text-sm leading-loose">
              {step.blocks.map((block, j) =>
                block.type === 'text' ? (
                  <span key={j} className="whitespace-pre-wrap">{block.value}</span>
                ) : (
                  <span key={j} className="mx-1 inline-flex items-center gap-1 align-middle">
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
            {i < node.steps.length - 1 && (
              <div className="flex justify-center py-1 text-muted-foreground">↓</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
