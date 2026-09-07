function BookingSummary({
  hold,
  onConfirm,
  onRelease,
  confirming,
  releasing,
}) {
  if (!hold) {
    return null;
  }

  return (
    <section>
      <h2>Your Hold</h2>

      <p>
        Seats:{" "}
        {hold.seats
          .map((seat) => `Row ${seat.row}, Seat ${seat.number}`)
          .join(", ")}
      </p>

      <button type="button" onClick={onConfirm} disabled={confirming || releasing}>
        {confirming ? "Confirming..." : "Confirm Booking"}
      </button>

      <button type="button" onClick={onRelease} disabled={confirming || releasing}>
        {releasing ? "Releasing..." : "Release Hold"}
      </button>
    </section>
  );
}

export default BookingSummary;