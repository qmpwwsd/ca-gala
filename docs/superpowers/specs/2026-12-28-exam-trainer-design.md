# Claude certification exam trainer: design

Status: approved by the owner on 2026-12-28. Extended the same day at the owner's request: all five certifications, no
repeated questions, an answer after each question, sections, and a finish page with a main menu.

## Intent

The owner is preparing for the Anthropic certification exams and wants a very simple local app to practise with.
It covers all five certifications with a public guide: CCAO-F, CCDV-F, CCAR-F, CCDV-P and CCAR-P.

## Goals

- Pick an exam, then a full timed mock or a 10-question practice.
- Every start draws new random questions. Nothing repeats until the bank is used up; then the least-seen come first.
- **Submit answer** locks one question and shows the right answer with the reasons. Moving on without it is allowed.
- Question numbers at the bottom are grouped by section: scenario for CCAR-F, domain for the other exams.
- **Finish exam** opens the results page, which leads back to the main menu.
- Mock score from 100 to 1,000 with the official passing score of 720, weighted by domain: a question is worth its domain's
  weight divided by the domain's questions. Each weighted percent is 10 points, which is the app's own conversion
  (`src/lib/scaled.js`). Practice shows only a percentage.
- Results: percentage, percentage per domain, and for every question why the right answer is right and why each other
  option is wrong.
- Question bank: four full mocks without a repeat for each exam. 540 questions for CCAR-F and 280 for each other
  exam.
- Study links: one or two official pages for every question, after each submitted answer and on the results page. A question
  without a fitting page links the official exam guide.
- Reloading or closing the page keeps the exam: it reopens at the same question. The mock exam clock keeps running
  unless the exam is paused.
- **Pause** (mock only) stops the timer and hides the questions until **Resume**. A pause survives closing the browser.
- Statistics for finished mock exams, saved in the browser: in general and for each certification, with previous results
  and sections, weakest first. Passed means 720 or more. Practice and mocks without any answer are not saved.
  **Finish without statistics** ends a mock without saving it, and **Remove** deletes one saved result after a confirmation.

## Non-goals

- A custom visual design (standard UI-kit components only), accounts, a backend.
- The exact official score conversion: it is not public.

## Constraints

- Questions are original, written to the official objectives. No real, leaked or recalled exam items: exam content is
  under a confidentiality agreement.
- The official sample questions are not copied into the bank.
- Answers are checked against the exam guides and the Claude docs. The exam guide decides the right answer. Where the
  docs differ, the explanation may say so, but a question must never depend on that difference.

## Exam formats

| Exam | Guide | Mock | Time |
|---|---|---|---|
| CCAO-F | v1.1, Dec 7, 2026 | 70 questions | 120 minutes |
| CCDV-F | v1.1, Dec 7, 2026 | 70 questions | 120 minutes |
| CCAR-F | v1.2 | 60 questions: 4 random scenarios of 6, 15 each, one answer | 120 minutes |
| CCDV-P | v1.0, November 2026 | 70 questions | 120 minutes |
| CCAR-P | v1.1, Dec 7, 2026 | 70 questions | 120 minutes |

Each question states how many answers to select. In the 70-question exams, 10 are unscored; the app scores all of them.

Domain weights and the number of questions per mock are in `src/data/<exam>.js`.

Every CCAR-F mock has 16/11/12/12/9 questions for domains 1-5, whichever four scenarios are drawn
(`src/lib/scenario-mock.js`). The guide does not say how many questions a scenario gets; 15 each is the app's choice.
The bank therefore has more questions than four mocks need, so that any four scenarios can meet the weights four times.

## Approaches

- Plain HTML and JavaScript: no install, but hand-written rendering. Proposed first.
- **Svelte with Vite: chosen.** The owner allowed Solid or Svelte; Svelte needs the least code here. Costs an install.
- Questions generated live by Claude: needs an API key and could teach unchecked answers.

## UI kit

The owner asked for a public UI kit. **daisyUI 5 on Tailwind CSS 4: chosen**, because it is plain CSS classes and needs no
Svelte-specific component library. MIT licensed, maintained, build-time only, 0 `npm audit` findings on 2026-12-28.

## Builder's calls

- Unanswered questions earn no points.
- The owner decided on partial points: each right selection earns an equal share of the question's point (1 of 2 = 0.5).
  The guides do not say how the real exam scores this.
- The page must keep working under a browser translator: changing numbers use `translate="no"`, other changing text is rebuilt.
- The mock submits itself when the time runs out.
- Option order is shuffled, so explanations refer to option content, never to letters.
- A test checks the bank: counts, domain spread, valid answers, and an explanation for every option.

## Sources

The official guide of each exam is linked in `src/data/<exam>.js` and on its card in the app.
