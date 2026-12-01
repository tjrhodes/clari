# clari

clari explains letters from Italian public offices. Photograph a letter
(or upload a PDF) and Claude reads it: who sent it, what it wants, by
when, what happens if you ignore it, and a draft reply when one makes
sense. In English or Italian.

Built with Next.js (App Router) and TypeScript, MongoDB, Better Auth
(Google sign-in) and the Claude API. A portfolio piece by
[Tom Rhodes](https://tomrhodes.it).

## Running it locally

1. `npm install`
2. `docker compose up -d` starts MongoDB on 127.0.0.1:27017.
3. Copy `.env.example` to `.env.local` and fill it in (Claude API key,
   Better Auth secret, Google OAuth client).
4. `npm run dev`, then open http://localhost:3000.

## How it's put together

- `src/lib/letter/`: reading a letter with Claude. One Zod schema
  (`letter-reading.ts`) is the answer format Claude must follow, the check
  on its answer, and the TypeScript type the app uses.
- `src/app/api/letters/`: the reading is streamed to the browser as it is
  written, then saved.
- `src/lib/evals/` and `scripts/run-evals.ts`: an eval set of real letters
  with expected answers. Every prompt change is scored against it.
- `src/lib/motion/`: the page-change wave (a "ghost" of the old page is
  wiped away with GSAP), the same idea as on tomrhodes.it.
- `npm run sync-site-look` copies colours and fonts from the tomrhodes.it
  site, which stays the single source of truth for the look.

clari explains letters; it is not legal or tax advice.
