import { withPercent } from './exam.js'
import { readJson, writeJson } from './storage.js'

const KEY = 'mock-results'

// The real exam uses a scaled score with an unpublished formula, so this is a practice target.
export const PASS_PERCENT = 80
export const isPassed = (result) => result.percent >= PASS_PERCENT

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

function totals(results) {
  const percents = results.map((r) => r.percent)
  const count = results.length
  return {
    count,
    passed: results.filter(isPassed).length,
    average: count ? Math.round(percents.reduce((sum, p) => sum + p, 0) / count) : null,
    best: count ? Math.max(...percents) : null,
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
    const attempts = history.filter((r) => r.examId === exam.id).reverse()
    return {
      exam,
      ...totals(attempts),
      last: attempts[0]?.percent ?? null,
      sections: sectionTotals(exam, attempts),
      attempts,
    }
  })
  return {
    overall: { ...totals(perExam.flatMap((e) => e.attempts)), examsPassed: perExam.filter((e) => e.passed > 0).length },
    perExam,
  }
}
