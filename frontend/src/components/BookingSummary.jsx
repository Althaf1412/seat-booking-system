function BookingSummary({
  hold,
  onConfirm,
  onRelease,
  confirming,
  releasing,
}) {
  if (!hold) return null;

  return (
    <>
      <h2>Your Hold</h2>

      <p>
        Seats:{" "}
        {hold.seats
          .map(
            (seat) =>
              `Row ${seat.row}, Seat ${seat.number}`
          )
          .join(", ")}
      </p>

      <div className="action-buttons">
        <button
          className="action-button confirm-button"
          type="button"
          onClick={onConfirm}
          disabled={confirming || releasing}
        >
          {confirming ? "Confirming..." : "Confirm Booking"}
        </button>

        <button
          className="action-button release-button"
          type="button"
          onClick={onRelease}
          disabled={confirming || releasing}
        >
          {releasing ? "Releasing..." : "Release Hold"}
        </button>
      </div>
    </>
  );
}

export default BookingSummary;