import { loadQuestions } from './load.js'

export default {
  id: 'architect-pro',
  code: 'CCAR-P',
  title: 'Architect Professional',
  guide:
    'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf',
  minutes: 120,
  mockSize: 70,
  domains: {
    design: { name: 'Solution Design and Architecture', weight: 18, mock: 13 },
    models: { name: 'Claude Models, Prompting, and Context Engineering', weight: 13, mock: 9 },
    integration: { name: 'Integration', weight: 21, mock: 15 },
    evaluation: { name: 'Evaluation, Testing, and Optimization', weight: 17, mock: 12 },
    governance: { name: 'Governance, Safety, and Risk Management', weight: 16, mock: 11 },
    stakeholders: { name: 'Stakeholder Communication and Lifecycle Management', weight: 7, mock: 5 },
    enablement: { name: 'Developer Productivity and Operational Enablement', weight: 8, mock: 5 },
  },
  questions: loadQuestions(import.meta.glob('./architect-pro/*.json', { eager: true, import: 'default' }), 'domain'),
}
