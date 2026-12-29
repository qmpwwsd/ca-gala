import { shuffle } from './shuffle.js'

// A seen question costs more than any swap between unseen ones, so repeats are the last choice.
const SEEN_COST = 1000

// Picks questions so that every domain gets its official count and every scenario an equal share.
// This is a minimum-cost flow from domains to scenarios. Each question is added on the cheapest path, and a path may
// move an earlier pick to another scenario (the negative steps below).
export function pickScenarioMock(exam, scenarios, seen, random) {
  const domains = Object.keys(exam.domains)
  const cells = new Map()
  const cell = (domain, scenario) => cells.get(`${domain}/${scenario}`)
  for (const domain of domains) {
    for (const scenario of scenarios) {
      const pool = exam.questions.filter((q) => q.domain === domain && q.scenario === scenario)
      const questions = shuffle(pool, random).sort((a, b) => (seen[a.id] ?? 0) - (seen[b.id] ?? 0))
      // The rising part spreads the picks over large pools and spares small ones for the next mock.
      const costs = questions.map((q, i) => (seen[q.id] ?? 0) * SEEN_COST + (i + 1) / questions.length)
      cells.set(`${domain}/${scenario}`, { questions, costs, used: 0 })
    }
  }

  const free = Object.fromEntries(scenarios.map((id) => [id, exam.mockSize / exam.scenariosPerMock]))

  function addOne(start) {
    const toDomain = { [start]: { cost: 0 } }
    const toScenario = {}
    const isCheaper = (cost, known) => cost < (known?.cost ?? Infinity) - 1e-9
    for (let changed = true; changed; ) {
      changed = false
      for (const domain of domains) {
        for (const scenario of scenarios) {
          const { costs, used } = cell(domain, scenario)
          const add = (toDomain[domain]?.cost ?? Infinity) + (costs[used] ?? Infinity)
          if (isCheaper(add, toScenario[scenario])) {
            toScenario[scenario] = { cost: add, domain }
            changed = true
          }
          const undo = used > 0 ? (toScenario[scenario]?.cost ?? Infinity) - costs[used - 1] : Infinity
          if (isCheaper(undo, toDomain[domain])) {
            toDomain[domain] = { cost: undo, scenario }
            changed = true
          }
        }
      }
    }
    const [end] = scenarios
      .filter((id) => free[id] > 0 && toScenario[id])
      .sort((a, b) => toScenario[a].cost - toScenario[b].cost)
    if (!end) throw new Error(`Not enough ${start} questions for ${scenarios.join(', ')}`)
    free[end] -= 1
    for (let scenario = end; scenario; ) {
      const { domain } = toScenario[scenario]
      cell(domain, scenario).used += 1
      scenario = toDomain[domain].scenario
      if (scenario) cell(domain, scenario).used -= 1
    }
  }

  const slots = domains.flatMap((id) => Array(exam.domains[id].mock).fill(id))
  for (const domain of shuffle(slots, random)) addOne(domain)

  return scenarios.flatMap((scenario) =>
    shuffle(domains.flatMap((domain) => cell(domain, scenario).questions.slice(0, cell(domain, scenario).used)), random),
  )
}
