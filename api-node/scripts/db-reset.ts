// Drops everything in the database, then runs every migration in db/migrations (in name order) and db/seed.sql.
// Usage: npm run db:reset           (uses DATABASE_URL)
import { createPool } from '../src/db.js';
import { resetDatabase } from '../test/helpers.js';

const db = createPool();
await resetDatabase(db);
await db.end();
console.log('database reset: migrations + seed applied');
