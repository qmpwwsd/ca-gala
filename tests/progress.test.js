import { describe, expect, it } from 'vitest'
import { clearProgress, loadProgress, saveProgress } from '../src/lib/progress.js'

const memory = (value = null) => ({
  getItem: () => value,
  setItem: (_, next) => (value = next),
  removeItem: () => (value = null),
})
const exam = { id: 'x', domains: { a: { name: 'A' } } }
const session = {
  exam,
  mode: 'mock',
  startedAt: 1,
  deadline: 1000,
  questions: [{ id: 'q1', domain: 'a', text: 'Q', options: [{ text: 'yes', correct: true }, { text: 'no' }] }],
}
const state = { index: 0, answers: { q1: [0] }, flagged: { q1: true }, submitted: { q1: true } }

describe('exam in progress', () => {
  it('comes back with the same questions, answers and deadline', () => {
    const store = memory()
    saveProgress(session, state, store)
    expect(loadProgress([exam], store)).toEqual({ session, state })
  })
  it('is gone after clearing', () => {
    const store = memory()
    saveProgress(session, state, store)
    clearProgress(store)
    expect(loadProgress([exam], store)).toBeNull()
  })
  it('is ignored when missing, broken or blocked', () => {
    const blocked = { getItem: () => { throw new Error('blocked') }, removeItem: () => { throw new Error('blocked') } }
    expect(() => clearProgress(blocked)).not.toThrow()
    for (const store of [memory(), memory('{oops'), memory('{"a":1}'), memory('5'), blocked]) {
      expect(loadProgress([exam], store)).toBeNull()
    }
  })
  it('is ignored when its exam or section no longer exists', () => {
    const store = memory()
    saveProgress(session, state, store)
    expect(loadProgress([], store)).toBeNull()
    expect(loadProgress([{ id: 'x', domains: {} }], store)).toBeNull()
    expect(loadProgress([{ ...exam, scenarios: {} }], store)).toBeNull()
  })
})
