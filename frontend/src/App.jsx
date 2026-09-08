import { useCallback, useMemo, useState } from "react";
import AppHeader from "./components/AppHeader";
import EventInfo from "./components/EventInfo";
import SeatGrid from "./components/SeatGrid";
import SeatLegend from "./components/SeatLegend";
import SeatMapSkeleton from "./components/SeatMapSkeleton";
import HoldTimer from "./components/HoldTimer";
import BookingSummary from "./components/BookingSummary";
import BookingConfirmation from "./components/BookingConfirmation";
import useSeats from "./hooks/useSeats";
import { seatIdSet, seatLabel } from "./Utils/seats";
import { confirmBooking, createHold, releaseHold } from "./services/api";

const MAX_SEATS = 4;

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

  /* ── Derived display values (no effect on booking behaviour) ───────────── */

  const selectedSeatObjects = useMemo(
    () => seats.filter((seat) => selectedSeats.includes(seat.id)),
    [seats, selectedSeats]
  );

  const availableCount = useMemo(
    () => seats.filter((seat) => seat.status === "available").length,
    [seats]
  );

  const mySeatIds = useMemo(() => {
    const ids = new Set(seatIdSet(hold));

    for (const id of seatIdSet(booking)) {
      ids.add(id);
    }

    return ids;
  }, [hold, booking]);

  if (loading) {
    return (
      <div className="app">
        <AppHeader />

        <main className="page">
          <div className="house">
            <div className="house-glow" aria-hidden="true" />

            <p className="status-line" role="status">
              <span className="spinner" aria-hidden="true" />
              Loading seats…
            </p>

            <SeatMapSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error && seats.length === 0) {
    return (
      <div className="app">
        <AppHeader />

        <main className="page">
          <section className="card failure-card" role="alert">
            <h2>The seat map didn’t load</h2>
            <p className="empty-note">{error}</p>
            <p className="hint">
              The map refreshes on its own every few seconds, so this usually
              clears once the server responds.
            </p>

            <button
              className="btn btn-quiet"
              type="button"
              onClick={refreshSeats}
            >
              Try again
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <AppHeader />

      <main className="page">
        <EventInfo totalSeats={seats.length} availableSeats={availableCount} />

        {error && (
          <div className="alert page-alert" data-tone="warn" role="status">
            <span className="alert-icon" aria-hidden="true">
              !
            </span>
            <span>
              <strong>Showing the last seat map that loaded</strong>
              {error} The map retries every few seconds and will catch up on its
              own.
            </span>
          </div>
        )}

        <div className="layout">
          <section className="house" aria-labelledby="seat-map-heading">
            <div className="house-glow" aria-hidden="true" />

            <div className="house-head">
              <div>
                <h2 id="seat-map-heading">Choose your seats</h2>
                <p>Pick up to {MAX_SEATS}, then hold them for five minutes.</p>
              </div>

              <span className="seats-left">{availableCount} free</span>
            </div>

            <div className="screen">
              <div className="screen-bar" />
              <p className="screen-label">Screen</p>
            </div>

            <SeatGrid
              seats={seats}
              selectedSeats={selectedSeats}
              onSeatClick={handleSeatClick}
              mySeatIds={mySeatIds}
            />

            <p className="scroll-hint">Scroll sideways to reach every seat.</p>

            <SeatLegend />
          </section>

          <aside className="rail">
            {holdError && (
              <div className="alert" role="alert">
                <span className="alert-icon" aria-hidden="true">
                  !
                </span>
                <span>
                  <strong>That didn’t go through</strong>
                  {holdError}
                </span>
              </div>
            )}

            <section className="card" aria-labelledby="selection-heading">
              <div className="card-head">
                <h2 id="selection-heading">Your selection</h2>
                <span
                  className="count-pill"
                  data-full={
                    selectedSeats.length === MAX_SEATS ? "true" : "false"
                  }
                >
                  {selectedSeats.length}/{MAX_SEATS}
                </span>
              </div>

              {selectedSeatObjects.length === 0 ? (
                <p className="empty-note">
                  Nothing selected yet. Tap any open seat to start.
                </p>
              ) : (
                <ul className="chips">
                  {selectedSeatObjects.map((seat) => (
                    <li className="chip" key={seat.id}>
                      {seatLabel(seat)}
                    </li>
                  ))}
                </ul>
              )}

              <div className="action-row">
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={handleHold}
                  disabled={
                    holding || selectedSeats.length === 0 || hold !== null
                  }
                >
                  {holding ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Holding seats…
                    </>
                  ) : (
                    "Hold selected seats"
                  )}
                </button>
              </div>

              {hold !== null && (
                <p className="hint">
                  Confirm or release your current hold before selecting more
                  seats.
                </p>
              )}
            </section>

            {hold && (
              <section
                className="card card-hold"
                aria-labelledby="hold-heading"
              >
                <span className="tag">Reserved</span>
                <h2 id="hold-heading">
                  Your seats are temporarily reserved
                </h2>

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
              <BookingConfirmation
                booking={booking}
                onDismiss={() => setBooking(null)}
              />
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;