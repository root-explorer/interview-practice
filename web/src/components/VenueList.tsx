// Level 1: spec section 4.2. Tests: web/test/VenueList.test.tsx
import type { Venue } from '../types';

export function VenueList({ onSelect }: { onSelect: (v: Venue) => void }) {
  // TODO: load venues on mount, "Filter by city" input, loading / empty / error states,
  //       and never let an older, slower response overwrite a newer one.
  return <p>TODO: VenueList</p>;
}
