function SeatGrid({ seats, selectedSeats, onSeatClick }) {
  return (
    <div className="seat-grid">
      {seats.map((seat) => (
        <button
          key={seat.id}
          type="button"
          className={`seat seat-${seat.status} ${
            selectedSeats.includes(seat.id) ? "seat-selected" : ""
          }`}
          disabled={seat.status !== "available"}
          onClick={() => onSeatClick(seat.id)}
        >
          {seat.row}-{seat.number}
        </button>
      ))}
    </div>
  );
}

export default SeatGrid;