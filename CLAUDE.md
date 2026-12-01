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

- `src/app/[lang]/`: the pages, under /en and /it (`src/proxy.ts` adds the
  language to bare addresses). Words come from `src/lib/i18n/dictionaries/`.
- `src/app/api/`: server routes. API keys are only ever used here.
- `src/lib/letter/`: reading a letter with Claude (schema, prompt, models
  and prices, the Claude call).
- `src/lib/letters/`: saving letters (MongoDB) and streaming a reading.
- `src/lib/auth/`: Google sign-in (Better Auth).
- `src/lib/evals/`: the eval set's schema, scorer and report (no network).
- `src/lib/motion/`: page transitions (the ghost and its wave).
- `src/styles/site-look.css`: GENERATED from tomrhodes.it by
  `npm run sync-site-look`. Change the site, not this file.
- `scripts/`: `read-letters`, `evals`, `score-saved`, `sync-site-look`.

Pages read data inside `<Suspense>` (Cache Components is on).
Any change to the prompt or schema: run the evals before committing.

## Real letters stay out of the repo

Real documents, their readings, the eval cases and eval results hold personal
data. They live outside this repo (in `project-work/clari-letters/`). Only
blacked-out sample letters may ever be committed.
