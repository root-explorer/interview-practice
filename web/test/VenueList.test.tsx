// Level 1, part 4b: <VenueList onSelect />
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { VenueList } from '../src/components/VenueList';
import { mockFetch } from './fetch-mock';

const hyd = [
  { id: 1, name: 'Court One', city: 'Hyderabad', capacity: 4 },
  { id: 2, name: 'Studio Loft', city: 'Hyderabad', capacity: 12 },
];
const all = [...hyd, { id: 5, name: 'Quiet Pod', city: 'Pune', capacity: 2 }];

describe('<VenueList>', () => {
  it('shows a loading state, then one button per venue with its city', async () => {
    mockFetch({ 'GET /api/venues': { body: all, delayMs: 20 } });
    render(<VenueList onSelect={() => {}} />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /court one/i })).toHaveTextContent('Hyderabad');
    expect(screen.getAllByRole('button', { name: /hyderabad|pune/i })).toHaveLength(3);
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('calls onSelect with the venue when clicked', async () => {
    mockFetch({ 'GET /api/venues': { body: all } });
    const onSelect = vi.fn();
    render(<VenueList onSelect={onSelect} />);
    await userEvent.click(await screen.findByRole('button', { name: /quiet pod/i }));
    expect(onSelect).toHaveBeenCalledWith(all[2]);
  });

  it('filters by city from the "Filter by city" box', async () => {
    mockFetch({
      'GET /api/venues': { body: all },
      'GET /api/venues?city=H': { body: hyd },
      'GET /api/venues?city=Hy': { body: hyd },
      'GET /api/venues?city=Hyd': { body: hyd },
    });
    render(<VenueList onSelect={() => {}} />);
    await screen.findByRole('button', { name: /quiet pod/i });
    await userEvent.type(screen.getByLabelText(/filter by city/i), 'Hyd');
    await waitFor(() => expect(screen.queryByRole('button', { name: /quiet pod/i })).not.toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /hyderabad/i })).toHaveLength(2);
  });

  it('never shows a stale answer: a slow older request must not overwrite a newer one', async () => {
    mockFetch({
      'GET /api/venues': { body: all },
      'GET /api/venues?city=P': { body: [all[2]], delayMs: 150 }, // slow and older
      'GET /api/venues?city=Pu': { body: [], delayMs: 10 }, // fast and newer: "no venues"
    });
    render(<VenueList onSelect={() => {}} />);
    await screen.findByRole('button', { name: /quiet pod/i });
    await userEvent.type(screen.getByLabelText(/filter by city/i), 'Pu');
    expect(await screen.findByText(/no venues found/i)).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 250)); // let the slow "P" answer arrive
    expect(screen.getByText(/no venues found/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /quiet pod/i })).not.toBeInTheDocument();
  });

  it('shows an error with role="alert" when the request fails', async () => {
    mockFetch({ 'GET /api/venues': { status: 500, body: { error: 'internal error' } } });
    render(<VenueList onSelect={() => {}} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load venues/i);
  });
});
