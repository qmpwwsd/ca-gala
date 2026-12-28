import { describe, expect, it } from 'vitest'
import { exams } from '../src/data/index.js'
import { requiredCount } from '../src/lib/exam.js'

const [architect, developer] = exams
const countBy = (questions, key) =>
  questions.reduce((counts, q) => ({ ...counts, [q[key]]: (counts[q[key]] ?? 0) + 1 }), {})

describe('architect bank', () => {
  it('has 15 questions for each scenario', () => {
    const perScenario = countBy(architect.questions, 'scenario')
    expect(perScenario).toEqual(Object.fromEntries(Object.keys(architect.scenarios).map((id) => [id, 15])))
  })
  it('follows the official domain weights', () =>
    expect(countBy(architect.questions, 'domain')).toEqual({
      agents: 24, tools: 16, 'claude-code': 18, prompts: 18, context: 14,
    }))
  it('has exactly one right answer everywhere', () =>
    expect(architect.questions.filter((q) => requiredCount(q) !== 1).map((q) => q.id)).toEqual([]))
})

describe('developer bank', () => {
  it('follows the official domain weights', () =>
    expect(countBy(developer.questions, 'domain')).toEqual({
      agents: 12, applications: 14, 'claude-code': 6, evals: 7, models: 8, prompts: 10, security: 6, tools: 7,
    }))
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
