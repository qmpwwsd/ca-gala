import { describe, expect, it } from 'vitest'
import { exams } from '../src/data/index.js'
import { pages, questions } from '../src/data/study-links.json'

const official = [
  'platform.claude.com',
  'code.claude.com',
  'support.claude.com',
  'academy.claude.com',
  'claude.com',
  'www.anthropic.com',
  'modelcontextprotocol.io',
]
const ids = exams.flatMap((exam) => exam.questions.map((q) => q.id))

describe('study links', () => {
  // An empty list is a decision: no page explains the question, so the app links the official exam guide.
  it('cover every question with at most two different pages', () => {
    expect(ids.filter((id) => !Array.isArray(questions[id]))).toEqual([])
    expect(ids.filter((id) => questions[id].length > 2 || new Set(questions[id]).size < questions[id].length)).toEqual([])
    expect(Object.keys(questions).filter((id) => !ids.includes(id))).toEqual([])
  })
  it('have a title for every page and no unused page', () =>
    expect(Object.keys(pages).sort()).toEqual([...new Set(Object.values(questions).flat())].sort()))
  it('lead to official sites only', () => {
    for (const [url, title] of Object.entries(pages)) {
      expect(official).toContain(new URL(url).hostname)
      expect(url).toMatch(/^https:\/\//)
      expect(title.length).toBeGreaterThan(3)
    }
  })
})
