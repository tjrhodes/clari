# clari: how code is written here

clari explains letters from Italian public bodies. It is built with Next.js
(App Router) and TypeScript. See `AGENTS.md` for notes on this Next.js version:
read the docs in `node_modules/next/dist/docs/` before using an API.

## Code rules (from Tom)

- Every function or method is **15 lines at most**.
- **DRY above all**: no repetition anywhere, always **one source of truth**
  (one schema, one config file, one place for each number).
- Names tell the story of what is happening and why.
- Code reads almost like natural language, as if explaining it to a child.
  Comment generously: what each file, function and tricky line is for.

## Git

- Commit small changes straight to `main`.
- Use a branch only for bigger or riskier work that might be thrown away.

## Where things live

- `src/lib/letter/` — everything about reading a letter with Claude
  (schema, prompt, models and prices, the Claude call).
- `src/lib/images/` — preparing photos in the browser before upload.
- `src/lib/motion/` — page transitions (the ghost and its wave).
- `src/app/api/` — server routes. API keys are only ever used here.
- `src/lib/evals/` — the eval set's schema, scorer and report (pure code, no network).
- `scripts/` — command-line tools: `read-letters` (read a folder of documents),
  `evals` (read and score the eval set), `score-saved` (re-score saved readings).
- `src/app/spike/` — milestone 1 experiments.

## Real letters stay out of the repo

Real documents, their readings, the eval cases and eval results hold personal
data. They live outside this repo (in `project-work/clari-letters/`). Only
blacked-out sample letters may ever be committed.
