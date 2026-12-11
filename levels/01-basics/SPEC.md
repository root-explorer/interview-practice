# Level 1: Basics (week 1)

**Goal:** a booking app that works end to end, built the plain way. No ORM, no form library, no state library.
You should be able to explain every line.

**Time:** about 1.5 to 2 hours a day for 7 days.

| Day | Work | Command that should go green |
|---|---|---|
| 1 | Section 1: schema | `npm run test:db` |
| 2 | Section 2: SQL katas q01 to q05 | `npm run test:katas` |
| 3 | Katas q06 to q08, then API: venues | `npm run test:katas`, part of `npm run test:api` |
| 4 | API: slots, bookings, errors | `npm run test:api` |
| 5 | React: api.ts, VenueList | `npm run test:web` |
| 6 | React: VenueDetail, BookingForm; click through the real app | `npm run test:web` |
| 7 | QUESTIONS.md, Angular/TS drills, open the PR | all of `npm test` |

**Rules**
- Write the code yourself. Read the official docs: postgresql.org/docs, node-postgres.com, expressjs.com, react.dev.
- Ask Claude for hints or concepts, not for solutions. Claude reviews the PR.
- Don't edit the tests or `db/seed.sql`. If you think a test is wrong, say so in the PR.

---

## 1. Schema: `db/migrations/001_init.sql`

**venues**
- `id` bigint, identity (GENERATED ALWAYS), primary key
- `name` text, required, 1 to 100 characters
- `city` text, required
- `capacity` integer, required, 1 to 1000
- `created_at` timestamptz, required, defaults to now
- A name is unique within a city. The same name in two cities is fine.

**slots**
- `id` bigint identity primary key
- `venue_id` bigint, required, references venues. Deleting a venue deletes its slots.
- `starts_at`, `ends_at` timestamptz, required, and `ends_at` must be after `starts_at`
- A venue can't have two slots starting at the same moment.

**bookings**
- `id` bigint identity primary key
- `slot_id` bigint, required, references slots. A slot that has bookings can't be deleted.
- `customer_name` text, required, 1 to 100 characters
- `customer_email` text, required, must look like `x@y` (something before and after `@`)
- `seats` integer, required, defaults to 1, 1 to 10
- `created_at` timestamptz, required, defaults to now
- An index on `bookings(slot_id)`.

Capacity (total seats booked in a slot can't exceed the venue's capacity) is checked by the API this week, not the database. Keep that in mind: it comes back in level 4.

## 2. SQL katas: `db/katas/level-01/*.sql`

Eight files. Each has the question, the exact columns and order. Write one SELECT per file.
q08 is a stretch: solve it twice (DISTINCT ON, then a window function) and keep the one you can explain.
Before each kata, run it in `psql` and look at the rows yourself; don't just chase the test.

## 3. Node API: `api-node/src`

Express 5 + TypeScript + `pg` (node-postgres). Raw SQL only, always with `$1` parameters.
Every response is JSON. Ids are JSON **numbers**. Timestamps are ISO strings in UTC.

**3.1 Venues**
- `GET /venues` returns `[{ id, name, city, capacity }]` sorted by name. Optional `?city=` filter, case-insensitive. `?city` given twice: 400.
- `GET /venues/:id` returns one venue. 400 `{ error: 'invalid id' }` if the id isn't a positive whole number. 404 `{ error: 'venue not found' }`. An id too big for bigint is a 404, not a 500.
- `POST /venues` with `{ name, city, capacity }`: trims text, returns 201 and the venue.
  - Bad input: 400 `{ error: 'validation failed', details: { <field>: <message> } }`, with one entry per bad field.
  - Duplicate name in the city: 409 `{ error: 'venue already exists' }`. Let the database's unique constraint decide, and map its error code.

**3.2 Slots**
- `GET /venues/:id/slots` returns `[{ id, venue_id, starts_at, ends_at, seats_left }]` sorted by `starts_at`.
- Optional `?date=YYYY-MM-DD`: only slots that start on that day **in India time**. An invalid date (including 2027-02-30) is a 400.
- Unknown venue: 404 `{ error: 'venue not found' }`. A venue with no slots: `[]`.

**3.3 Bookings**
- `POST /bookings` with `{ slot_id, customer_name, customer_email, seats? }`
  - `seats` defaults to 1. Email is trimmed and lowercased.
  - Bad input: 400 with `details` (same shape as venues).
  - Unknown slot: 404 `{ error: 'slot not found' }`.
  - Not enough seats: 409 `{ error: 'not enough seats', seats_left: n }`.
  - Success: 201 `{ id, slot_id, customer_name, customer_email, seats, created_at }`.
- `GET /bookings/:id`: 200 or 404.
- `DELETE /bookings/:id`: 204 with an empty body, or 404.

**3.4 App-wide**
- Unknown route: 404 `{ error: 'not found' }`.
- Malformed JSON body: 400 `{ error: 'invalid json' }`.
- Anything unexpected: 500 `{ error: 'internal error' }`. Log the real error, never send it.

## 4. React: `web/src`

Plain React 19 + TypeScript: `useState`, `useEffect`, props. The browser calls `/api/...`; Vite forwards it to the API.

**4.1 `api.ts`:** `getVenues(city?)`, `getSlots(venueId)`, `createBooking(input)`. Non-2xx answers throw `ApiError` with `status` and the parsed `body`. A blank city means no filter. Encode query strings properly.

**4.2 `VenueList`:** loads venues on mount, shows "Loading…", then one button per venue showing name and city. A "Filter by city" input refetches as you type. "No venues found" when empty; `role="alert"` "Could not load venues" on failure. **An older, slower response must never overwrite a newer one.**

**4.3 `VenueDetail`:** loads the venue's slots (again when `venueId` changes). One list item per slot with its start time in India time, "Full" / "1 seat left" / "N seats left", and a Book button (disabled when full) that calls `onBook(slot)`.

**4.4 `BookingForm`:** labelled Name, Email, Seats (starts at 1). Validates on submit: "Name is required", "Enter a valid email", "Only N seats left". While saving, the button is disabled and a second click does nothing. A 409 shows "Only N seat(s) left" from the server with `role="alert"`; anything else shows "Something went wrong". Calls `onBooked(booking)` on success.

## Done means
- `npm test` is green, and CI is green on your PR.
- `QUESTIONS.md` answered in your own words. Average score 4/5 or better after review.
- Redo tasks from the review closed.
