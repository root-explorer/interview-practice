// Shapes returned by the API (SPEC.md section 3). Given to you.
export type Venue = { id: number; name: string; city: string; capacity: number };
export type Slot = { id: number; venue_id: number; starts_at: string; ends_at: string; seats_left: number };
export type Booking = {
  id: number;
  slot_id: number;
  customer_name: string;
  customer_email: string;
  seats: number;
  created_at: string;
};
export type NewBooking = { slot_id: number; customer_name: string; customer_email: string; seats: number };
