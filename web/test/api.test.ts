// Level 1, part 4a: the API client (src/api.ts).
import { describe, expect, it } from 'vitest';
import { ApiError, createBooking, getSlots, getVenues } from '../src/api';
import { mockFetch } from './fetch-mock';

describe('api client', () => {
  it('getVenues calls /api/venues', async () => {
    const fetch = mockFetch({ 'GET /api/venues': { body: [{ id: 1, name: 'A', city: 'Pune', capacity: 2 }] } });
    expect(await getVenues()).toEqual([{ id: 1, name: 'A', city: 'Pune', capacity: 2 }]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('getVenues encodes the city filter', async () => {
    mockFetch({ 'GET /api/venues?city=New+Delhi%26Co': { body: [] } });
    expect(await getVenues('New Delhi&Co')).toEqual([]);
  });

  it('getVenues ignores a blank city', async () => {
    mockFetch({ 'GET /api/venues': { body: [] } });
    expect(await getVenues('   ')).toEqual([]);
  });

  it('getSlots calls /api/venues/:id/slots', async () => {
    mockFetch({ 'GET /api/venues/3/slots': { body: [] } });
    expect(await getSlots(3)).toEqual([]);
  });

  it('createBooking POSTs JSON', async () => {
    const fetch = mockFetch({ 'POST /api/bookings': { status: 201, body: { id: 9 } } });
    const input = { slot_id: 2, customer_name: 'N', customer_email: 'n@x.co', seats: 1 };
    expect(await createBooking(input)).toEqual({ id: 9 });
    const init = fetch.mock.calls[0]![1]!;
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual(input);
  });

  it('throws ApiError with status and body for non-2xx answers', async () => {
    mockFetch({ 'POST /api/bookings': { status: 409, body: { error: 'not enough seats', seats_left: 1 } } });
    const err = await createBooking({ slot_id: 2, customer_name: 'N', customer_email: 'n@x.co', seats: 3 }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.body).toEqual({ error: 'not enough seats', seats_left: 1 });
  });
});
