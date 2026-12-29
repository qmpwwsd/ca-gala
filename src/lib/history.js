import { withPercent } from './exam.js'
import { isPassed, scaledScore } from './scaled.js'
import { readJson, writeJson } from './storage.js'

const KEY = 'mock-results'

export function loadHistory(storage = globalThis.localStorage) {
  const history = readJson(KEY, [], storage)
  return Array.isArray(history) ? history : []
}

export function saveResult(result, storage = globalThis.localStorage) {
  const history = loadHistory(storage)
  // The same exam can be open in two tabs and finish in both.
  if (result.startedAt && history.some((r) => r.startedAt === result.startedAt)) return true
  return writeJson(KEY, [...history, result], storage)
}

export function removeResult({ examId, finishedAt }, storage = globalThis.localStorage) {
  const kept = loadHistory(storage).filter((r) => r.examId !== examId || r.finishedAt !== finishedAt)
  return writeJson(KEY, kept, storage)
}

function totals(results) {
  const scores = results.map((r) => r.scaled)
  const count = results.length
  return {
    count,
    passed: scores.filter(isPassed).length,
    average: count ? Math.round(scores.reduce((sum, s) => sum + s, 0) / count) : null,
    best: count ? Math.max(...scores) : null,
  }
}

function sectionTotals(exam, results) {
  return Object.entries(exam.domains)
    .map(([id, { name }]) => {
      const tallies = results.map((r) => r.domains[id]).filter(Boolean)
      const sum = (key) => tallies.reduce((total, tally) => total + tally[key], 0)
      return { name, correct: sum('correct'), total: sum('total') }
    })
    .filter((section) => section.total > 0)
    .map(({ name, ...tally }) => ({ name, ...withPercent(tally) }))
    .sort((a, b) => a.percent - b.percent)
}

export function summarize(history, exams) {
  const perExam = exams.map((exam) => {
    // Calculated here, not saved, so results from before the scaled score have one too.
    const attempts = history
      .filter((r) => r.examId === exam.id)
      .map((r) => ({ ...r, scaled: scaledScore(exam, r.domains) }))
      .reverse()
    return {
      exam,
      ...totals(attempts),
      last: attempts[0]?.scaled ?? null,
      sections: sectionTotals(exam, attempts),
      attempts,
    }
  })
  return {
    overall: { ...totals(perExam.flatMap((e) => e.attempts)), examsPassed: perExam.filter((e) => e.passed > 0).length },
    perExam,
  }
}
