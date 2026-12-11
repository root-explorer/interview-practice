// Level 1, part 1: the schema. Make these pass by writing db/migrations/001_init.sql.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type pg from 'pg';
import { resetDatabase, testPool } from '../helpers.js';

const pool = testPool();
let client: pg.PoolClient;

beforeAll(async () => {
  await resetDatabase(pool); // fails here if your migration or the seed does not load
});
afterAll(() => pool.end());

// Every test runs inside a transaction that is rolled back, so tests can't affect each other.
beforeEach(async () => {
  client = await pool.connect();
  await client.query('BEGIN');
});
afterEach(async () => {
  await client.query('ROLLBACK');
  client.release();
});

async function pgErrorCode(sql: string, params: unknown[] = []): Promise<string | undefined> {
  await client.query('SAVEPOINT t');
  try {
    await client.query(sql, params);
    return undefined;
  } catch (e) {
    return (e as { code?: string }).code;
  } finally {
    await client.query('ROLLBACK TO SAVEPOINT t');
  }
}

async function columns(table: string) {
  const { rows } = await client.query(
    `SELECT column_name, data_type, is_nullable, is_identity
       FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  return Object.fromEntries(rows.map((r) => [r.column_name, r]));
}

// Postgres error codes you will meet: 23502 not_null, 23503 foreign_key, 23505 unique, 23514 check.
const NOT_NULL = '23502';
const FOREIGN_KEY = '23503';
const UNIQUE = '23505';
const CHECK = '23514';

describe('table shapes', () => {
  it('venues has the right columns and types', async () => {
    const c = await columns('venues');
    expect(c.id).toMatchObject({ data_type: 'bigint', is_identity: 'YES' });
    expect(c.name).toMatchObject({ data_type: 'text', is_nullable: 'NO' });
    expect(c.city).toMatchObject({ data_type: 'text', is_nullable: 'NO' });
    expect(c.capacity).toMatchObject({ data_type: 'integer', is_nullable: 'NO' });
    expect(c.created_at).toMatchObject({ data_type: 'timestamp with time zone', is_nullable: 'NO' });
  });

  it('slots has the right columns and types', async () => {
    const c = await columns('slots');
    expect(c.id).toMatchObject({ data_type: 'bigint', is_identity: 'YES' });
    expect(c.venue_id).toMatchObject({ data_type: 'bigint', is_nullable: 'NO' });
    expect(c.starts_at).toMatchObject({ data_type: 'timestamp with time zone', is_nullable: 'NO' });
    expect(c.ends_at).toMatchObject({ data_type: 'timestamp with time zone', is_nullable: 'NO' });
  });

  it('bookings has the right columns and types', async () => {
    const c = await columns('bookings');
    expect(c.id).toMatchObject({ data_type: 'bigint', is_identity: 'YES' });
    expect(c.slot_id).toMatchObject({ data_type: 'bigint', is_nullable: 'NO' });
    expect(c.customer_name).toMatchObject({ data_type: 'text', is_nullable: 'NO' });
    expect(c.customer_email).toMatchObject({ data_type: 'text', is_nullable: 'NO' });
    expect(c.seats).toMatchObject({ data_type: 'integer', is_nullable: 'NO' });
    expect(c.created_at).toMatchObject({ data_type: 'timestamp with time zone', is_nullable: 'NO' });
  });

  it('seed loaded', async () => {
    const { rows } = await client.query(
      `SELECT (SELECT count(*) FROM venues)::int AS v, (SELECT count(*) FROM slots)::int AS s, (SELECT count(*) FROM bookings)::int AS b`,
    );
    expect(rows[0]).toEqual({ v: 6, s: 10, b: 11 });
  });
});

describe('venues rules', () => {
  it('ids and created_at are filled in by the database', async () => {
    const { rows } = await client.query(
      `INSERT INTO venues (name, city, capacity) VALUES ('New', 'Pune', 5) RETURNING id, created_at`,
    );
    expect(Number(rows[0].id)).toBeGreaterThan(6);
    expect(rows[0].created_at).toBeInstanceOf(Date);
  });
  it('rejects a manual id (identity is GENERATED ALWAYS)', async () => {
    expect(await pgErrorCode(`INSERT INTO venues (id, name, city, capacity) VALUES (99, 'X', 'Pune', 5)`)).toBe('428C9');
  });
  it('name, city and capacity are required', async () => {
    expect(await pgErrorCode(`INSERT INTO venues (city, capacity) VALUES ('Pune', 5)`)).toBe(NOT_NULL);
    expect(await pgErrorCode(`INSERT INTO venues (name, capacity) VALUES ('X', 5)`)).toBe(NOT_NULL);
    expect(await pgErrorCode(`INSERT INTO venues (name, city) VALUES ('X', 'Pune')`)).toBe(NOT_NULL);
  });
  it('name is 1 to 100 characters', async () => {
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('', 'Pune', 5)`)).toBe(CHECK);
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ($1, 'Pune', 5)`, ['x'.repeat(101)])).toBe(CHECK);
  });
  it('capacity is 1 to 1000', async () => {
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('X', 'Pune', 0)`)).toBe(CHECK);
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('X', 'Pune', 1001)`)).toBe(CHECK);
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('X', 'Pune', 1000)`)).toBeUndefined();
  });
  it('the same name can exist in two cities, but not twice in one city', async () => {
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('Court One', 'Pune', 5)`)).toBeUndefined();
    expect(await pgErrorCode(`INSERT INTO venues (name, city, capacity) VALUES ('Court One', 'Hyderabad', 5)`)).toBe(UNIQUE);
  });
});

describe('slots rules', () => {
  it('must belong to a real venue', async () => {
    expect(await pgErrorCode(`INSERT INTO slots (venue_id, starts_at, ends_at) VALUES (999, now(), now() + interval '1 hour')`)).toBe(FOREIGN_KEY);
  });
  it('must end after it starts', async () => {
    expect(await pgErrorCode(`INSERT INTO slots (venue_id, starts_at, ends_at) VALUES (1, now(), now())`)).toBe(CHECK);
  });
  it('a venue cannot have two slots starting at the same time', async () => {
    expect(
      await pgErrorCode(`INSERT INTO slots (venue_id, starts_at, ends_at) VALUES (1, '2027-01-10 09:00+05:30', '2027-01-10 09:30+05:30')`),
    ).toBe(UNIQUE);
  });
  it('deleting a venue deletes its slots (when nobody has booked them)', async () => {
    await client.query(`DELETE FROM bookings WHERE slot_id IN (SELECT id FROM slots WHERE venue_id = 5)`);
    await client.query(`DELETE FROM venues WHERE id = 5`);
    const { rows } = await client.query(`SELECT count(*)::int AS n FROM slots WHERE venue_id = 5`);
    expect(rows[0].n).toBe(0);
  });
});

describe('bookings rules', () => {
  it('must belong to a real slot', async () => {
    expect(await pgErrorCode(`INSERT INTO bookings (slot_id, customer_name, customer_email) VALUES (999, 'A', 'a@b.co')`)).toBe(FOREIGN_KEY);
  });
  it('seats defaults to 1 and must be 1 to 10', async () => {
    const { rows } = await client.query(
      `INSERT INTO bookings (slot_id, customer_name, customer_email) VALUES (3, 'A', 'a@b.co') RETURNING seats`,
    );
    expect(rows[0].seats).toBe(1);
    expect(await pgErrorCode(`INSERT INTO bookings (slot_id, customer_name, customer_email, seats) VALUES (3, 'A', 'a@b.co', 0)`)).toBe(CHECK);
    expect(await pgErrorCode(`INSERT INTO bookings (slot_id, customer_name, customer_email, seats) VALUES (3, 'A', 'a@b.co', 11)`)).toBe(CHECK);
  });
  it('email must at least look like x@y', async () => {
    expect(await pgErrorCode(`INSERT INTO bookings (slot_id, customer_name, customer_email) VALUES (3, 'A', 'nope')`)).toBe(CHECK);
    expect(await pgErrorCode(`INSERT INTO bookings (slot_id, customer_name, customer_email) VALUES (3, 'A', '@b.co')`)).toBe(CHECK);
  });
  it('a slot that has bookings cannot be deleted', async () => {
    expect(await pgErrorCode(`DELETE FROM slots WHERE id = 1`)).toBe(FOREIGN_KEY);
    expect(await pgErrorCode(`DELETE FROM slots WHERE id = 3`)).toBeUndefined();
  });
  it('so a venue whose slots have bookings cannot be deleted either', async () => {
    expect(await pgErrorCode(`DELETE FROM venues WHERE id = 1`)).toBe(FOREIGN_KEY);
  });
});

describe('indexes', () => {
  it('bookings.slot_id has an index (Postgres does not add one for foreign keys)', async () => {
    const { rows } = await client.query(
      `SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'bookings'`,
    );
    expect(rows.some((r) => /\(slot_id\)/.test(r.indexdef))).toBe(true);
  });
});
