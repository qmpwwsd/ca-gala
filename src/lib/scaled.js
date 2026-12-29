// Every official guide sets 720 on a 100-1,000 scale as the passing score.
export const PASS_SCORE = 720
export const isPassed = (scaled) => scaled >= PASS_SCORE

// Every question of a domain has an equal share of the domain's official weight.
export const questionWeight = (exam, domainId, total) => exam.domains[domainId].weight / total

// The official conversion is not public. This one gives 10 points for each weighted percent, so 72% is 720.
export function scaledScore(exam, tallies) {
  let earned = 0
  let possible = 0
  for (const [id, { weight }] of Object.entries(exam.domains)) {
    if (!tallies[id]) continue
    earned += (weight * tallies[id].correct) / tallies[id].total
    possible += weight
  }
  return possible ? Math.max(100, Math.round((earned / possible) * 1000)) : 100
}
