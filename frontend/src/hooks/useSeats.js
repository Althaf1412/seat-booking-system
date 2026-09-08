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
    // Kick the first load off just after the mount commit rather than inside
    // it, so the initial render isn't invalidated by a setState from the same
    // tick. Everything after this arrives via the polling callback.
    const initialLoad = setTimeout(() => {
      loadSeats();
    }, 0);

    const interval = setInterval(() => {
      loadSeats();
    }, POLLING_INTERVAL);

    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, [loadSeats]);

  return {
    seats,
    loading,
    error,
    refreshSeats: loadSeats,
  };
}

export default useSeats;