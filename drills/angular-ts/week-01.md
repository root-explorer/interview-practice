# Angular / TS drills: week 1

Short, about 20 minutes each. Answer in this file, code in fenced blocks. No tooling needed.

## Drill 1: types (TypeScript)
Write a type `ApiResult<T>` that is either `{ ok: true; data: T }` or `{ ok: false; status: number; error: string }`,
and a function `unwrap<T>(r: ApiResult<T>): T` that throws on errors. Then:
- Why does narrowing on `r.ok` work here? What's the name of this pattern?
- Rewrite `getVenues` from this week's `api.ts` to return `ApiResult<Venue[]>` instead of throwing. Which style would you pick for a team, and why?

## Drill 2: RxJS
Write the Angular service method `searchVenues(city$: Observable<string>): Observable<Venue[]>` with debounce, distinct values and cancellation of old requests.
- Explain `switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap`. Which one fits the **Book** button, and why?

## Drill 3: Signals
Turn this week's `BookingForm` state (name, email, seats, errors, saving) into Angular Signals.
- Which values are `signal`, which are `computed`? Is there any `effect` you actually need? Why are effects for writing to other signals discouraged?
