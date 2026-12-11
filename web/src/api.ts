// Level 1: the API client. Spec: levels/01-basics/SPEC.md, section 4.1. Tests: web/test/api.test.ts
import type { Booking, NewBooking, Slot, Venue } from './types';

/** Thrown for any non-2xx answer. Keep the status and the parsed JSON body. */
export class ApiError extends Error {
  constructor(public status: number, public body: unknown) {
    super(`API ${status}`);
  }
}

// TODO: one small private helper that calls fetch(`/api${path}`), parses JSON and throws ApiError.

export async function getVenues(city?: string): Promise<Venue[]> {
  throw new Error('TODO');
}

export async function getSlots(venueId: number): Promise<Slot[]> {
  throw new Error('TODO');
}

export async function createBooking(input: NewBooking): Promise<Booking> {
  throw new Error('TODO');
}
