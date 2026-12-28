import { describe, expect, it } from 'vitest'
import { exams } from '../src/data/index.js'
import { requiredCount } from '../src/lib/exam.js'

const architect = exams.find((exam) => exam.code === 'CCAR-F')
const domainExams = exams.filter((exam) => !exam.scenarios)
const countBy = (questions, key) =>
  questions.reduce((counts, q) => ({ ...counts, [q[key]]: (counts[q[key]] ?? 0) + 1 }), {})

describe('architect foundations bank', () => {
  it('has 30 questions for each scenario, enough for two mocks', () =>
    expect(countBy(architect.questions, 'scenario')).toEqual(
      Object.fromEntries(Object.keys(architect.scenarios).map((id) => [id, 30])),
    ))
  it('follows the official domain weights', () =>
    expect(countBy(architect.questions, 'domain')).toEqual({
      agents: 48, tools: 32, 'claude-code': 36, prompts: 36, context: 28,
    }))
  it('has exactly one right answer everywhere', () =>
    expect(architect.questions.filter((q) => requiredCount(q) !== 1).map((q) => q.id)).toEqual([]))
})

describe.each(domainExams)('$code bank', ({ domains, mockSize, questions }) => {
  it('draws a full mock that follows the official weights', () => {
    const list = Object.values(domains)
    expect(list.reduce((sum, d) => sum + d.weight, 0)).toBe(100)
    expect(list.reduce((sum, d) => sum + d.mock, 0)).toBe(mockSize)
    for (const { weight, mock } of list) expect(Math.abs(mock - (weight * mockSize) / 100)).toBeLessThan(1)
  })
  it('has enough questions in each domain for two mocks', () =>
    expect(countBy(questions, 'domain')).toEqual(
      Object.fromEntries(Object.entries(domains).map(([id, { mock }]) => [id, mock * 2])),
    ))
})

it('uses each question id in one exam only', () => {
  const ids = exams.flatMap((exam) => exam.questions.map((q) => q.id))
  expect(new Set(ids).size).toBe(ids.length)
})

describe.each(exams)('$code questions', ({ questions, mockSize }) => {
  it('cover a full mock with unique ids and texts', () => {
    expect(questions.length).toBeGreaterThanOrEqual(mockSize)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    expect(new Set(questions.map((q) => q.text)).size).toBe(questions.length)
  })

  it.each(questions.map((q) => [q.id, q]))('%s is complete', (_, q) => {
    const right = requiredCount(q)
    expect(right).toBeGreaterThan(0)
    expect(q.options.length).toBeGreaterThanOrEqual(right === 1 ? 4 : 5)
    expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length)
    for (const { text, why } of q.options) {
      expect(why.length).toBeGreaterThan(20)
      expect(text).not.toMatch(/(all|none) of the (above|options)/i)
      expect(why).not.toMatch(/\b(option|answer) [A-F]\b/)
    }
  })

  it('does not give the answer away by length', () => {
    const longest = questions.filter((q) => {
      const byLength = [...q.options].sort((a, b) => b.text.length - a.text.length)
      return byLength[0].correct
    })
    expect(longest.length / questions.length).toBeLessThan(0.5)
  })
})
