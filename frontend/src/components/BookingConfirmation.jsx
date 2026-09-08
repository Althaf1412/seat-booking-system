import { useEffect, useRef, useState } from "react";
import { seatLabel } from "../Utils/seats";

/**
 * Presentation of the booking response returned by POST /bookings.
 * `onDismiss` only clears the local display flag so the guest can start a
 * new selection — it does not call the API or alter the booking.
 */
function BookingConfirmation({ booking, onDismiss }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const handleCopy = async () => {
    if (!navigator.clipboard?.writeText) return;

    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card stub" aria-live="polite">
      <div className="stub-top">
        <div className="stub-headline">
          <span className="stub-check" aria-hidden="true">
            ✓
          </span>
          <h2>Booking confirmed</h2>
        </div>

        <p className="empty-note">Your seats are booked. Keep this reference.</p>
      </div>

      <div className="stub-perf" aria-hidden="true" />

      <div className="stub-bottom">
        <p className="field-label">Booking reference</p>

        <div className="reference-row">
          <p className="reference-value">{booking.reference}</p>

          <button className="copy-btn" type="button" onClick={handleCopy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="stub-seats">
          <p className="field-label">Seats</p>

          <ul className="chips">
            {booking.seats.map((seat) => (
              <li
                className="chip"
                data-tone="mine"
                key={seat.id ?? `${seat.row}-${seat.number}`}
              >
                {seatLabel(seat)}
              </li>
            ))}
          </ul>
        </div>

        <p className="hint">
          <button className="btn-link" type="button" onClick={onDismiss}>
            Book more seats
          </button>
        </p>
      </div>
    </section>
  );
}

export default BookingConfirmation;