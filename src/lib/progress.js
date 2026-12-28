import { readJson, writeJson } from './storage.js'

const KEY = 'exam-progress'

// Questions are stored whole because answers point to the shuffled option order.
export const saveProgress = ({ exam, ...session }, state, storage = globalThis.localStorage) =>
  writeJson(KEY, { examId: exam.id, session, state }, storage)

export function loadProgress(exams, storage = globalThis.localStorage) {
  const { examId, session, state } = readJson(KEY, {}, storage)
  const exam = exams.find((e) => e.id === examId)
  if (!exam || !state || !session?.questions?.length) return null
  const isKnown = (q) => exam.domains[q.domain] && (!exam.scenarios || exam.scenarios[q.scenario])
  return session.questions.every(isKnown) ? { session: { exam, ...session }, state } : null
}

export function clearProgress(storage = globalThis.localStorage) {
  try {
    storage.removeItem(KEY)
  } catch {
    // Storage is blocked, so nothing was saved.
  }
}
