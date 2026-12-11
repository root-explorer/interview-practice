-- For every slot: seats booked so far and seats left (venue capacity minus booked). Slots with no bookings show booked = 0.
--
-- Columns, in order: slot_id, venue_name, booked (integer), seats_left (integer)
-- Order: slot_id
-- Skills: LEFT JOIN + SUM, COALESCE, NULL arithmetic, casting bigint/numeric to int

-- Write ONE SELECT below.
