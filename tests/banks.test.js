import { describe, expect, it } from 'vitest'
import { exams } from '../src/data/index.js'
import { buildSession, requiredCount } from '../src/lib/exam.js'
import { pickScenarioMock } from '../src/lib/scenario-mock.js'

const architect = exams.find((exam) => exam.code === 'CCAR-F')
// Each bank must last for this many full mocks before a question comes back.
const MOCKS = 4
const countBy = (questions, key) =>
  questions.reduce((counts, q) => ({ ...counts, [q[key]]: (counts[q[key]] ?? 0) + 1 }), {})

describe('architect foundations bank', () => {
  const ids = Object.keys(architect.scenarios)
  const sets = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => ids.filter((id) => id !== a && id !== b)))
  const weights = Object.fromEntries(Object.entries(architect.domains).map(([id, { mock }]) => [id, mock]))

  it('has 15 possible sets of four scenarios', () => expect(sets).toHaveLength(15))
  it.each(sets.map((set) => [set.join(', '), set]))('follows the official weights in every mock without a repeat: %s', (_, set) => {
    const seen = {}
    for (let round = 1; round <= MOCKS; round++) {
      const mock = pickScenarioMock(architect, set, seen, Math.random)
      expect(countBy(mock, 'domain')).toEqual(weights)
      expect(countBy(mock, 'scenario')).toEqual(Object.fromEntries(set.map((id) => [id, 15])))
      for (const { id } of mock) seen[id] = (seen[id] ?? 0) + 1
      expect(Object.keys(seen)).toHaveLength(round * 60)
    }
  })
  it('has exactly one right answer everywhere', () =>
    expect(architect.questions.filter((q) => requiredCount(q) !== 1).map((q) => q.id)).toEqual([]))
})

describe.each(exams)('$code weights', (exam) => {
  const { domains, mockSize } = exam
  it('draws a full mock that follows the official weights', () => {
    const list = Object.values(domains)
    expect(list.reduce((sum, d) => sum + d.weight, 0)).toBe(100)
    expect(list.reduce((sum, d) => sum + d.mock, 0)).toBe(mockSize)
    for (const { weight, mock } of list) expect(Math.abs(mock - (weight * mockSize) / 100)).toBeLessThan(1)
    expect(countBy(buildSession(exam, 'mock'), 'domain')).toEqual(
      Object.fromEntries(Object.entries(domains).map(([id, { mock }]) => [id, mock])),
    )
  })
})

describe.each(exams.filter((exam) => !exam.scenarios))('$code bank', ({ domains, questions }) => {
  it('has enough questions in each domain for four mocks', () =>
    expect(countBy(questions, 'domain')).toEqual(
      Object.fromEntries(Object.entries(domains).map(([id, { mock }]) => [id, mock * MOCKS])),
    ))
})

it.each(exams)('$code repeats nothing in four mocks in a row', (exam) => {
  for (let run = 0; run < 20; run++) {
    const seen = {}
    for (let round = 0; round < MOCKS; round++) for (const { id } of buildSession(exam, 'mock', seen)) seen[id] = 1
    expect(Object.keys(seen)).toHaveLength(exam.mockSize * MOCKS)
  }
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
