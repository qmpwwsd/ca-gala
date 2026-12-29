import { loadQuestions } from './load.js'

export default {
  id: 'architect',
  code: 'CCAR-F',
  title: 'Architect Foundations',
  guide:
    'https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1796944047/Claude+Certified+Architect+-+Foundations+Exam+Guide+(v1.2).pdf',
  minutes: 120,
  mockSize: 60,
  scenariosPerMock: 4,
  domains: {
    agents: { name: 'Agentic Architecture & Orchestration', weight: 27, mock: 16 },
    tools: { name: 'Tool Design & MCP Integration', weight: 18, mock: 11 },
    'claude-code': { name: 'Claude Code Configuration & Workflows', weight: 20, mock: 12 },
    prompts: { name: 'Prompt Engineering & Structured Output', weight: 20, mock: 12 },
    context: { name: 'Context Management & Reliability', weight: 15, mock: 9 },
  },
  scenarios: {
    support: {
      title: 'Customer Support Resolution Agent',
      text: 'You run a support agent built on the Claude Agent SDK. It handles returns, billing disputes and account issues through MCP tools: get_customer, lookup_order, process_refund and escalate_to_human. The goal is to resolve at least 80% of cases on first contact and to escalate the right ones.',
    },
    codegen: {
      title: 'Code Generation with Claude Code',
      text: 'Your team uses Claude Code to generate, refactor, debug and document code. You are setting up CLAUDE.md files, slash commands and skills, and deciding when to plan first and when to edit directly.',
    },
    research: {
      title: 'Multi-Agent Research System',
      text: 'You run a research system built on the Claude Agent SDK. A coordinator delegates to four subagents: web search, document analysis, synthesis and report writing. The output is a cited report.',
    },
    productivity: {
      title: 'Developer Productivity Tools',
      text: 'You are building an Agent SDK assistant that helps engineers explore unfamiliar code, understand legacy systems and automate routine work. It uses the built-in tools (Read, Write, Edit, Bash, Grep, Glob) and several MCP servers.',
    },
    ci: {
      title: 'Claude Code for Continuous Integration',
      text: 'Claude Code runs in your CI/CD pipeline. It reviews pull requests, generates tests and posts feedback. Developers must be able to act on the feedback, and false positives must stay low.',
    },
    extraction: {
      title: 'Structured Data Extraction',
      text: 'You are building a system that extracts data from unstructured documents with Claude, validates it against JSON schemas and passes it to downstream systems. Accuracy and safe handling of edge cases matter most.',
    },
  },
  questions: loadQuestions(import.meta.glob('./architect/*.json', { eager: true, import: 'default' }), 'scenario'),
}
