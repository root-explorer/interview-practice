// Level 1: spec section 4.3. Tests: web/test/VenueDetail.test.tsx
import type { Slot } from '../types';

export function VenueDetail({ venueId, onBook }: { venueId: number; onBook: (s: Slot) => void }) {
  // TODO: load slots for venueId (and again when it changes), show time in India time,
  //       "Full" / "1 seat left" / "N seats left", and a Book button per slot.
  return <p>TODO: VenueDetail</p>;
}
