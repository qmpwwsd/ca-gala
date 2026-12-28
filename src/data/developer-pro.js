import { loadQuestions } from './load.js'

export default {
  id: 'developer-pro',
  code: 'CCDV-P',
  title: 'Developer Professional',
  guide:
    'https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf',
  minutes: 120,
  mockSize: 70,
  domains: {
    orchestration: { name: 'Advanced Agent Architecture and Orchestration', weight: 17, mock: 12 },
    integration: { name: 'Production Integration, Reliability, and Knowledge Grounding', weight: 20, mock: 14 },
    observability: { name: 'Observability and Production Monitoring', weight: 12, mock: 8 },
    incidents: { name: 'Advanced Debugging and Incident Response', weight: 10, mock: 7 },
    evaluation: { name: 'Evaluation Engineering and Quality Assurance', weight: 12, mock: 8 },
    cost: { name: 'Cost and Latency Optimization at Scale', weight: 8, mock: 6 },
    security: { name: 'Runtime Guardrails and Production Security', weight: 11, mock: 8 },
    fleet: { name: 'Agent Fleet Operations for Software Delivery', weight: 10, mock: 7 },
  },
  questions: loadQuestions(import.meta.glob('./developer-pro/*.json', { eager: true, import: 'default' }), 'domain'),
}
