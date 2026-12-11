// Level 1: spec section 4.4. Tests: web/test/BookingForm.test.tsx
import type { Booking, Slot } from '../types';

export function BookingForm({ slot, onBooked }: { slot: Slot; onBooked: (b: Booking) => void }) {
  // TODO: controlled Name / Email / Seats fields, validation on submit,
  //       one request at a time, server 409 and generic errors shown with role="alert".
  return <p>TODO: BookingForm</p>;
}
