const STATE_DESCRIPTION = {
  available: "available",
  selected: "selected",
  held: "on hold by another guest",
  booked: "already booked",
};

/**
 * A single seat.
 *
 * Selection rules are unchanged: a seat is clickable only while the backend
 * reports it as available, and clicking simply forwards the seat id to the
 * parent, which owns the 4-seat limit.
 */
function Seat({ seat, isSelected, isMine, onClick }) {
  const state = isSelected ? "selected" : seat.status;
  const disabled = seat.status !== "available";

  let description = STATE_DESCRIPTION[state] ?? seat.status;

  if (isMine) {
    description = seat.status === "booked" ? "booked by you" : "held by you";
  }

  const label = `Row ${seat.row}, seat ${seat.number}, ${description}`;

  return (
    <button
      type="button"
      className="seat"
      data-state={state}
      data-mine={isMine ? "true" : undefined}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-label={label}
      title={label}
      onClick={() => onClick(seat.id)}
    >
      {seat.number}
    </button>
  );
}

export default Seat;