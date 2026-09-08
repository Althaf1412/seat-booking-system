/**
 * Display helpers only — these never touch API payloads or seat identity.
 */

/** "Row 3, Seat 7" — used in chips and summaries. */
export function seatLabel(seat) {
  return `Row ${seat.row}, Seat ${seat.number}`;
}

/**
 * Groups the flat seat list into rows, preserving the order the API sent
 * them in. Deliberately does not assume 10 rows of 12 — whatever the
 * backend returns is what gets rendered.
 */
export function groupSeatsByRow(seats) {
  const order = [];
  const byRow = new Map();

  for (const seat of seats) {
    if (!byRow.has(seat.row)) {
      byRow.set(seat.row, []);
      order.push(seat.row);
    }

    byRow.get(seat.row).push(seat);
  }

  return order.map((row) => ({ row, seats: byRow.get(row) }));
}

/** Set of seat ids from a hold/booking payload, tolerant of a missing id field. */
export function seatIdSet(container) {
  const seats = container?.seats ?? [];

  return new Set(seats.map((seat) => seat.id).filter((id) => id != null));
}