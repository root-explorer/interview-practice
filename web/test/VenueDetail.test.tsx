// Level 1, part 4c: <VenueDetail venueId onBook />
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VenueDetail } from '../src/components/VenueDetail';
import { mockFetch } from './fetch-mock';

const slots = [
  { id: 1, venue_id: 1, starts_at: '2027-01-10T03:30:00.000Z', ends_at: '2027-01-10T04:30:00.000Z', seats_left: 0 },
  { id: 2, venue_id: 1, starts_at: '2027-01-10T04:30:00.000Z', ends_at: '2027-01-10T05:30:00.000Z', seats_left: 1 },
  { id: 3, venue_id: 1, starts_at: '2027-01-11T03:30:00.000Z', ends_at: '2027-01-11T04:30:00.000Z', seats_left: 4 },
];

describe('<VenueDetail>', () => {
  it('lists slots as list items, with time in India time and seats left', async () => {
    mockFetch({ 'GET /api/venues/1/slots': { body: slots } });
    render(<VenueDetail venueId={1} onBook={() => {}} />);
    const items = await screen.findAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent(/9:00/); // 03:30Z is 09:00 IST, whatever the test machine's zone
    expect(items[0]).toHaveTextContent(/full/i);
    expect(items[1]).toHaveTextContent(/10:00/);
    expect(items[1]).toHaveTextContent(/1 seat left/i); // singular
    expect(items[2]).toHaveTextContent(/4 seats left/i);
  });

  it('disables Book on full slots and calls onBook with the slot otherwise', async () => {
    mockFetch({ 'GET /api/venues/1/slots': { body: slots } });
    const onBook = vi.fn();
    render(<VenueDetail venueId={1} onBook={onBook} />);
    const items = await screen.findAllByRole('listitem');
    expect(within(items[0]!).getByRole('button', { name: /book/i })).toBeDisabled();
    await userEvent.click(within(items[2]!).getByRole('button', { name: /book/i }));
    expect(onBook).toHaveBeenCalledWith(slots[2]);
  });

  it('says so when there are no slots', async () => {
    mockFetch({ 'GET /api/venues/6/slots': { body: [] } });
    render(<VenueDetail venueId={6} onBook={() => {}} />);
    expect(await screen.findByText(/no slots/i)).toBeInTheDocument();
  });

  it('reloads when venueId changes', async () => {
    mockFetch({
      'GET /api/venues/1/slots': { body: slots },
      'GET /api/venues/6/slots': { body: [] },
    });
    const { rerender } = render(<VenueDetail venueId={1} onBook={() => {}} />);
    await screen.findAllByRole('listitem');
    rerender(<VenueDetail venueId={6} onBook={() => {}} />);
    expect(await screen.findByText(/no slots/i)).toBeInTheDocument();
  });
});
