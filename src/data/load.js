// Turns { './developer/agents-2.json': [...] } into questions with { [field]: 'agents' }.
export function loadQuestions(files, field) {
  return Object.entries(files).flatMap(([path, questions]) => {
    const id = path.match(/([^/]+?)(-\d+)?\.json$/)[1]
    return questions.map((question) => ({ ...question, [field]: id }))
  })
}
