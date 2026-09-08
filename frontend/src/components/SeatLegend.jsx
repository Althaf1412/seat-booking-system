const ITEMS = [
  { state: "available", label: "Available" },
  { state: "selected", label: "Selected" },
  { state: "held", label: "Held by someone else" },
  { state: "booked", label: "Booked" },
  { state: "mine", label: "Yours" },
];

function SeatLegend() {
  return (
    <ul className="legend">
      {ITEMS.map(({ state, label }) => (
        <li className="legend-item" key={state}>
          <span
            className="legend-swatch"
            data-state={state}
            aria-hidden="true"
          />
          {label}
        </li>
      ))}
    </ul>
  );
}

export default SeatLegend;