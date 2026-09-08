function EventInfo({ totalSeats, availableSeats }) {
  return (
    <div className="masthead">
      <h1>Seat Booking Event</h1>

      <dl className="facts">
        <div className="fact">
          <dt>Venue</dt>
          <dd>Main Hall</dd>
        </div>

        <div className="fact">
          <dt>Capacity</dt>
          <dd>
            <span className="figure">{totalSeats}</span> seats
          </dd>
        </div>

        <div className="fact">
          <dt>Available now</dt>
          <dd>
            <span className="figure">{availableSeats}</span> seats
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default EventInfo;