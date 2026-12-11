import { Router } from 'express';
import type { Db } from '../db.js';

// Spec: levels/01-basics/SPEC.md, section 3.
export function venuesRouter(db: Db) {
  const router = Router();

  // TODO: GET  /venues            (optional ?city=, case-insensitive)
  // TODO: GET  /venues/:id
  // TODO: POST /venues
  // TODO: GET  /venues/:id/slots  (optional ?date=YYYY-MM-DD, India time)

  router.all('/{*rest}', (_req, res) => {
    void db;
    res.status(501).json({ error: 'not implemented yet' });
  });

  return router;
}
