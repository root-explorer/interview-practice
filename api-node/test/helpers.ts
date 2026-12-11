import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dbDir = join(repoRoot, 'db');

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://lab:lab@localhost:5432/lab_test';

export function testPool() {
  return new pg.Pool({ connectionString: TEST_DATABASE_URL, max: 5 });
}

/** Wipes the public schema, runs all migrations in order, then the seed. */
export async function resetDatabase(db: pg.Pool) {
  const migrations = readdirSync(join(dbDir, 'migrations'))
    .filter((f) => f.endsWith('.sql'))
    .sort();
  const client = await db.connect();
  try {
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    for (const file of migrations) {
      await client.query(readFileSync(join(dbDir, 'migrations', file), 'utf8'));
    }
    await client.query(readFileSync(join(dbDir, 'seed.sql'), 'utf8'));
  } finally {
    client.release();
  }
}
