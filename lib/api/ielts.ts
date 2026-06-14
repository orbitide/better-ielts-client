import { httpClient } from '@/lib/api/http'
import type { PagedResult } from '@/lib/types/paged-result'
import type { WritingSubmission } from '@/lib/types/writing'
import type { SpeakingSubmission } from '@/lib/types/speaking'
import type { ReadingSubmissionDetail, ReadingSubmissionSummary } from '@/lib/types/reading'
import type { ListeningSubmissionDetail, ListeningSubmissionSummary } from '@/lib/types/listening'

// ─── Listening ───────────────────────────────────────────────────────────────

export async function fetchListeningTests(page = 1, pageSize = 50) {
  const { data } = await httpClient.get('/api/ielts/listening', { params: { page, pageSize } })
  return (data.data?.items ?? []) as unknown[]
}

const LISTENING_SECTIONS_PAGE_SIZE = 10 // max 4 sections, generous headroom
const LISTENING_QUESTIONS_PAGE_SIZE = 50 // ~10 questions per section, generous headroom

export async function fetchListeningTest(id: string) {
  const { data: testData } = await httpClient.get(`/api/ielts/listening/${id}`)
  const test = testData.data as Record<string, unknown>

  const { data: sectionsData } = await httpClient.get(`/api/ielts/listening/${id}/sections`, {
    params: { page: 1, pageSize: LISTENING_SECTIONS_PAGE_SIZE },
  })
  const sections = (sectionsData.data?.items ?? []) as Record<string, unknown>[]

  const sectionsWithQuestions = await Promise.all(
    sections.map(async (section) => {
      const { data: questionsData } = await httpClient.get(`/api/ielts/listening/sections/${section.id}/questions`, {
        params: { page: 1, pageSize: LISTENING_QUESTIONS_PAGE_SIZE },
      })
      return { ...section, questions: questionsData.data?.items ?? [] }
    })
  )

  return { ...test, sections: sectionsWithQuestions } as unknown
}

export async function submitListeningTest(listeningTestId: string, answersJson: Record<string, string>) {
  const { data } = await httpClient.post('/api/ielts/listening/submissions', { listeningTestId, answersJson })
  return data.data as ListeningSubmissionDetail
}

export async function fetchMyListeningSubmissions(page = 1, pageSize = 20) {
  const { data } = await httpClient.get('/api/ielts/listening/submissions', { params: { page, pageSize } })
  return data.data as PagedResult<ListeningSubmissionSummary>
}

export async function fetchListeningSubmission(id: string) {
  const { data } = await httpClient.get(`/api/ielts/listening/submissions/${id}`)
  return data.data as ListeningSubmissionDetail
}

// ─── Reading ─────────────────────────────────────────────────────────────────

export async function fetchReadingTests(page = 1, pageSize = 50) {
  const { data } = await httpClient.get('/api/ielts/reading', { params: { page, pageSize } })
  return (data.data?.items ?? []) as unknown[]
}

const READING_SECTIONS_PAGE_SIZE = 10 // ~3 sections per test, generous headroom
const READING_QUESTIONS_PAGE_SIZE = 50 // ~13-14 questions per section, generous headroom

export async function fetchReadingTest(id: string) {
  const { data: testData } = await httpClient.get(`/api/ielts/reading/${id}`)
  const test = testData.data as Record<string, unknown>

  const { data: sectionsData } = await httpClient.get(`/api/ielts/reading/${id}/sections`, {
    params: { page: 1, pageSize: READING_SECTIONS_PAGE_SIZE },
  })
  const sections = (sectionsData.data?.items ?? []) as Record<string, unknown>[]

  const sectionsWithQuestions = await Promise.all(
    sections.map(async (section) => {
      const { data: questionsData } = await httpClient.get(`/api/ielts/reading/sections/${section.id}/questions`, {
        params: { page: 1, pageSize: READING_QUESTIONS_PAGE_SIZE },
      })
      return { ...section, questions: questionsData.data?.items ?? [] }
    })
  )

  return { ...test, sections: sectionsWithQuestions } as unknown
}

export async function submitReadingTest(readingTestId: string, answersJson: Record<string, string>) {
  const { data } = await httpClient.post('/api/ielts/reading/submissions', { readingTestId, answersJson })
  return data.data as ReadingSubmissionDetail
}

export async function fetchMyReadingSubmissions(page = 1, pageSize = 20) {
  const { data } = await httpClient.get('/api/ielts/reading/submissions', { params: { page, pageSize } })
  return data.data as PagedResult<ReadingSubmissionSummary>
}

export async function fetchReadingSubmission(id: string) {
  const { data } = await httpClient.get(`/api/ielts/reading/submissions/${id}`)
  return data.data as ReadingSubmissionDetail
}

// ─── Writing ─────────────────────────────────────────────────────────────────

export async function fetchWritingTasks(page = 1, pageSize = 50, type?: string) {
  const params: Record<string, string | number> = { page, pageSize }
  if (type) params.type = type
  const { data } = await httpClient.get('/api/ielts/writing', { params })
  return (data.data?.items ?? []) as unknown[]
}

export async function fetchWritingTask(id: string) {
  const { data } = await httpClient.get(`/api/ielts/writing/${id}`)
  return data.data as unknown
}

export async function submitWritingSubmission(writingTaskId: string, response: string, wordCount: number) {
  const { data } = await httpClient.post('/api/ielts/writing/submissions', { writingTaskId, response, wordCount })
  return data.data as WritingSubmission
}

export async function fetchMyWritingSubmissions(page = 1, pageSize = 20) {
  const { data } = await httpClient.get('/api/ielts/writing/submissions', { params: { page, pageSize } })
  return data.data as PagedResult<WritingSubmission>
}

// ─── Speaking ────────────────────────────────────────────────────────────────

export async function fetchSpeakingSessions(page = 1, pageSize = 50) {
  const { data } = await httpClient.get('/api/ielts/speaking', { params: { page, pageSize } })
  return (data.data?.items ?? []) as unknown[]
}

export async function fetchSpeakingSession(id: string) {
  const { data: sessionData } = await httpClient.get(`/api/ielts/speaking/${id}`)
  const session = sessionData.data as Record<string, unknown>

  const { data: partsData } = await httpClient.get(`/api/ielts/speaking/${id}/parts`)
  const parts = (partsData.data ?? []) as Record<string, unknown>[]

  return { ...session, parts } as unknown
}

export async function uploadSpeakingAudio(audio: Blob) {
  const formData = new FormData()
  formData.append('audio', audio, 'session-recording.webm')
  const { data } = await httpClient.post('/api/ielts/speaking/submissions/audio', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.data as { url: string }
}

export async function submitSpeakingSubmission(speakingSessionId: string, audioUrl?: string, notes?: string) {
  const { data } = await httpClient.post('/api/ielts/speaking/submissions', { speakingSessionId, audioUrl, notes })
  return data.data as SpeakingSubmission
}

export async function fetchMySpeakingSubmissions(page = 1, pageSize = 20) {
  const { data } = await httpClient.get('/api/ielts/speaking/submissions', { params: { page, pageSize } })
  return data.data as PagedResult<SpeakingSubmission>
}

// ─── Vocabulary ───────────────────────────────────────────────────────────────

export async function fetchVocabTopics(page = 1, pageSize = 50, difficulty?: string) {
  const params: Record<string, string | number> = { page, pageSize }
  if (difficulty) params.difficulty = difficulty
  const { data } = await httpClient.get('/api/ielts/vocabulary', { params })
  return (data.data?.items ?? []) as unknown[]
}

export async function fetchVocabTopic(slug: string) {
  const { data } = await httpClient.get(`/api/ielts/vocabulary/${slug}`)
  return data.data as unknown
}

// ─── Mock Tests ───────────────────────────────────────────────────────────────

export async function fetchMockTests(page = 1, pageSize = 50) {
  const { data } = await httpClient.get('/api/ielts/mock-tests', { params: { page, pageSize } })
  return (data.data?.items ?? []) as unknown[]
}

export async function fetchMockTest(id: string) {
  const { data } = await httpClient.get(`/api/ielts/mock-tests/${id}`)
  return data.data as unknown
}

export async function fetchMockTestSections(id: string, page = 1, pageSize = 20) {
  const { data } = await httpClient.get(`/api/ielts/mock-tests/${id}/sections`, { params: { page, pageSize } })
  return data.data as PagedResult<unknown>
}

// ─── Exam Guide ───────────────────────────────────────────────────────────────

export async function fetchExamGuide() {
  const { data } = await httpClient.get('/api/exam-guide')
  return data.data
}

// ─── Study Plans ─────────────────────────────────────────────────────────────

export async function fetchCurrentStudyPlan() {
  const { data } = await httpClient.get('/api/ielts/study-plans/current')
  return data.data
}

export async function createStudyPlan(targetBand: number, weeklyGoalMinutes = 300, focusSkills: string[] = []) {
  const { data } = await httpClient.post('/api/ielts/study-plans', { targetBand, weeklyGoalMinutes, focusSkills })
  return data.data
}

export async function updateStudyTaskStatus(taskId: string, status: string) {
  const { data } = await httpClient.patch(`/api/ielts/study-plans/tasks/${taskId}`, { status })
  return data.data
}
