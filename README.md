# clari

[![CI](https://github.com/tjrhodes/clari/actions/workflows/ci.yml/badge.svg)](https://github.com/tjrhodes/clari/actions/workflows/ci.yml)

**Understand letters from Italian public offices.** Photograph a letter
from the Agenzia delle Entrate, INPS, the comune or the ASL, and clari
explains what it is, what it wants, by when, what happens if you ignore
it, and drafts a reply when one makes sense. In English or Italian.

Deadlines go straight into Google Calendar (or any calendar, as an .ics
file), with reminders a week and a day before. On a phone, the camera
opens with a page outline to line the letter up in.

Live at [clari.tomrhodes.it](https://clari.tomrhodes.it). A portfolio
piece by [Tom Rhodes](https://tomrhodes.it).

clari explains letters; it is not legal or tax advice.

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · React 19 ·
Tailwind CSS 4 · MongoDB · Better Auth (Google sign-in) · Claude API
(Sonnet 5.5 reads, Haiku 5.5 translates) · Google Calendar API · Zod ·
GSAP · Vitest · GitHub Actions · nginx + PM2 on an OVH VPS.

## How a letter is read

1. **In the browser**, phone photos are shrunk to 1,568 px on the long
   edge before upload: readable for Claude, light on mobile data, and
   fewer image tokens to pay for.
2. **On the server**, the pages go to Claude with a system prompt and an
   **output schema**. Claude answers in that exact JSON shape: sender,
   kind of document, dates, amounts, what to do, what happens if
   ignored, priority, a draft reply, and anything it couldn't read.
3. **The answer streams to the browser as it is written** (one JSON
   event per line). The page parses the half-written JSON as it grows,
   so the explanation fills in live, then opens as a saved letter.
4. **Deadlines are worked out in code**, not by the model (see below),
   and the reading is saved with its cost and the prompt version.

## Decisions worth explaining

**One schema, three jobs.** A single Zod schema
(`src/lib/letter/letter-reading.ts`) is the structured-output format sent
to Claude, the check on Claude's answer, and the TypeScript type the app
uses. Its field descriptions double as instructions. The eval file's
format is built from it too, so an expected answer can only ever be a
value Claude is allowed to give.

**Dates are code's job.** Language models are good at reading "entro 60
giorni dalla notifica" and unreliable at counting 60 days across a
holiday. So Claude reports the *rule* (start date, days or months, court
deadline or not, August court break or not) and `src/lib/dates/` computes
the date: start day not counted, same day number for months, working days,
national holidays including Easter Monday and 4 October from 2026, the
August court break, and moving a deadline off a day off. Unit tests check
it against dates worked out by hand, and each date shows how it was
counted.

**An eval set of real letters.** 18 real documents (fines, INPS decisions,
employment-centre certificates, medical reports, a school circular,
forms) with hand-written expected answers. `npm run evals` reads them all,
scores every reading check by check, and saves a report named after the
**prompt version**: a hash of the instructions, schema and model, so
every result says exactly which engine produced it. Tuning took the
prompt from 13/18 to 18/18. Along the way the scores showed whether each
failure was the engine (it didn't know today's date; it treated every
amount as money owed) or the expected answer being too strict (a
sensible draft reply nobody had asked for). The letters hold personal
data, so they and their results live outside the repo.

**Translate the words, never the facts.** A letter is read once, in the
reader's language. Switching language later sends only the words
(summary, actions, labels) to Haiku, which costs a fraction of a cent;
the dates, amounts and quotes from the letter are kept from the original
reading, so a translation can't change a deadline. Each translation is
saved, so it's paid for once.

**A persona with limits.** Claude works *like* an experienced advisor at a
CAF or patronato: calm, practical, specific about next steps. It is told
it is not one and must never say it is, and high-priority letters are
sent to real professionals.

**Privacy by default.** Photos are read and not kept unless the reader
switches that on. Any letter, or the whole account with everything in it,
can be deleted at once. The admin page shows costs and timings only,
never anyone's letters.

**Page transitions in the App Router.** Next swaps pages itself, so an
exit animation can't hold it back. Instead, a "ghost" copy of the old
page is laid over the screen just before the swap, and a GSAP wave from
the click (or the cursor, for back and forward) wipes it away. It's the
same idea as the hand-built router on tomrhodes.it, rebuilt for React.

**Small things that mattered.**
- Better Auth rather than Auth.js, whose v5 never left beta.
- The MongoDB client opens a fresh connection if the first attempt
  failed, which the driver otherwise never retries.
- nginx is told not to buffer the reading, so it still streams through
  the proxy.
- Colours and fonts are synced from the tomrhodes.it source by a script,
  so the site stays the one source of truth for the look.

## Cost

About **$0.03 per letter** (two pages, Sonnet 5.5), logged for every
reading and shown on `/en/admin`. A full eval run of 18 documents costs
about $0.60.

## Running it locally

1. `npm install`
2. Start MongoDB: `docker compose up -d` (or the `docker run` line in
   `docker-compose.yml`'s comments).
3. Copy `.env.example` to `.env.local` and fill it in.
4. `npm run dev`, then open http://localhost:3000.

Other commands: `npm test` (unit tests), `npm run evals -- <cases.json>
<letters folder> <results folder>`, `npm run score-saved`,
`npm run sync-site-look`. Deploying: `deploy/DEPLOY.md`.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/lib/letter/` | Reading a letter: schema, prompt, models and prices, prompt version |
| `src/lib/dates/` | The Italian calendar and deadline arithmetic, with tests |
| `src/lib/letters/` | Saving letters and photos, streaming a reading |
| `src/lib/evals/` | Eval file format, scorer and report (no network) |
| `src/lib/motion/` | The ghost page transition |
| `src/app/[lang]/` | Pages, in English and Italian |
| `src/app/api/` | Server routes; the only place API keys are used |
| `scripts/` | Evals, reading a folder of letters, syncing the site's look |
| `deploy/` | nginx, PM2 and the deploy script |

## How it was built

I built clari with Claude (Anthropic's AI) as a pair programmer: I set
the direction, the decisions and the code style, and reviewed and tested
everything; commits where Claude wrote code say so in a `Co-Authored-By`
line. The house rules it worked to are in
[`CLAUDE.md`](CLAUDE.md): short methods, one source of truth for every
value, names that read like sentences.

## Next

A daily cap for the open demo, an optional calendar of its own for
clari's deadlines, and a design pass.

## Licence

[MIT](LICENSE).
