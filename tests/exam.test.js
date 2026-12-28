import { describe, expect, it } from 'vitest'
import { buildSession, isCorrect, remainingSeconds, requiredCount, scoreSession } from '../src/lib/exam.js'

const question = (id, extra = {}) => ({
  id,
  domain: 'a',
  text: id,
  options: [{ text: 'right', correct: true, why: '' }, { text: 'wrong 1', why: '' }, { text: 'wrong 2', why: '' }],
  ...extra,
})

const scenarioExam = {
  mockSize: 4,
  scenariosPerMock: 2,
  scenarios: { s1: {}, s2: {}, s3: {} },
  questions: ['s1', 's2', 's3'].flatMap((scenario) => [1, 2].map((n) => question(`${scenario}-${n}`, { scenario }))),
}
const flatExam = { mockSize: 12, questions: Array.from({ length: 12 }, (_, i) => question(`q${i}`)) }

describe('buildSession', () => {
  it('draws the configured number of whole scenarios and keeps each one together', () => {
    const session = buildSession(scenarioExam, 'mock')
    expect(session).toHaveLength(4)
    expect(new Set(session.map((q) => q.scenario)).size).toBe(2)
    expect(session[0].scenario).toBe(session[1].scenario)
    expect(session[2].scenario).toBe(session[3].scenario)
  })

  it('uses the full mock size without scenarios and 10 questions for practice', () => {
    expect(buildSession(flatExam, 'mock')).toHaveLength(12)
    expect(buildSession(flatExam, 'practice')).toHaveLength(10)
  })

  it('never repeats a question and does not change the bank', () => {
    const before = structuredClone(flatExam)
    const ids = buildSession(flatExam, 'mock').map((q) => q.id)
    expect(new Set(ids).size).toBe(12)
    expect(flatExam).toEqual(before)
  })

  it('shuffles options without losing any', () => {
    const [first] = buildSession(flatExam, 'practice', () => 0)
    expect(first.options.map((o) => o.text).sort()).toEqual(['right', 'wrong 1', 'wrong 2'])
    expect(first.options[0].text).not.toBe('right')
  })
})

describe('isCorrect', () => {
  const multi = question('m', { options: [{ correct: true }, {}, { correct: true }, {}] })

  it('counts how many options to select', () => expect(requiredCount(multi)).toBe(2))
  it('accepts an exact match in any order', () => expect(isCorrect(multi, [2, 0])).toBe(true))
  it('rejects too few, too many and unanswered', () => {
    expect(isCorrect(multi, [0])).toBe(false)
    expect(isCorrect(multi, [0, 1, 2])).toBe(false)
    expect(isCorrect(multi, [])).toBe(false)
    expect(isCorrect(multi, undefined)).toBe(false)
  })
})

describe('scoreSession', () => {
  it('counts unanswered questions as wrong and reports each domain', () => {
    const questions = [question('1'), question('2'), question('3', { domain: 'b' })]
    expect(scoreSession(questions, { 1: [0], 3: [0] })).toEqual({
      correct: 2,
      total: 3,
      percent: 67,
      domains: { a: { correct: 1, total: 2, percent: 50 }, b: { correct: 1, total: 1, percent: 100 } },
    })
  })
})

describe('remainingSeconds', () => {
  it('follows the clock and never goes below zero', () => {
    expect(remainingSeconds(10_000, 4_500)).toBe(6)
    expect(remainingSeconds(10_000, 99_000)).toBe(0)
  })
})
