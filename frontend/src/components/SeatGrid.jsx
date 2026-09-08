import Seat from "./Seat";
import { groupSeatsByRow } from "../Utils/seats";

const NO_SEATS = new Set();

function SeatGrid({ seats, selectedSeats, onSeatClick, mySeatIds = NO_SEATS }) {
  const rows = groupSeatsByRow(seats);

  return (
    <div className="seat-map">
      <div
        className="seat-map-inner"
        role="group"
        aria-label="Seat map, twelve seats per row"
      >
        {rows.map(({ row, seats: rowSeats }) => {
          // Split the row down the middle so the map reads like a real
          // seating chart. Purely presentational — seat order is untouched.
          const middle = Math.ceil(rowSeats.length / 2);
          const left = rowSeats.slice(0, middle);
          const right = rowSeats.slice(middle);

          const renderSeat = (seat) => (
            <Seat
              key={seat.id}
              seat={seat}
              isSelected={selectedSeats.includes(seat.id)}
              isMine={mySeatIds.has(seat.id)}
              onClick={onSeatClick}
            />
          );

          return (
            <div className="seat-row" key={row}>
              <span className="row-label" data-side="left" aria-hidden="true">
                Row {row}
              </span>

              {left.map(renderSeat)}

              <span className="aisle" aria-hidden="true" />

              {right.map(renderSeat)}

              <span className="row-label" data-side="right" aria-hidden="true">
                Row {row}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SeatGrid;