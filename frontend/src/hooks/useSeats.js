import { useCallback, useEffect, useState } from "react";
import { fetchSeats } from "../services/api";

const POLLING_INTERVAL = 5000;

function useSeats() {
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSeats = useCallback(async () => {
    try {
      const data = await fetchSeats();

      setSeats(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load seats.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      loadSeats();
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [loadSeats]);

  return {
    seats,
    loading,
    error,
    refreshSeats: loadSeats,
  };
}

export default useSeats;