import { Router } from 'express';
import type { Db } from '../db.js';

// Spec: levels/01-basics/SPEC.md, section 3.
export function bookingsRouter(db: Db) {
  const router = Router();

  // TODO: POST   /bookings
  // TODO: GET    /bookings/:id
  // TODO: DELETE /bookings/:id

  router.all('/{*rest}', (_req, res) => {
    void db;
    res.status(501).json({ error: 'not implemented yet' });
  });

  return router;
}
