import express, { type ErrorRequestHandler } from 'express';
import type { Db } from './db.js';
import { venuesRouter } from './routes/venues.js';
import { bookingsRouter } from './routes/bookings.js';

/**
 * Builds the Express app. The pool is passed in (not imported) so tests can
 * give it a pool pointed at the test database. Keep it that way.
 */
export function createApp(db: Db) {
  const app = express();
  app.use(express.json());

  // Example route, done for you. Read it, then write the rest in the same style.
  app.get('/health', async (_req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok', db: 'ok' });
  });

  app.use('/venues', venuesRouter(db));
  app.use('/bookings', bookingsRouter(db));

  // TODO (spec 3.4): unknown routes must return 404 JSON { error: 'not found' }.

  // TODO (spec 3.4): one error handler for the whole app.
  //  - malformed JSON body          -> 400 { error: 'invalid json' }
  //  - anything unexpected          -> 500 { error: 'internal error' } (log the real error, never send it)
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  };
  app.use(errorHandler);

  return app;
}
