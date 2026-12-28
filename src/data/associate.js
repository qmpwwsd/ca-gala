import { loadQuestions } from './load.js'

export default {
  id: 'associate',
  code: 'CCAO-F',
  title: 'Associate Foundations',
  guide:
    'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf',
  minutes: 120,
  mockSize: 70,
  domains: {
    prompting: { name: 'Task Definition and Prompting', weight: 15, mock: 11 },
    evaluation: { name: 'Output Evaluation and Quality Control', weight: 20, mock: 14 },
    capabilities: { name: 'Capability, Model, and Context Selection', weight: 15, mock: 10 },
    workflows: { name: 'Workflow Design and Integration', weight: 18, mock: 13 },
    configuration: { name: 'Configuration and Knowledge Management', weight: 15, mock: 10 },
    governance: { name: 'Responsible Use, Data Protection, and Governance', weight: 17, mock: 12 },
  },
  questions: loadQuestions(import.meta.glob('./associate/*.json', { eager: true, import: 'default' }), 'domain'),
}
