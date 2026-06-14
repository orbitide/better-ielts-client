export type McqQuestion = {
  id: string
  type: 'mcq'
  questionNumber: number
  stem: string
  options: { label: string; text: string }[]
  correctAnswer: string
}

export type TfngQuestion = {
  id: string
  type: 'tfng'
  questionNumber: number
  statement: string
  correctAnswer: 'TRUE' | 'FALSE' | 'NOT GIVEN'
}

export type YnngQuestion = {
  id: string
  type: 'ynng'
  questionNumber: number
  statement: string
  correctAnswer: 'YES' | 'NO' | 'NOT GIVEN'
}

export type MatchingQuestion = {
  id: string
  type: 'matching'
  questionNumber: number
  stem: string
  correctAnswer: string
  options: { key: string; text: string }[]
}

export type FillBlankQuestion = {
  id: string
  type: 'fill-blank'
  questionNumber: number
  stem: string
  correctAnswer: string
  wordLimit?: number
}

export type ReadingQuestion =
  | McqQuestion
  | TfngQuestion
  | YnngQuestion
  | MatchingQuestion
  | FillBlankQuestion

export type ReadingPassage = {
  id: string
  title: string
  body: string
  wordCount: number
}

export type ReadingSection = {
  id: string
  passageIndex: number
  passage: ReadingPassage
  questions: ReadingQuestion[]
  layout?: ReadingLayout
}

export type ReadingTest = {
  id: string
  title: string
  type: 'academic' | 'general'
  durationMinutes: number
  sections: ReadingSection[]
}

export type ReadingTestSummary = {
  id: string
  title: string
  type: 'academic' | 'general'
  durationMinutes: number
  passageCount: number
  questionCount: number
}

// ─── Reading structured layout types (additive) ───────────────────────────────
// Reuses the same node shapes as Listening's layout system.
// A section may have BOTH `questions` and `layout`; both are graded.
// `inputId` is globally unique across the test, conventionally `q${questionNumber}`.

export type ReadingMcqOption = { label: string; text: string }

export type ReadingTableCell =
  | { type: 'text'; value: string }
  | { type: 'input'; inputId: string; questionNumber: number; correctAnswer: string }

export type ReadingTableRow = {
  id: string
  cells: ReadingTableCell[]
}

export type ReadingTableNode = {
  type: 'table'
  id: string
  title?: string
  headers: string[]
  rows: ReadingTableRow[]
}

export type ReadingMcqGroupQuestion = {
  id: string
  inputId: string
  questionNumber: number
  text: string
  options: ReadingMcqOption[]
  correctAnswer: string
  answerCount?: number      // 2 or 3 when this sub-question requires choosing multiple letters
  correctAnswers?: string[] // set of correct letters when answerCount > 1
}

export type ReadingMcqGroupNode = {
  type: 'mcq_group'
  id: string
  title?: string
  instructions?: string
  questions: ReadingMcqGroupQuestion[]
}

export type ReadingGapFillBlock =
  | { type: 'text'; value: string }
  | { type: 'input'; inputId: string; questionNumber: number; correctAnswer: string }

export type ReadingGapFillNode = {
  type: 'gap_fill'
  id: string
  title?: string
  blocks: ReadingGapFillBlock[]
  wordBank?: string[] // optional reference list shown to students (e.g. Summary Completion with word bank)
}

export type ReadingImageLabelPoint = {
  label: string
  inputId: string
  questionNumber: number
  correctAnswer: string
  x: number // 0-100, % from left
  y: number // 0-100, % from top
}

export type ReadingImageLabelNode = {
  type: 'image_label'
  id: string
  title?: string
  imageUrl: string
  points: ReadingImageLabelPoint[]
}

export type ReadingFlowChartBlock =
  | { type: 'text'; value: string }
  | { type: 'input'; inputId: string; questionNumber: number; correctAnswer: string }

export type ReadingFlowChartStep = {
  id: string
  blocks: ReadingFlowChartBlock[]
}

export type ReadingFlowChartNode = {
  type: 'flow_chart'
  id: string
  title?: string
  steps: ReadingFlowChartStep[]
}

export type ReadingLayoutNode =
  | ReadingTableNode
  | ReadingMcqGroupNode
  | ReadingGapFillNode
  | ReadingImageLabelNode
  | ReadingFlowChartNode

export type ReadingLayout = {
  nodes: ReadingLayoutNode[]
}

// ─── Submissions / history ─────────────────────────────────────────────────

export type ReadingSubmissionSummary = {
  id: string
  readingTestId: string
  testTitle: string
  score: number
  totalQuestions: number
  band: number
  createdAt: string
}

export type ReadingSubmissionAnswer = {
  questionNumber: number
  stem: string
  userAnswer: string | null
  correctAnswer: string
  isCorrect: boolean
}

export type ReadingSubmissionDetail = ReadingSubmissionSummary & {
  answers: ReadingSubmissionAnswer[]
}
