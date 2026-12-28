# Exam Trainer Implementation Plan

> **For agentic workers:** executed natively in one session (superpowers:executing-plans style). The owner approved
> building on 2026-12-28. No commits without the owner's approval.

> **Done.** This plan built the first version (two exams). Later changes are described in the spec, not here.

**Goal:** A local app that runs mock exams for CCAR-F and CCDV-F and explains every option at the end.

**Architecture:** Question banks are JSON files, one for each scenario or domain. All exam logic is pure functions in `src/lib/exam.js`, tested
without a browser. One Svelte component tree renders the three screens: start, exam, results.

**Tech Stack:** Svelte 5, Vite, Vitest, Tailwind CSS 4, daisyUI 5.

**Spec:** `docs/superpowers/specs/2026-12-28-exam-trainer-design.md`

## Global Constraints

- Original questions only; official samples are not copied.
- Architect bank: 90 questions, 15 per scenario, one answer each. Developer bank: 70 questions, each stating how many
  to select.
- Domain counts, Architect (of 90): 24 / 16 / 18 / 18 / 14. Developer (of 70): 12 / 14 / 6 / 7 / 8 / 10 / 6 / 7.
- Explanations never refer to option letters, because options are shuffled.

## Data shape

```js
// exam: { id, code, title, minutes, mockSize, scenariosPerMock?, domains: {[id]: {name, weight}}, scenarios?: {[id]: {title, text}}, questions }
// question: { id, domain, scenario?, text, options: [{ text, correct?: true, why }] }
```

## Review Focus

- Submitting with unanswered questions: they count as wrong and are shown as unanswered.
- Selecting too many or too few options on a multiple-response question: wrong unless it matches exactly.
- Time running out: the exam submits itself once, with the answers given so far.
- A computer that sleeps mid-exam: the remaining time follows the clock, not a tick counter.
- Text containing code such as `<tag>`: shown literally, never rendered as HTML.

## Task 1: Exam logic

**Files:** `package.json`, `vite.config.js`, `index.html`, `src/lib/exam.js`, test `tests/exam.test.js`

**Produces:**

- `buildSession(exam, mode, random = Math.random) -> question[]`, with `mode` `'mock' | 'practice'`; options shuffled
- `requiredCount(question) -> number`
- `isCorrect(question, selected: number[]) -> boolean`
- `scoreSession(questions, answers) -> { correct, total, percent, domains: {[id]: { correct, total, percent }} }`
- `remainingSeconds(deadline, now) -> number`, never below 0

- [x] Write failing tests for each function and each Review Focus line that concerns logic
- [x] Implement until `npm test` passes

## Task 2: Question banks

**Files:** `src/data/architect.js`, `src/data/architect/*.json`, `src/data/developer.js`,
`src/data/developer/*.json`, `src/data/index.js`, test `tests/banks.test.js`

- [x] Write the bank test: counts above, unique ids and texts, at least one correct option, `why` on every option,
      no option letters in explanations
- [x] Check facts that change over time against the docs, then write the questions until the test passes

## Task 3: Screens

**Files:** `src/main.js`, `src/App.svelte`, `src/components/*.svelte`, `src/app.css`, `README.md`

- [x] Start, exam (timer, previous/next, question grid, flag, submit confirmation) and results screens
- [x] `npm run build` passes, then drive a full mock of each exam in a browser and check the results screen
