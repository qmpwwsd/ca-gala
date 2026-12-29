import { describe, expect, it } from 'vitest'
import { buildSession, groupBySection, isCorrect, pointsFor, remainingSeconds, requiredCount, resumedDeadline, scoreSession } from '../src/lib/exam.js'
import { loadSeen, markSeen } from '../src/lib/seen.js'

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
  domains: { a: { name: 'A', mock: 4 } },
  scenarios: { s1: { title: 'S1' }, s2: { title: 'S2' }, s3: { title: 'S3' } },
  questions: ['s1', 's2', 's3'].flatMap((scenario) =>
    [1, 2, 3, 4].map((n) => question(`${scenario}-${n}`, { scenario })),
  ),
}
const flatExam = {
  mockSize: 12,
  domains: { a: { name: 'A', mock: 8 }, b: { name: 'B', mock: 4 } },
  questions: [
    ...Array.from({ length: 16 }, (_, i) => question(`a${i}`)),
    ...Array.from({ length: 8 }, (_, i) => question(`b${i}`, { domain: 'b' })),
  ],
}
const ids = (questions) => questions.map((q) => q.id)
const seenOnce = (questions) => Object.fromEntries(ids(questions).map((id) => [id, 1]))

describe('buildSession', () => {
  it('draws random scenarios with an equal share each and keeps each one together', () => {
    const session = buildSession(scenarioExam, 'mock')
    expect(session).toHaveLength(4)
    expect(new Set(session.map((q) => q.scenario)).size).toBe(2)
    expect(session[0].scenario).toBe(session[1].scenario)
    expect(session[2].scenario).toBe(session[3].scenario)
  })

  it('draws the set number of questions per domain and 10 for practice', () => {
    const session = buildSession(flatExam, 'mock')
    expect(session.map((q) => q.domain).join('')).toBe('aaaaaaaabbbb')
    expect(buildSession(flatExam, 'practice')).toHaveLength(10)
  })

  it.each([['flat', flatExam], ['scenario', scenarioExam]])('repeats nothing in two %s mocks', (_, exam) => {
    const first = buildSession(exam, 'mock')
    const second = buildSession(exam, 'mock', seenOnce(first))
    expect(new Set([...ids(first), ...ids(second)]).size).toBe(exam.mockSize * 2)
  })

  it('starts again with the least-seen questions when the bank is used up', () => {
    const seen = { ...seenOnce(flatExam.questions), a0: 2, b0: 2 }
    const session = buildSession(flatExam, 'mock', seen)
    expect(session).toHaveLength(12)
    expect(ids(session)).not.toContain('a0')
    expect(ids(session)).not.toContain('b0')
  })

  it('draws a different set for different random values', () =>
    expect(ids(buildSession(flatExam, 'mock', {}, () => 0))).not.toEqual(
      ids(buildSession(flatExam, 'mock', {}, () => 0.99)),
    ))

  it('does not change the bank', () => {
    const before = structuredClone(flatExam)
    buildSession(flatExam, 'mock')
    expect(flatExam).toEqual(before)
  })

  it('shuffles options without losing any', () => {
    const [first] = buildSession(flatExam, 'practice', {}, () => 0)
    expect(first.options.map((o) => o.text).sort()).toEqual(['right', 'wrong 1', 'wrong 2'])
    expect(first.options[0].text).not.toBe('right')
  })
})

describe('groupBySection', () => {
  it('groups by domain and keeps each question index', () => {
    const groups = groupBySection(flatExam, [question('x'), question('y', { domain: 'b' }), question('z')])
    expect(groups.map((g) => [g.title, g.items.map((i) => i.index)])).toEqual([['A', [0, 2]], ['B', [1]]])
  })
  it('groups by scenario when the exam has scenarios', () =>
    expect(groupBySection(scenarioExam, [question('x', { scenario: 's2' })])[0].title).toBe('S2'))
})

describe('seen questions', () => {
  const storage = (initial) => {
    let value = initial
    return { getItem: () => value, setItem: (_, next) => (value = next) }
  }
  it('counts and stores each question', () => {
    const store = storage(null)
    markSeen(['x', 'y'], store)
    markSeen(['x'], store)
    expect(loadSeen(store)).toEqual({ x: 2, y: 1 })
  })
  it('starts empty when the stored data is broken or storage is blocked', () => {
    expect(loadSeen(storage('{oops'))).toEqual({})
    expect(loadSeen(storage('null'))).toEqual({})
    const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    expect(loadSeen(blocked)).toEqual({})
    expect(() => markSeen(['x'], blocked)).not.toThrow()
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

describe('pointsFor', () => {
  const multi = question('m', { options: [{ correct: true }, {}, { correct: true }, {}] })

  it.each([
    ['both right', [2, 0], 1],
    ['one right, one wrong', [0, 1], 0.5],
    ['one right, one missing', [2], 0.5],
    ['both wrong', [1, 3], 0],
    ['nothing selected', undefined, 0],
    ['more than allowed', [0, 1, 2], 0],
  ])('two answers, %s', (_, selected, points) => expect(pointsFor(multi, selected)).toBe(points))

  it('gives all or nothing for a single answer', () => {
    expect(pointsFor(question('s'), [0])).toBe(1)
    expect(pointsFor(question('s'), [1])).toBe(0)
  })
})

describe('scoreSession', () => {
  it('adds half points to the total, the domain and the percentage', () => {
    const multi = question('m', { options: [{ correct: true }, {}, { correct: true }, {}] })
    expect(scoreSession([question('1'), multi], { 1: [0], m: [0, 1] })).toEqual({
      correct: 1.5,
      total: 2,
      percent: 75,
      domains: { a: { correct: 1.5, total: 2, percent: 75 } },
    })
  })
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

describe('resumedDeadline', () => {
  it('leaves the same time as before the pause', () => {
    const deadline = resumedDeadline(100_000, 40_000, 90_000_000)
    expect(remainingSeconds(deadline, 90_000_000)).toBe(remainingSeconds(100_000, 40_000))
  })
  it('never takes time away when the computer clock was set back', () =>
    expect(resumedDeadline(100_000, 40_000, 10_000)).toBe(100_000))
})
