// Level 1, part 4d: <BookingForm slot onBooked />
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookingForm } from '../src/components/BookingForm';
import { mockFetch } from './fetch-mock';

const slot = { id: 2, venue_id: 1, starts_at: '2027-01-10T04:30:00.000Z', ends_at: '2027-01-10T05:30:00.000Z', seats_left: 3 };
const booking = { id: 12, slot_id: 2, customer_name: 'Neha', customer_email: 'neha@example.com', seats: 2, created_at: '2026-12-11T10:00:00.000Z' };

async function fill(name: string, email: string, seats?: string) {
  if (name) await userEvent.type(screen.getByLabelText(/name/i), name);
  if (email) await userEvent.type(screen.getByLabelText(/email/i), email);
  if (seats !== undefined) {
    await userEvent.clear(screen.getByLabelText(/seats/i));
    await userEvent.type(screen.getByLabelText(/seats/i), seats);
  }
}

describe('<BookingForm>', () => {
  it('has labelled Name, Email and Seats fields; seats starts at 1', () => {
    render(<BookingForm slot={slot} onBooked={() => {}} />);
    expect(screen.getByLabelText(/name/i)).toHaveValue('');
    expect(screen.getByLabelText(/email/i)).toHaveValue('');
    expect(screen.getByLabelText(/seats/i)).toHaveValue(1);
  });

  it('validates on submit without calling the API', async () => {
    const fetch = mockFetch({});
    render(<BookingForm slot={slot} onBooked={() => {}} />);
    await fill('', 'not-an-email', '5');
    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/only 3 seats left/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('submits once, disables the button while saving, then calls onBooked', async () => {
    const fetch = mockFetch({ 'POST /api/bookings': { status: 201, body: booking, delayMs: 50 } });
    const onBooked = vi.fn();
    render(<BookingForm slot={slot} onBooked={onBooked} />);
    await fill('Neha', 'neha@example.com', '2');
    const button = screen.getByRole('button', { name: /book/i });
    await userEvent.click(button);
    expect(button).toBeDisabled();
    await userEvent.click(button); // double click must not double book
    await vi.waitFor(() => expect(onBooked).toHaveBeenCalledWith(booking));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetch.mock.calls[0]![1]!.body as string)).toEqual({
      slot_id: 2, customer_name: 'Neha', customer_email: 'neha@example.com', seats: 2,
    });
  });

  it('shows the server answer when seats ran out in the meantime, and lets the user retry', async () => {
    mockFetch({ 'POST /api/bookings': { status: 409, body: { error: 'not enough seats', seats_left: 1 } } });
    const onBooked = vi.fn();
    render(<BookingForm slot={slot} onBooked={onBooked} />);
    await fill('Neha', 'neha@example.com', '2');
    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/only 1 seat left/i);
    expect(screen.getByRole('button', { name: /book/i })).toBeEnabled();
    expect(onBooked).not.toHaveBeenCalled();
  });

  it('shows a generic error for anything else', async () => {
    mockFetch({ 'POST /api/bookings': { status: 500, body: { error: 'internal error' } } });
    render(<BookingForm slot={slot} onBooked={() => {}} />);
    await fill('Neha', 'neha@example.com');
    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i);
  });
});
