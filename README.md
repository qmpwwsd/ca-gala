# Claude Certification Trainer

A local app to practise for the five Claude certifications:

- Associate Foundations (CCAO-F)
- Developer Foundations (CCDV-F) and Professional (CCDV-P)
- Architect Foundations (CCAR-F) and Professional (CCAR-P)

## Start

```
npm install
npm run dev
```

The browser opens by itself. You need Node.js 22.12 or newer.

## Use

- **Mock exam:** full length with a 120-minute timer. It submits itself when the time runs out.
- **Pause:** stops the mock timer and hides the questions until you press **Resume**. You can close the browser or turn off
  the computer meanwhile.
- **Practice 10:** ten random questions without a timer.
- **Submit answer:** shows at once why the right answer is right and why the others are wrong, with links to the official
  pages where you can study the topic. If no page explains it, the link opens the official exam guide.
- **Real weights:** every mock gives each domain its share from the official exam guide.
- **Finish exam:** opens the results with every answer explained. **Main menu** takes you back.
- **Points:** a question is worth 1 point. When it asks for two answers, each right one earns 0.5. The official guides do
  not say how the real exam scores a half-right answer.
- **Score:** a mock gets a score from 100 to 1,000 and passes at 720, as in the official guides. Each question is worth its
  domain's official weight divided by the number of questions in that domain. Anthropic does not publish how it converts
  answers to a score; here each weighted percent is 10 points, so the real score can differ.
- **Statistics:** previous mock results, in general and for each certification, with your weakest sections first. Passed
  means 720 or more. Practice is not counted, and neither is a mock finished without any answer or
  with **Finish without statistics**. **Remove** deletes one previous result.

Each start draws new random questions. Four full mocks of an exam in a row never share a question; after that, the ones
you saw least come first. Practice takes from the same bank, so it uses questions up too.

Seen questions and results are kept only in this browser. Clearing its site data deletes both. They belong to the address
`http://localhost:5173`, so the app always uses that port and stops with an error if it is taken.

You can reload or close the page during an exam and continue later. The mock exam clock keeps running
meanwhile, unless you press **Pause** first.

## Questions

All questions are original and based on the public exam guides. They are not real exam questions.

They are in `src/data/<exam>/<section>.json`; a file named `<section>-2.json` adds to the same section. Mark each right
option with `"correct": true` and give every option a `why`. Then run `npm test`, which checks the counts and the format.

To add an exam, copy `src/data/developer.js`, change its details and domains, put the JSON files in a folder and add the
exam to `src/data/index.js`.
