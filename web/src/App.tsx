import { useState } from 'react';
import type { Booking, Slot, Venue } from './types';
import { VenueList } from './components/VenueList';
import { VenueDetail } from './components/VenueDetail';
import { BookingForm } from './components/BookingForm';

// Wiring only, given to you. Level 2 replaces this with a router.
export function App() {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [done, setDone] = useState<Booking | null>(null);

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto' }}>
      <h1>Booking lab</h1>
      {done && <p role="status">Booked! Booking #{done.id}</p>}
      {!venue && <VenueList onSelect={setVenue} />}
      {venue && !slot && (
        <>
          <button onClick={() => setVenue(null)}>Back</button>
          <h2>{venue.name}</h2>
          <VenueDetail venueId={venue.id} onBook={setSlot} />
        </>
      )}
      {venue && slot && (
        <>
          <button onClick={() => setSlot(null)}>Back</button>
          <BookingForm
            slot={slot}
            onBooked={(b) => {
              setDone(b);
              setSlot(null);
            }}
          />
        </>
      )}
    </main>
  );
}
