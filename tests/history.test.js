import { describe, expect, it } from 'vitest'
import { loadHistory, removeResult, saveResult, summarize } from '../src/lib/history.js'

const memory = (value = null) => ({ getItem: () => value, setItem: (_, next) => (value = next) })
const result = (examId, correct, domains = { a: { correct, total: 10 } }, finishedAt = '2026-12-28T10:00:00.000Z') => ({
  examId, finishedAt, correct, total: 10, percent: correct * 10, domains,
})
const exams = [
  { id: 'x', title: 'X', domains: { a: { name: 'A', weight: 60 }, b: { name: 'B', weight: 40 } } },
  { id: 'y', title: 'Y', domains: { a: { name: 'A', weight: 100 } } },
]

describe('saved results', () => {
  it('keeps every result in order', () => {
    const store = memory()
    expect(saveResult(result('x', 5), store)).toBe(true)
    expect(saveResult(result('x', 8), store)).toBe(true)
    expect(loadHistory(store).map((r) => r.percent)).toEqual([50, 80])
  })
  it('saves the same exam only once, even when it is open in two tabs', () => {
    const store = memory()
    const sameExam = { ...result('x', 5), startedAt: 1 }
    saveResult(sameExam, store)
    expect(saveResult(sameExam, store)).toBe(true)
    expect(loadHistory(store)).toHaveLength(1)
  })
  it('removes only the chosen result', () => {
    const store = memory()
    const [first, second] = ['2026-12-28T10:00:00.000Z', '2026-12-29T10:00:00.000Z']
    const other = result('y', 7, undefined, first)
    for (const r of [result('x', 5, undefined, first), result('x', 8, undefined, second), other]) saveResult(r, store)
    expect(removeResult(result('x', 5, undefined, first), store)).toBe(true)
    expect(loadHistory(store)).toEqual([result('x', 8, undefined, second), other])
  })
  it('starts empty when the stored data is broken', () => {
    expect(loadHistory(memory('{oops'))).toEqual([])
    expect(loadHistory(memory('{"a":1}'))).toEqual([])
  })
  it('reports when a result cannot be saved', () => {
    const blocked = { getItem: () => null, setItem: () => { throw new Error('full') } }
    expect(saveResult(result('x', 5), blocked)).toBe(false)
  })
})

describe('summarize', () => {
  it('is empty without results', () => {
    const { overall, perExam } = summarize([], exams)
    expect(overall).toEqual({ count: 0, passed: 0, average: null, best: null, examsPassed: 0 })
    expect(perExam.map((e) => [e.exam.id, e.count, e.last])).toEqual([['x', 0, null], ['y', 0, null]])
  })

  it('weights saved results by domain and passes from 720', () => {
    const mixed = (a, b) => result('x', 7, { a: { correct: a, total: 5 }, b: { correct: b, total: 5 } })
    const { overall, perExam } = summarize([mixed(5, 2), mixed(2, 5)], exams)
    expect(perExam[0].attempts.map((r) => r.scaled)).toEqual([640, 760])
    expect(overall.passed).toBe(1)
  })

  it('reports totals in general and for each certification, newest first', () => {
    const { overall, perExam } = summarize([result('x', 5), result('x', 9), result('y', 7)], exams)
    expect(overall).toEqual({ count: 3, passed: 1, average: 700, best: 900, examsPassed: 1 })
    expect(perExam[0]).toMatchObject({ count: 2, passed: 1, average: 700, best: 900, last: 900 })
    expect(perExam[0].attempts.map((r) => r.percent)).toEqual([90, 50])
    expect(perExam[1]).toMatchObject({ count: 1, passed: 0, last: 700 })
  })

  it('adds up the sections of all attempts, weakest first', () => {
    const history = [
      result('x', 5, { a: { correct: 4, total: 5 }, b: { correct: 1, total: 5 } }),
      result('x', 7, { a: { correct: 5, total: 5 }, b: { correct: 2, total: 5 } }),
    ]
    expect(summarize(history, exams).perExam[0].sections).toEqual([
      { name: 'B', correct: 3, total: 10, percent: 30 },
      { name: 'A', correct: 9, total: 10, percent: 90 },
    ])
  })

  it('ignores results of exams that no longer exist', () =>
    expect(summarize([result('gone', 9)], exams).overall.count).toBe(0))
})
