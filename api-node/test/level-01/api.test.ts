// Level 1, part 3: the Node API. Spec: levels/01-basics/SPEC.md, section 3.
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { resetDatabase, testPool } from '../helpers.js';

const pool = testPool();
const app = createApp(pool);
beforeEach(() => resetDatabase(pool)); // fresh seed data for every test
afterAll(() => pool.end());

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

describe('health', () => {
  it('GET /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
  });
});

describe('GET /venues', () => {
  it('lists all venues sorted by name, with numeric ids and only the public fields', async () => {
    const res = await request(app).get('/venues');
    expect(res.status).toBe(200);
    expect(res.body.map((v: { name: string }) => v.name)).toEqual([
      'Court One', 'Green Pitch', 'Old Library', 'Quiet Pod', 'Rooftop Room', 'Studio Loft',
    ]);
    expect(res.body[0]).toEqual({ id: 1, name: 'Court One', city: 'Hyderabad', capacity: 4 });
  });

  it('filters by city, ignoring case', async () => {
    const res = await request(app).get('/venues').query({ city: 'bengaluru' });
    expect(res.status).toBe(200);
    expect(res.body.map((v: { id: number }) => v.id)).toEqual([3, 4]);
  });

  it('returns an empty list for an unknown city', async () => {
    const res = await request(app).get('/venues').query({ city: 'Atlantis' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('is not open to SQL injection', async () => {
    const res = await request(app).get('/venues').query({ city: "x' OR '1'='1" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('rejects ?city given twice (Express turns it into an array)', async () => {
    const res = await request(app).get('/venues?city=Pune&city=Hyderabad');
    expect(res.status).toBe(400);
  });
});

describe('GET /venues/:id', () => {
  it('returns one venue', async () => {
    const res = await request(app).get('/venues/2');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 2, name: 'Studio Loft', city: 'Hyderabad', capacity: 12 });
  });
  it('404 for a venue that does not exist', async () => {
    const res = await request(app).get('/venues/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'venue not found' });
  });
  it.each(['abc', '0', '-1', '1.5', '1e3'])('400 for a bad id: %s', async (id) => {
    const res = await request(app).get(`/venues/${id}`);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'invalid id' });
  });
  it('404 (not 500) for an id too big for bigint', async () => {
    const res = await request(app).get('/venues/99999999999999999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /venues', () => {
  it('creates a venue, trims text, returns 201 with the new row', async () => {
    const res = await request(app).post('/venues').send({ name: '  Hall Seven ', city: 'Pune', capacity: 50 });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 7, name: 'Hall Seven', city: 'Pune', capacity: 50 });
    const again = await request(app).get('/venues/7');
    expect(again.body.name).toBe('Hall Seven');
  });

  it('400 with a message per bad field', async () => {
    const res = await request(app).post('/venues').send({ name: '   ', capacity: 0 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('validation failed');
    expect(Object.keys(res.body.details).sort()).toEqual(['capacity', 'city', 'name']);
  });

  it.each([
    ['capacity as string', { name: 'A', city: 'Pune', capacity: '5' }],
    ['capacity not whole', { name: 'A', city: 'Pune', capacity: 2.5 }],
    ['capacity too big', { name: 'A', city: 'Pune', capacity: 1001 }],
    ['name too long', { name: 'x'.repeat(101), city: 'Pune', capacity: 5 }],
    ['name not a string', { name: 42, city: 'Pune', capacity: 5 }],
  ])('400 for %s', async (_label, body) => {
    const res = await request(app).post('/venues').send(body);
    expect(res.status).toBe(400);
  });

  it('409 for a duplicate name in the same city', async () => {
    const res = await request(app).post('/venues').send({ name: 'Court One', city: 'Hyderabad', capacity: 5 });
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'venue already exists' });
  });

  it('400 for malformed JSON', async () => {
    const res = await request(app).post('/venues').set('Content-Type', 'application/json').send('{"name": ');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'invalid json' });
  });
});

describe('GET /venues/:id/slots', () => {
  it('lists slots for a venue with seats_left, oldest first', async () => {
    const res = await request(app).get('/venues/1/slots');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: 1, venue_id: 1, starts_at: '2027-01-10T03:30:00.000Z', ends_at: '2027-01-10T04:30:00.000Z', seats_left: 0 },
      { id: 2, venue_id: 1, starts_at: '2027-01-10T04:30:00.000Z', ends_at: '2027-01-10T05:30:00.000Z', seats_left: 3 },
      { id: 3, venue_id: 1, starts_at: '2027-01-11T03:30:00.000Z', ends_at: '2027-01-11T04:30:00.000Z', seats_left: 4 },
    ]);
  });
  it('filters by ?date=YYYY-MM-DD, as a day in India time', async () => {
    const res = await request(app).get('/venues/1/slots').query({ date: '2027-01-11' });
    expect(res.body.map((s: { id: number }) => s.id)).toEqual([3]);
  });
  it('a venue with no slots returns []', async () => {
    const res = await request(app).get('/venues/6/slots');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
  it('404 for an unknown venue (not [])', async () => {
    const res = await request(app).get('/venues/999/slots');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'venue not found' });
  });
  it.each(['2027-1-10', '10-01-2027', '2027-02-30', 'today'])('400 for a bad date: %s', async (date) => {
    const res = await request(app).get('/venues/1/slots').query({ date });
    expect(res.status).toBe(400);
  });
});

describe('POST /bookings', () => {
  const ok = { slot_id: 2, customer_name: 'Neha', customer_email: 'neha@example.com', seats: 2 };

  it('books seats and returns 201 with the booking', async () => {
    const res = await request(app).post('/bookings').send(ok);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 12, slot_id: 2, customer_name: 'Neha', customer_email: 'neha@example.com', seats: 2 });
    expect(res.body.created_at).toMatch(ISO);
    const slots = await request(app).get('/venues/1/slots');
    expect(slots.body.find((s: { id: number }) => s.id === 2).seats_left).toBe(1);
  });

  it('seats defaults to 1', async () => {
    const { seats: _drop, ...noSeats } = ok;
    const res = await request(app).post('/bookings').send(noSeats);
    expect(res.status).toBe(201);
    expect(res.body.seats).toBe(1);
  });

  it('lowercases and trims the email', async () => {
    const res = await request(app).post('/bookings').send({ ...ok, customer_email: '  Neha@Example.COM ' });
    expect(res.body.customer_email).toBe('neha@example.com');
  });

  it('409 when there are not enough seats, and says how many are left', async () => {
    const res = await request(app).post('/bookings').send({ ...ok, seats: 4 });
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'not enough seats', seats_left: 3 });
  });

  it('409 for a full slot', async () => {
    const res = await request(app).post('/bookings').send({ ...ok, slot_id: 1, seats: 1 });
    expect(res.status).toBe(409);
    expect(res.body.seats_left).toBe(0);
  });

  it('404 for an unknown slot', async () => {
    const res = await request(app).post('/bookings').send({ ...ok, slot_id: 999 });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'slot not found' });
  });

  it('400 with details for bad input', async () => {
    const res = await request(app).post('/bookings').send({ slot_id: 'two', customer_name: '', customer_email: 'nope', seats: 11 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('validation failed');
    expect(Object.keys(res.body.details).sort()).toEqual(['customer_email', 'customer_name', 'seats', 'slot_id']);
  });
});

describe('GET and DELETE /bookings/:id', () => {
  it('reads a booking', async () => {
    const res = await request(app).get('/bookings/4');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 4, slot_id: 4, customer_name: 'Meera', customer_email: 'meera@example.com', seats: 5 });
  });
  it('404 for an unknown booking', async () => {
    expect((await request(app).get('/bookings/999')).status).toBe(404);
  });
  it('cancels a booking: 204, then it is gone and the seats are free again', async () => {
    const del = await request(app).delete('/bookings/1');
    expect(del.status).toBe(204);
    expect(del.text).toBe('');
    expect((await request(app).get('/bookings/1')).status).toBe(404);
    const slots = await request(app).get('/venues/1/slots');
    expect(slots.body[0].seats_left).toBe(2);
  });
  it('404 when cancelling twice', async () => {
    await request(app).delete('/bookings/1');
    expect((await request(app).delete('/bookings/1')).status).toBe(404);
  });
});

describe('app-wide', () => {
  it('unknown routes return JSON 404', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'not found' });
  });
});
