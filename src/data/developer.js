import { loadQuestions } from './load.js'

export default {
  id: 'developer',
  code: 'CCDV-F',
  title: 'Developer Foundations',
  guide:
    'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf',
  minutes: 120,
  mockSize: 70,
  domains: {
    agents: { name: 'Agents and Workflows', weight: 17, mock: 12 },
    applications: { name: 'Applications and Integration', weight: 20, mock: 14 },
    'claude-code': { name: 'Claude Code', weight: 8, mock: 6 },
    evals: { name: 'Eval, Testing, and Debugging', weight: 10, mock: 7 },
    models: { name: 'Model Selection and Optimization', weight: 12, mock: 8 },
    prompts: { name: 'Prompt and Context Engineering', weight: 15, mock: 10 },
    security: { name: 'Security and Safety', weight: 8, mock: 6 },
    tools: { name: 'Tools and MCP', weight: 10, mock: 7 },
  },
  questions: loadQuestions(import.meta.glob('./developer/*.json', { eager: true, import: 'default' }), 'domain'),
}
