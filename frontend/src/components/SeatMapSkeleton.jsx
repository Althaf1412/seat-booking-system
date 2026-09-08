const ROWS = Array.from({ length: 10 }, (_, row) => row);
const HALF = Array.from({ length: 6 }, (_, seat) => seat);

function SeatMapSkeleton() {
  return (
    <div className="seat-map" aria-hidden="true">
      <div className="seat-map-inner">
        {ROWS.map((row) => (
          <div className="skeleton-row" key={row}>
            <span />
            {HALF.map((seat) => (
              <span className="skeleton-seat" key={`l${seat}`} />
            ))}
            <span />
            {HALF.map((seat) => (
              <span className="skeleton-seat" key={`r${seat}`} />
            ))}
            <span />
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeatMapSkeleton;