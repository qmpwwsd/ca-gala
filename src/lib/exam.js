const PRACTICE_SIZE = 10

function shuffle(items, random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Least-seen questions first, in random order among equals, so nothing repeats until the bank is used up.
function draw(pool, count, seen, random) {
  return shuffle(pool, random)
    .sort((a, b) => (seen[a.id] ?? 0) - (seen[b.id] ?? 0))
    .slice(0, count)
}

function pickMock(exam, seen, random) {
  if (exam.scenariosPerMock) {
    const perScenario = exam.mockSize / exam.scenariosPerMock
    return shuffle(Object.keys(exam.scenarios), random)
      .slice(0, exam.scenariosPerMock)
      .flatMap((id) => draw(exam.questions.filter((q) => q.scenario === id), perScenario, seen, random))
  }
  return Object.entries(exam.domains).flatMap(([id, { mock }]) =>
    draw(exam.questions.filter((q) => q.domain === id), mock, seen, random),
  )
}

const sectionId = (exam, question) => (exam.scenarios ? question.scenario : question.domain)

export function groupBySection(exam, questions) {
  const groups = new Map()
  questions.forEach((question, index) => {
    const id = sectionId(exam, question)
    if (!groups.has(id)) groups.set(id, { id, title: exam.scenarios?.[id].title ?? exam.domains[id].name, items: [] })
    groups.get(id).items.push({ question, index })
  })
  return [...groups.values()]
}

export function buildSession(exam, mode, seen = {}, random = Math.random) {
  const picked = mode === 'mock' ? pickMock(exam, seen, random) : draw(exam.questions, PRACTICE_SIZE, seen, random)
  return groupBySection(exam, picked)
    .flatMap((group) => group.items)
    .map(({ question }) => ({ ...question, options: shuffle(question.options, random) }))
}

export function requiredCount(question) {
  return question.options.filter((option) => option.correct).length
}

// Each right selection earns an equal share of one point, so one right of two is 0.5.
export function pointsFor(question, selected = []) {
  const required = requiredCount(question)
  if (selected.length > required) return 0
  return selected.filter((index) => question.options[index]?.correct).length / required
}

export const isCorrect = (question, selected) => pointsFor(question, selected) === 1

export const withPercent = ({ correct, total }) => ({ correct, total, percent: Math.round((correct / total) * 100) })

export function scoreSession(questions, answers) {
  const overall = { correct: 0, total: 0 }
  const domains = {}
  for (const question of questions) {
    const domain = (domains[question.domain] ??= { correct: 0, total: 0 })
    const points = pointsFor(question, answers[question.id])
    for (const tally of [overall, domain]) {
      tally.correct += points
      tally.total += 1
    }
  }
  return {
    ...withPercent(overall),
    domains: Object.fromEntries(Object.entries(domains).map(([id, tally]) => [id, withPercent(tally)])),
  }
}

export function remainingSeconds(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
