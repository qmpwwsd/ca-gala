import { describe, expect, it } from 'vitest'
import { exams } from '../src/data/index.js'
import { isPassed, questionWeight, scaledScore } from '../src/lib/scaled.js'

const developer = exams.find((e) => e.code === 'CCDV-F')
const tallies = (exam, share) =>
  Object.fromEntries(Object.entries(exam.domains).map(([id, { mock }]) => [id, { correct: mock * share, total: mock }]))

describe.each(exams)('$code scaled score', (exam) => {
  it('runs from 100 to 1,000 and passes at 72%', () => {
    expect(scaledScore(exam, tallies(exam, 0))).toBe(100)
    expect(scaledScore(exam, tallies(exam, 1))).toBe(1000)
    expect(scaledScore(exam, tallies(exam, 0.72))).toBe(720)
  })
  it('splits all 100% of the weight over the questions of a mock', () => {
    const sum = Object.entries(exam.domains).reduce((t, [id, { mock }]) => t + mock * questionWeight(exam, id, mock), 0)
    expect(sum).toBeCloseTo(100)
  })
})

describe('scaledScore', () => {
  it('weights each domain, not each question', () => {
    const correct = { agents: 6.5, applications: 12.5, 'claude-code': 4.5, evals: 5, models: 4, prompts: 9, security: 6, tools: 4 }
    const mock = Object.fromEntries(
      Object.entries(correct).map(([id, points]) => [id, { correct: points, total: developer.domains[id].mock }]),
    )
    expect(scaledScore(developer, mock)).toBe(734)
  })
  it('uses only the domains that a result has', () => {
    const exam = { domains: { a: { weight: 60 }, b: { weight: 40 } } }
    expect(scaledScore(exam, { a: { correct: 1, total: 2 } })).toBe(500)
    expect(scaledScore(exam, {})).toBe(100)
  })
  it('passes at 720 and not at 719', () => expect([719, 720].map(isPassed)).toEqual([false, true]))
})
