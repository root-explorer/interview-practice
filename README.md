# interview-practice

Eight levels to take **React, Node.js, Python and PostgreSQL** from "I've used it" to "I can defend it in an interview".
One project the whole way: a **booking app** (venues, time slots, bookings). It starts as plain CRUD and each level adds a harder, real problem.

| Level | Week | Topic | What gets hard |
|---|---|---|---|
| 1 | 1 | Basics | Schema and constraints, joins and aggregates, a clean Node API, React data fetching |
| 2 | 2 | Python on-ramp | Same API in FastAPI: types, Pydantic, psycopg; React routing |
| 3 | 3 | Auth + data modeling | JWT and roles, normalization, indexes, reading EXPLAIN; custom hooks |
| 4 | 4 | Concurrency | Double booking: transactions, isolation levels, row locks, idempotency keys; event loop vs asyncio |
| 5 | 5 | Scale reads | Keyset pagination, full-text search, query tuning; React memo, virtualization, Suspense |
| 6 | 6 | Jobs + realtime | Python worker on a Postgres queue (SKIP LOCKED), LISTEN/NOTIFY, live updates over SSE |
| 7 | 7 | Advanced SQL | Window functions, CTEs, recursive queries, materialized views for an analytics dashboard |
| 8 | 8 | Production | Tests, Docker Compose, CI, load testing, and a system design write-up of the whole app |

Plus 2 to 3 short Angular/TS drills each week in `drills/angular-ts/`.

## Layout
```
db/migrations/      your SQL schema, one file per level
db/seed.sql         test data (given, don't edit)
db/katas/level-NN/  SQL katas, one SELECT per file
api-node/           Express 5 + TypeScript + pg (raw SQL)
api-python/         FastAPI, from level 2
web/                React 19 + TypeScript + Vite
levels/NN-*/        SPEC.md (what to build) and QUESTIONS.md (explain it)
drills/angular-ts/  weekly Angular/TS drills
PROGRESS.md         scores, redo tasks, status per level
```

## Setup (once)
```bash
cp .env.example .env
docker compose up -d db     # Postgres 16 on :5432 (creates lab and lab_test databases)
npm install
```

## Daily loop
```bash
npm run test:db       # schema tests
npm run test:katas    # SQL katas
npm run test:api      # Node API tests
npm run test:web      # React tests
npm test              # everything
```
Run the real app: `npm run db:reset && npm run dev:api`, then `npm run dev:web` in a second terminal and open http://localhost:5173.

## How a level works
1. Branch: `git checkout -b level-01`.
2. Read `levels/NN-*/SPEC.md`. The tests are already written and failing. Make them pass.
3. Answer `QUESTIONS.md` in your own words, and the week's Angular/TS drills.
4. Open a PR to `main`. CI runs everything.
5. Claude reviews it like a staff engineer: code comments, a score out of 5 per answer, follow-up questions, and redo tasks in `PROGRESS.md`.
6. A level is done when tests are green, the answers average 4/5 or more, and the redo tasks are closed. Then the next level unlocks.

Rule: write the code yourself. Ask for hints, not solutions.
