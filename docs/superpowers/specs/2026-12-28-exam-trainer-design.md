# Claude certification exam trainer: design

Status: approved by the owner on 2026-12-28.

## Intent

The owner is preparing for the Anthropic certification exams and wants a very simple local app to practise with.
Architect Foundations (CCAR-F) and Developer Foundations (CCDV-F) come first.

## Goals

- Pick an exam, then a full timed mock or a 10-question practice.
- Answer and move back and forth; nothing reveals the answer before submission.
- Results: percentage, percentage per domain, and for every question why the right answer is right and why each other
  option is wrong.
- Question bank: 90 Architect questions (15 for each of the 6 official scenarios) and 70 Developer questions, both
  following the official domain weights.

## Non-goals

- Associate and Professional exams (later: one new question file each).
- A custom visual design (standard UI-kit components only), accounts, a backend, saved history.
- A scaled 100-1,000 score: the formula is not public. The app shows a plain percentage, with 80% as a suggested target.

## Constraints

- Questions are original, written to the official objectives. No real, leaked or recalled exam items: exam content is
  under a confidentiality agreement.
- The official sample questions are not copied into the bank.
- Answers are checked against the exam guides and the Claude docs. The exam guide decides the right answer. Where the
  docs differ, the explanation may say so, but a question must never depend on that difference.

## Exam formats

| | CCAR-F (guide v1.2) | CCDV-F (guide v1.1) |
|---|---|---|
| Mock | 60 questions: 4 random scenarios of 6, 15 each | 70 questions |
| Time | 120 minutes | 120 minutes |
| Selection | one answer | each question states how many to select |

Domain weights:

- CCAR-F: Agentic Architecture & Orchestration 27, Tool Design & MCP Integration 18, Claude Code Configuration &
  Workflows 20, Prompt Engineering & Structured Output 20, Context Management & Reliability 15.
- CCDV-F: Agents and Workflows 17, Applications and Integration 20, Claude Code 8, Eval, Testing, and Debugging 10,
  Model Selection and Optimization 12, Prompt and Context Engineering 15, Security and Safety 8, Tools and MCP 10.

The Architect weights hold across the whole bank. A single mock varies with the four scenarios drawn.

## Approaches

- Plain HTML and JavaScript: no install, but hand-written rendering. Proposed first.
- **Svelte with Vite: chosen.** The owner allowed Solid or Svelte; Svelte needs the least code here. Costs an install.
- Questions generated live by Claude: needs an API key and could teach unchecked answers.

## UI kit

The owner asked for a public UI kit. **daisyUI 5 on Tailwind CSS 4: chosen**, because it is plain CSS classes and needs no
Svelte-specific component library. MIT licensed, maintained, build-time only, 0 `npm audit` findings on 2026-12-28.

## Builder's calls

- Unanswered questions count as wrong. A multiple-response question is right only when the selection matches exactly.
- The mock submits itself when the time runs out.
- Option order is shuffled, so explanations refer to option content, never to letters.
- A test checks the bank: counts, domain spread, valid answers, and an explanation for every option.

## Sources

- https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1796944047/Claude+Certified+Architect+-+Foundations+Exam+Guide+(v1.2).pdf
- https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf
