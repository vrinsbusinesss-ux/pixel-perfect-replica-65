import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { readBookingRequests, type BookingRequest } from "@/lib/bookings";

export const Route = createFileRoute("/requests")({
  head: () => ({
    meta: [
      { title: "Your requests | Groove" },
      {
        name: "description",
        content: "Booking requests saved on this device for Groove venues.",
      },
      { property: "og:title", content: "Your requests | Groove" },
      {
        property: "og:description",
        content: "Review venue booking requests saved in this browser.",
      },
    ],
  }),
  component: RequestsPage,
});

function RequestsPage() {
  const [requests, setRequests] = useState<BookingRequest[]>([]);

  useEffect(() => {
    setRequests(readBookingRequests());
  }, []);

  return (
    <div className="groove-page">
      <SiteHeader />
      <main className="groove-requests">
        <p className="groove-kicker">On this device</p>
        <h1>Booking requests</h1>
        <p className="groove-lede">
          These are sample requests saved in this browser. They are not confirmed reservations.
        </p>
        {requests.length === 0 ? (
          <p className="groove-empty">
            Nothing saved yet. <Link to="/explore">Find a venue</Link>.
          </p>
        ) : (
          <ul>
            {requests.map((request) => (
              <li key={request.id}>
                <div>
                  <strong>{request.id}</strong>
                  <h2>
                    <Link to="/venues/$venueId" params={{ venueId: request.venueId }}>
                      {request.venueName}
                    </Link>
                  </h2>
                  <p>
                    {request.city} · {request.date} · {request.guests} guests · {request.occasion}
                  </p>
                </div>
                <span>{request.name}</span>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
