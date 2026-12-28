import agents from './developer/agents.json'
import applications from './developer/applications.json'
import claudeCode from './developer/claude-code.json'
import evals from './developer/evals.json'
import models from './developer/models.json'
import prompts from './developer/prompts.json'
import security from './developer/security.json'
import tools from './developer/tools.json'

const inDomain = (domain, questions) => questions.map((question) => ({ ...question, domain }))

export default {
  id: 'developer',
  code: 'CCDV-F',
  title: 'Developer Foundations',
  minutes: 120,
  mockSize: 70,
  domains: {
    agents: { name: 'Agents and Workflows', weight: 17 },
    applications: { name: 'Applications and Integration', weight: 20 },
    'claude-code': { name: 'Claude Code', weight: 8 },
    evals: { name: 'Eval, Testing, and Debugging', weight: 10 },
    models: { name: 'Model Selection and Optimization', weight: 12 },
    prompts: { name: 'Prompt and Context Engineering', weight: 15 },
    security: { name: 'Security and Safety', weight: 8 },
    tools: { name: 'Tools and MCP', weight: 10 },
  },
  questions: [
    ...inDomain('agents', agents),
    ...inDomain('applications', applications),
    ...inDomain('claude-code', claudeCode),
    ...inDomain('evals', evals),
    ...inDomain('models', models),
    ...inDomain('prompts', prompts),
    ...inDomain('security', security),
    ...inDomain('tools', tools),
  ],
}
