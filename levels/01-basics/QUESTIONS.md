# Level 1: explain it

Answer under each question in your own words, 3 to 8 lines. Code snippets welcome.
Write it as you'd say it in an interview. Claude scores each answer out of 5 in the PR review and follows up on anything under 4.

Scoring: 5 = correct, precise, names the trade-off. 4 = correct, small gaps. 3 = right idea, vague. 2 or less = wrong or memorized words.

## Postgres
1. Why `bigint GENERATED ALWAYS AS IDENTITY` instead of `serial`? What does `ALWAYS` protect you from, and what did the seed have to do because of it?
2. `timestamp` vs `timestamptz`: what does Postgres actually store for each? Why did kata q02 and the `?date=` filter need a time zone?
3. Postgres creates an index for a primary key and a unique constraint, but not for a foreign key. Which queries in this app get slow without `bookings(slot_id)`, and what else (besides SELECTs) gets slow?
4. `COUNT(*)` vs `COUNT(s.id)` after a LEFT JOIN. Why did q03 need one and not the other?
5. `WHERE` vs `HAVING`: which rows does each one see? Could q05 be written without `HAVING`?
6. `ON DELETE CASCADE` on slots but `RESTRICT` on bookings. Why that choice for a booking system? What would go wrong the other way round?
7. q08: explain your DISTINCT ON version and your window-function version. Which would you ship and why?

## Node
8. Why does `pg` return `bigint` columns as strings? What are your options, and which did you pick?
9. What exactly makes `"... WHERE city = '" + city + "'"` injectable, and why does `$1` fix it? (Where does the value travel?)
10. `Pool` vs `Client` in node-postgres. What happens if you `pool.connect()` and forget `release()`?
11. Express 5 vs Express 4 for `async` route handlers: what happens to a rejected promise in each? How does your error handler get it?
12. Your duplicate-venue check: why map the unique-violation error instead of doing a `SELECT` first? Then look at your booking capacity check. Describe a sequence of two requests that books more seats than the venue has. (You'll fix it in level 4; just describe it now.)

## React
13. Why does the venue list need state at all? What breaks if you keep `venues` in a plain `let` variable inside the component?
14. Walk through the stale-response bug in VenueList: which requests are in flight, in what order they resolve, and how your fix stops it. Name one other way to fix it.
15. Your `useEffect` dependency arrays: what would happen with `[]` in VenueDetail? With no array at all?
16. React 19 `StrictMode` runs your effects twice in development. Why does React do that, and why didn't it break your fetching code?
17. Why is `key={v.id}` better than `key={index}` in a list that can be filtered?

## Angular contrast (you know this side; connect it)
18. Compare your VenueList fetch-on-filter to how you'd write it in Angular with RxJS (`switchMap`) or Signals. Which bug does `switchMap` solve for you that you solved by hand in React?
