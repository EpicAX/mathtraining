# Math Training Lab

A responsive math practice website with two ways to train: live multiple-choice
questions and fast local arithmetic drills. Keep answering to build a streak,
track accuracy, and beat your best score.

## Development

```bash
npm install
npm run dev
```

Node.js 20.19+ or Node.js 22 is required.

Create a production build or run the checks with:

```bash
npm run build
npm run lint
npm run test
```

## Where problems come from

- **Online problems** are fetched from Open Trivia DB's category 19
  (Science: Mathematics) endpoint. The app decodes the returned HTML entities,
  shuffles choices, and handles rate limits with one retry.
- **Arithmetic drill** problems are generated locally in the browser across
  addition, subtraction, multiplication, and exact integer division. Easy,
  medium, and hard difficulties adjust the operand ranges.

There is no backend and no API key. If Open Trivia DB is unavailable, the app
shows the error and offers a one-click switch to the local arithmetic drill.
Your best streak is stored in local storage on the current device.
