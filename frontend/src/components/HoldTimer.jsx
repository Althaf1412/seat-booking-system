import { useCallback, useEffect, useState } from "react";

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

  return (
  <p className="hold-timer">
      Hold expires in:{" "}
      <strong>
        {minutes}:{seconds.toString().padStart(2, "0")}
      </strong>
    </p>
  );
}

export default HoldTimer;