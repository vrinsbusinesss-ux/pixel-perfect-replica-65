export type BookingRequest = {
  id: string;
  venueId: string;
  venueName: string;
  city: string;
  date: string;
  guests: number;
  occasion: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  createdAt: string;
};

const STORAGE_KEY = "groove-booking-requests";

function isBookingRequest(value: unknown): value is BookingRequest {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<BookingRequest>;
  return (
    typeof record.id === "string" &&
    typeof record.venueId === "string" &&
    typeof record.venueName === "string" &&
    typeof record.date === "string" &&
    typeof record.guests === "number" &&
    typeof record.name === "string" &&
    typeof record.email === "string"
  );
}

export function readBookingRequests(): BookingRequest[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBookingRequest);
  } catch {
    return [];
  }
}

export function saveBookingRequest(booking: BookingRequest) {
  const next = [booking, ...readBookingRequests()].slice(0, 40);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function createBookingId() {
  const token = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `GRV-${token}`;
}
