import { useCallback, useEffect, useState } from "react";

/**
 * Display only. The authoritative expiry is always the backend-provided
 * `expiresAt` timestamp — this constant exists purely to size the progress
 * bar, and the value is clamped so a different hold window still renders
 * sensibly.
 */
const HOLD_WINDOW_MS = 5 * 60 * 1000;

function HoldTimer({ expiresAt, onExpire }) {
  const calculateRemaining = useCallback(
    () => Math.max(0, new Date(expiresAt).getTime() - Date.now()),
    [expiresAt]
  );

  const [remaining, setRemaining] = useState(calculateRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      const timeLeft = calculateRemaining();

      setRemaining(timeLeft);

      if (timeLeft === 0) {
        clearInterval(timer);
        onExpire();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [calculateRemaining, onExpire]);

  const totalSeconds = Math.ceil(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const formatted = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  const isUrgent = totalSeconds <= 60;
  const progress = Math.min(
    100,
    Math.max(0, (remaining / HOLD_WINDOW_MS) * 100)
  );

  return (
    <div className="countdown" data-urgent={isUrgent ? "true" : "false"}>
      <div className="countdown-head">
        <span className="countdown-label">Hold expires in</span>
        <span className="countdown-value" role="timer" aria-live="off">
          {formatted}
        </span>
      </div>

      <div
        className="countdown-track"
        role="progressbar"
        aria-label="Time left on your hold"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="countdown-fill" style={{ width: `${progress}%` }} />
      </div>

      <p className="countdown-note">
        These seats return to the map automatically when the timer reaches zero.
      </p>
    </div>
  );
}

export default HoldTimer;