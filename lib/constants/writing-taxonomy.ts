export type WritingCategory = 'academic' | 'general_training'
export type WritingTaskType = 'task1' | 'task2'

export type TaskFormatOption = { value: string; label: string }

export const TASK_FORMATS = {
  academic_task1: [
    { value: 'line_chart', label: 'Line Graph' },
    { value: 'bar_chart', label: 'Bar Chart' },
    { value: 'pie_chart', label: 'Pie Chart' },
    { value: 'table', label: 'Table' },
    { value: 'process_diagram', label: 'Process Diagram' },
    { value: 'map', label: 'Map' },
    { value: 'mixed_chart', label: 'Mixed Chart' },
  ],
  general_training_task1: [
    { value: 'formal_letter', label: 'Formal Letter' },
    { value: 'semi_formal_letter', label: 'Semi-Formal Letter' },
    { value: 'informal_letter', label: 'Informal Letter' },
  ],
  task2: [
    { value: 'opinion', label: 'Opinion Essay' },
    { value: 'discussion', label: 'Discussion Essay' },
    { value: 'advantages_disadvantages', label: 'Advantages & Disadvantages' },
    { value: 'problem_solution', label: 'Problem & Solution' },
    { value: 'direct_questions', label: 'Direct Questions' },
    { value: 'positive_negative', label: 'Positive / Negative Development' },
    { value: 'cause_effect', label: 'Cause & Effect' },
  ],
} as const

export function getTaskFormatOptions(category: WritingCategory, type: WritingTaskType): readonly TaskFormatOption[] {
  if (type === 'task2') return TASK_FORMATS.task2
  return category === 'general_training' ? TASK_FORMATS.general_training_task1 : TASK_FORMATS.academic_task1
}

export const TASK_FORMAT_GUIDANCE: Record<string, string> = {
  line_chart: 'Describe the trends shown in the line graph, highlighting key changes, comparisons, and overall patterns over time.',
  bar_chart: 'Describe the data shown in the bar chart, comparing the different categories and highlighting notable differences.',
  pie_chart: 'Describe the proportions shown in the pie chart(s), comparing the different segments and highlighting notable patterns.',
  table: 'Describe the key data shown in the table, summarizing significant trends, differences, and comparisons.',
  process_diagram: 'Describe each stage of the process shown in the diagram, using appropriate sequencing language.',
  map: 'Describe the changes shown between the maps, using appropriate language for location and change over time.',
  mixed_chart: 'Describe the data shown across the different charts, identifying the most significant trends and comparisons.',
  formal_letter: 'Write a formal letter using an appropriate tone, clear structure, and formal language conventions.',
  semi_formal_letter: 'Write a semi-formal letter with a polite, respectful tone appropriate for someone you know professionally.',
  informal_letter: 'Write an informal letter using a friendly, conversational tone appropriate for someone you know personally.',
  opinion: 'State your opinion clearly and support it with relevant reasons and examples.',
  discussion: 'Discuss both views and give your own opinion, supporting your points with reasons and examples.',
  advantages_disadvantages: 'Discuss the advantages and disadvantages, supporting your points with reasons and examples.',
  problem_solution: 'Identify the problems and suggest practical solutions, supporting your points with reasons and examples.',
  direct_questions: 'Answer each question directly and fully, supporting your points with reasons and examples.',
  positive_negative: 'Discuss whether the development is positive or negative, supporting your view with reasons and examples.',
  cause_effect: 'Explain the causes and effects, supporting your points with relevant reasons and examples.',
}
