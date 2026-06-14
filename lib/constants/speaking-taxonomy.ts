export type SpeakingCategoryOption = { value: string; label: string }

export const SPEAKING_CATEGORIES = {
  1: [
    { value: 'personal_info', label: 'Personal Information' },
    { value: 'preference', label: 'Preference' },
    { value: 'frequency', label: 'Frequency' },
    { value: 'description', label: 'Description' },
    { value: 'opinion', label: 'Opinion' },
    { value: 'past_experience', label: 'Past Experience' },
    { value: 'future', label: 'Future' },
  ],
  2: [
    { value: 'person', label: 'Person' },
    { value: 'place', label: 'Place' },
    { value: 'event', label: 'Event' },
    { value: 'object', label: 'Object' },
    { value: 'activity', label: 'Activity' },
    { value: 'experience', label: 'Experience' },
    { value: 'book_movie', label: 'Book / Movie' },
    { value: 'achievement', label: 'Achievement' },
  ],
  3: [
    { value: 'opinion', label: 'Opinion' },
    { value: 'compare', label: 'Compare' },
    { value: 'cause', label: 'Cause' },
    { value: 'effect', label: 'Effect' },
    { value: 'advantages_disadvantages', label: 'Advantages / Disadvantages' },
    { value: 'prediction', label: 'Prediction' },
    { value: 'solution', label: 'Solution' },
    { value: 'trend_analysis', label: 'Society / Trend Analysis' },
  ],
} as const

export function getSpeakingCategoryOptions(partNumber: 1 | 2 | 3): readonly SpeakingCategoryOption[] {
  return SPEAKING_CATEGORIES[partNumber]
}

export const SPEAKING_CATEGORY_GUIDANCE: Record<string, string> = {
  // Part 1
  personal_info: 'Answer briefly and naturally — these are simple factual questions about you.',
  preference: 'State which you prefer and briefly explain why.',
  frequency: 'Use frequency expressions (always, often, occasionally, rarely) and give a short reason.',
  description: 'Add a few descriptive details — what it looks like, how it makes you feel.',
  opinion: 'Give your view directly and a brief reason.',
  past_experience: 'Use past tenses and mention how you felt about it.',
  future: 'Use future forms (will, going to, would like to) to talk about your plans or hopes.',
  // Part 2
  person: 'Cover who they are, your relationship, and why they matter to you.',
  place: 'Describe where it is, what it looks like, and why it is memorable.',
  event: 'Explain what happened, who was involved, and why it stood out.',
  object: 'Describe what it is, where you got it, and why it is important to you.',
  activity: 'Explain what the activity involves and why you enjoy it.',
  experience: 'Describe what happened and how it affected you.',
  book_movie: 'Describe the story briefly and explain why you liked it.',
  achievement: 'Explain what you achieved, how, and why it matters to you.',
  // Part 3
  compare: 'Compare both sides clearly, using comparative language.',
  cause: 'Explain the underlying reasons, using cause-and-effect language.',
  effect: 'Explain the consequences, using cause-and-effect language.',
  advantages_disadvantages: 'Discuss both sides before giving your overall view.',
  prediction: 'Use future tenses and hedging language (might, is likely to, could).',
  solution: 'Suggest practical solutions and briefly justify them.',
  trend_analysis: 'Discuss the trend, possible reasons behind it, and its wider effects.',
}
