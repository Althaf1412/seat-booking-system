import { useCallback, useState } from "react";
import SeatGrid from "./components/SeatGrid";
import HoldTimer from "./components/HoldTimer";
import BookingSummary from "./components/BookingSummary";
import useSeats from "./hooks/useSeats";
import {
  confirmBooking,
  createHold,
  releaseHold,
} from "./services/api";

function App() {
  const { seats, loading, error, refreshSeats } = useSeats();

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [hold, setHold] = useState(null);
  const [holdError, setHoldError] = useState("");
  const [holding, setHolding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [booking, setBooking] = useState(null);

  const handleSeatClick = (seatId) => {
    setSelectedSeats((current) =>
      current.includes(seatId)
        ? current.filter((id) => id !== seatId)
        : current.length < 4
          ? [...current, seatId]
          : current
    );
  };

  const handleHold = async () => {
    if (selectedSeats.length === 0) {
      setHoldError("Select at least one seat.");
      return;
    }

    setHolding(true);
    setHoldError("");

    try {
      const data = await createHold(selectedSeats);

      setHold(data);
      setSelectedSeats([]);

      await refreshSeats();
    } catch (err) {
      setHoldError(err.message || "Failed to hold seats.");
      await refreshSeats();
    } finally {
      setHolding(false);
    }
  };

  const handleConfirm = async () => {
    if (!hold) return;

    setConfirming(true);
    setHoldError("");

    try {
      const data = await confirmBooking(hold.id);

      setBooking(data);
      setHold(null);

      await refreshSeats();
    } catch (err) {
      setHoldError(err.message || "Failed to confirm booking.");
      await refreshSeats();
    } finally {
      setConfirming(false);
    }
  };

  const handleRelease = async () => {
    if (!hold) return;

    setReleasing(true);
    setHoldError("");

    try {
      await releaseHold(hold.id);

      setHold(null);

      await refreshSeats();
    } catch (err) {
      setHoldError(err.message || "Failed to release hold.");
      setHold(null);

      await refreshSeats();
    } finally {
      setReleasing(false);
    }
  };

  const handleHoldExpire = useCallback(async () => {
    setHold(null);
    setSelectedSeats([]);

    await refreshSeats();
  }, [refreshSeats]);

  if (loading) {
    return (
      <main className="page-message">
        Loading seats...
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-message">
        Failed to load seats: {error}
      </main>
    );
  }

  return (
    <main>
      <header className="app-header">
        <h1>Seat Booking System</h1>
        <p>Select up to 4 available seats and reserve them for 5 minutes.</p>
      </header>

      <section className="booking-card">
        <div className="screen" />
        <p className="screen-label">Screen / Front</p>

        <SeatGrid
          seats={seats}
          selectedSeats={selectedSeats}
          onSeatClick={handleSeatClick}
        />

        <div className="seat-legend">
          <div className="legend-item">
            <span className="legend-box legend-available" />
            Available
          </div>

          <div className="legend-item">
            <span className="legend-box legend-selected" />
            Selected
          </div>

          <div className="legend-item">
            <span className="legend-box legend-held" />
            Held
          </div>

          <div className="legend-item">
            <span className="legend-box legend-booked" />
            Booked
          </div>
        </div>

        <p className="selection-info">
          Selected seats: <strong>{selectedSeats.length} / 4</strong>
        </p>

        <button
          className="primary-button"
          type="button"
          onClick={handleHold}
          disabled={
            holding ||
            selectedSeats.length === 0 ||
            hold !== null
          }
        >
          {holding ? "Holding..." : "Hold Selected Seats"}
        </button>

        {holdError && (
          <p className="error-message">
            {holdError}
          </p>
        )}

        {hold && (
          <section className="hold-card">
            <HoldTimer
              expiresAt={hold.expires_at}
              onExpire={handleHoldExpire}
            />

            <BookingSummary
              hold={hold}
              onConfirm={handleConfirm}
              onRelease={handleRelease}
              confirming={confirming}
              releasing={releasing}
            />
          </section>
        )}

        {booking && (
          <section className="booking-confirmed">
            <h2>Booking Confirmed</h2>

            <p>
              Your booking has been successfully confirmed.
            </p>

            <p>
              Booking reference:
            </p>

            <span className="booking-reference">
              {booking.reference}
            </span>

            <p>
              Seats:{" "}
              {booking.seats
                .map(
                  (seat) =>
                    `Row ${seat.row}, Seat ${seat.number}`
                )
                .join(", ")}
            </p>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;