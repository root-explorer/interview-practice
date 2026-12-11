// Level 1, part 2: SQL katas. Write one SELECT in each file under db/katas/level-01/.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { repoRoot, resetDatabase, testPool } from '../helpers.js';

const pool = testPool();
beforeAll(() => resetDatabase(pool));
afterAll(() => pool.end());

const dir = join(repoRoot, 'db', 'katas', 'level-01');
const files = readdirSync(dir).filter((f) => f.endsWith('.sql'));

function sqlFor(prefix: string) {
  const file = files.find((f) => f.startsWith(prefix));
  if (!file) throw new Error(`missing kata file ${prefix}_*.sql`);
  const sql = readFileSync(join(dir, file), 'utf8');
  const withoutComments = sql.replace(/--.*$/gm, '').trim();
  if (!withoutComments) throw new Error(`${file}: not attempted yet`);
  return sql;
}

// Dates come back from pg as JS Date objects; compare them as ISO strings.
function normalize(rows: Record<string, unknown>[]) {
  return rows.map((r) =>
    Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])),
  );
}

async function run(prefix: string) {
  const { rows, fields } = await pool.query(sqlFor(prefix));
  return { rows: normalize(rows), columns: fields.map((f) => f.name) };
}

const cases: { id: string; columns: string[]; rows: unknown[][] }[] = [
  { id: 'q01', columns: ['name', 'capacity'], rows: [['Court One', 4], ['Studio Loft', 12]] },
  {
    id: 'q02',
    columns: ['venue_name', 'starts_at'],
    rows: [
      ['Green Pitch', '2027-01-10T01:30:00.000Z'],
      ['Court One', '2027-01-10T03:30:00.000Z'],
      ['Court One', '2027-01-10T04:30:00.000Z'],
      ['Quiet Pod', '2027-01-10T08:30:00.000Z'],
      ['Quiet Pod', '2027-01-10T09:30:00.000Z'],
      ['Green Pitch', '2027-01-10T11:30:00.000Z'],
      ['Studio Loft', '2027-01-10T12:30:00.000Z'],
    ],
  },
  {
    id: 'q03',
    columns: ['name', 'slot_count'],
    rows: [['Court One', 3], ['Green Pitch', 2], ['Quiet Pod', 2], ['Studio Loft', 2], ['Rooftop Room', 1], ['Old Library', 0]],
  },
  {
    id: 'q04',
    columns: ['slot_id', 'venue_name', 'booked', 'seats_left'],
    rows: [
      ['1', 'Court One', 4, 0],
      ['2', 'Court One', 1, 3],
      ['3', 'Court One', 0, 4],
      ['4', 'Studio Loft', 8, 4],
      ['5', 'Studio Loft', 0, 12],
      ['6', 'Green Pitch', 20, 2],
      ['7', 'Green Pitch', 4, 18],
      ['8', 'Rooftop Room', 8, 0],
      ['9', 'Quiet Pod', 2, 0],
      ['10', 'Quiet Pod', 0, 2],
    ],
  },
  { id: 'q05', columns: ['slot_id'], rows: [['1'], ['8'], ['9']] },
  { id: 'q06', columns: ['city', 'total_capacity', 'venues'], rows: [['Pune', 32, 2], ['Bengaluru', 30, 2]] },
  {
    id: 'q07',
    columns: ['customer_email', 'venue_count'],
    rows: [['ravi@example.com', 3], ['asha@example.com', 2], ['kabir@example.com', 2], ['meera@example.com', 2]],
  },
  {
    id: 'q08',
    columns: ['city', 'venue_name', 'booked_seats'],
    rows: [['Bengaluru', 'Green Pitch', 24], ['Hyderabad', 'Studio Loft', 8], ['Pune', 'Quiet Pod', 2]],
  },
];

// Note: bigint ids (slot_id) come back as strings from node-postgres. That is expected here;
// QUESTIONS.md asks you why.
describe('level 1 SQL katas', () => {
  for (const c of cases) {
    it(c.id, async () => {
      const { rows, columns } = await run(c.id);
      expect(columns).toEqual(c.columns);
      expect(rows.map((r) => c.columns.map((k) => r[k]))).toEqual(c.rows);
    });
  }
});
