import { seatLabel } from "../Utils/seats";

function BookingSummary({ hold, onConfirm, onRelease, confirming, releasing }) {
  if (!hold) return null;

  const busy = confirming || releasing;

  return (
    <>
      <div className="held-seats">
        <p className="field-label">
          {hold.seats.length === 1 ? "1 seat held" : `${hold.seats.length} seats held`}
        </p>

        <ul className="chips">
          {hold.seats.map((seat) => (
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

      <div className="action-row">
        <button
          className="btn btn-confirm"
          type="button"
          onClick={onConfirm}
          disabled={busy}
        >
          {confirming ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Confirming booking…
            </>
          ) : (
            "Confirm booking"
          )}
        </button>

        <button
          className="btn btn-quiet"
          type="button"
          onClick={onRelease}
          disabled={busy}
        >
          {releasing ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Releasing hold…
            </>
          ) : (
            "Release hold"
          )}
        </button>
      </div>
    </>
  );
}

export default BookingSummary;