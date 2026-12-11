-- Seed data for level 1. Given to you: do not edit (tests depend on it).
-- Ids are set explicitly so tests are deterministic, then the identity sequences are moved past them.

INSERT INTO venues (id, name, city, capacity) OVERRIDING SYSTEM VALUE VALUES
  (1, 'Court One',      'Hyderabad', 4),
  (2, 'Studio Loft',    'Hyderabad', 12),
  (3, 'Green Pitch',    'Bengaluru', 22),
  (4, 'Rooftop Room',   'Bengaluru', 8),
  (5, 'Quiet Pod',      'Pune',      2),
  (6, 'Old Library',    'Pune',      30);

INSERT INTO slots (id, venue_id, starts_at, ends_at) OVERRIDING SYSTEM VALUE VALUES
  (1,  1, '2027-01-10 09:00+05:30', '2027-01-10 10:00+05:30'),
  (2,  1, '2027-01-10 10:00+05:30', '2027-01-10 11:00+05:30'),
  (3,  1, '2027-01-11 09:00+05:30', '2027-01-11 10:00+05:30'),
  (4,  2, '2027-01-10 18:00+05:30', '2027-01-10 20:00+05:30'),
  (5,  2, '2027-01-12 18:00+05:30', '2027-01-12 20:00+05:30'),
  (6,  3, '2027-01-10 07:00+05:30', '2027-01-10 08:30+05:30'),
  (7,  3, '2027-01-10 17:00+05:30', '2027-01-10 18:30+05:30'),
  (8,  4, '2027-01-11 19:00+05:30', '2027-01-11 21:00+05:30'),
  (9,  5, '2027-01-10 14:00+05:30', '2027-01-10 15:00+05:30'),
  (10, 5, '2027-01-10 15:00+05:30', '2027-01-10 16:00+05:30');
-- Venue 6 (Old Library) has no slots on purpose.

INSERT INTO bookings (id, slot_id, customer_name, customer_email, seats) OVERRIDING SYSTEM VALUE VALUES
  (1,  1, 'Asha',   'asha@example.com',   2),
  (2,  1, 'Ravi',   'ravi@example.com',   2),   -- slot 1 is now full (4/4)
  (3,  2, 'Asha',   'asha@example.com',   1),
  (4,  4, 'Meera',  'meera@example.com',  5),
  (5,  4, 'Kabir',  'kabir@example.com',  3),
  (6,  6, 'Ravi',   'ravi@example.com',   10),
  (7,  6, 'Asha',   'asha@example.com',   10),
  (8,  7, 'Meera',  'meera@example.com',  4),
  (9,  8, 'Kabir',  'kabir@example.com',  8),  -- slot 8 is full (8/8)
  (10, 9, 'Ravi',   'ravi@example.com',   1),
  (11, 9, 'Zoya',   'zoya@example.com',   1);  -- slot 9 is full (2/2)

SELECT setval(pg_get_serial_sequence('venues',   'id'), (SELECT max(id) FROM venues));
SELECT setval(pg_get_serial_sequence('slots',    'id'), (SELECT max(id) FROM slots));
SELECT setval(pg_get_serial_sequence('bookings', 'id'), (SELECT max(id) FROM bookings));
