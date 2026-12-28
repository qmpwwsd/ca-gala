# Claude Certification Trainer

A local app to practise for Architect Foundations (CCAR-F) and Developer Foundations (CCDV-F).

## Start

```
npm install
npm run dev
```

The browser opens by itself. You need Node.js 22.12 or newer.

## Use

- **Mock exam:** full length with a 120-minute timer. It submits itself when the time runs out.
- **Practice 10:** ten random questions without a timer.
- After you submit, each question shows why the right answer is right and why the others are wrong.

Do not reload the page during an exam: progress is not saved.

## Questions

All questions are original and based on the public exam guides. They are not real exam questions.

They are in `src/data/architect/*.json` and `src/data/developer/*.json`. Mark each right option with `"correct": true`
and give every option a `why`. Then run `npm test`, which checks the counts and the format.

To add an exam, copy `src/data/developer.js`, point it to new JSON files, and add it to `src/data/index.js`. Add its
counts to `tests/banks.test.js`.
