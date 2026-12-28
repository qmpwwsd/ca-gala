const PRACTICE_SIZE = 10

function shuffle(items, random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function pickMock(exam, random) {
  if (!exam.scenariosPerMock) return shuffle(exam.questions, random).slice(0, exam.mockSize)
  return shuffle(Object.keys(exam.scenarios), random)
    .slice(0, exam.scenariosPerMock)
    .flatMap((id) => shuffle(exam.questions.filter((q) => q.scenario === id), random))
}

export function buildSession(exam, mode, random = Math.random) {
  const picked = mode === 'mock' ? pickMock(exam, random) : shuffle(exam.questions, random).slice(0, PRACTICE_SIZE)
  return picked.map((q) => ({ ...q, options: shuffle(q.options, random) }))
}

export function requiredCount(question) {
  return question.options.filter((option) => option.correct).length
}

export function isCorrect(question, selected = []) {
  return selected.length === requiredCount(question) && selected.every((index) => question.options[index]?.correct)
}

const withPercent = ({ correct, total }) => ({ correct, total, percent: Math.round((correct / total) * 100) })

export function scoreSession(questions, answers) {
  const overall = { correct: 0, total: 0 }
  const domains = {}
  for (const question of questions) {
    const domain = (domains[question.domain] ??= { correct: 0, total: 0 })
    const point = isCorrect(question, answers[question.id]) ? 1 : 0
    for (const tally of [overall, domain]) {
      tally.correct += point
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
