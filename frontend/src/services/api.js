const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function fetchSeats() {
  const response = await fetch(`${API_BASE_URL}/seats`);

  if (!response.ok) {
    throw new Error("Failed to fetch seats.");
  }

  return response.json();
}

export async function createHold(seatIds) {
  const response = await fetch(`${API_BASE_URL}/holds`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      seat_ids: seatIds,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to hold seats.");
  }

  return data;
}
export async function releaseHold(holdId) {
  const response = await fetch(`${API_BASE_URL}/holds/${holdId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Failed to release hold.");
  }
}

export async function confirmBooking(holdId) {
  const response = await fetch(`${API_BASE_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      hold_id: holdId,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to confirm booking.");
  }

  return data;
}

export async function fetchBookings() {
  const response = await fetch(`${API_BASE_URL}/bookings`);

  if (!response.ok) {
    throw new Error("Failed to fetch bookings.");
  }

  return response.json();
}
export default API_BASE_URL;