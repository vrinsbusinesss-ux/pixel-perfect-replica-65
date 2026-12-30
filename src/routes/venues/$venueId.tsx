import { useState, type FormEvent } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { VenueArt } from "@/components/venue-art";
import { createBookingId, saveBookingRequest, type BookingRequest } from "@/lib/bookings";
import { bookingOccasions, getVenue, priceLabel } from "@/lib/venture-data";

export const Route = createFileRoute("/venues/$venueId")({
  loader: ({ params }) => {
    const venue = getVenue(params.venueId);
    if (!venue) throw notFound();
    return { venue };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.venue.name} | Groove` : "Venue | Groove" },
      {
        name: "description",
        content: loaderData?.venue.description ?? "Request a South African venue on Groove.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.venue.name} | Groove` : "Venue | Groove",
      },
      {
        property: "og:description",
        content: loaderData?.venue.description ?? "Request a venue on Groove.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: VenuePage,
  notFoundComponent: VenueMissing,
});

function VenueMissing() {
  return (
    <div className="groove-page">
      <SiteHeader />
      <main className="groove-missing">
        <h1>That venue is not on the map.</h1>
        <Link to="/explore">Back to venues</Link>
      </main>
      <SiteFooter />
    </div>
  );
}

function VenuePage() {
  const { venue } = Route.useLoaderData();
  const [guests, setGuests] = useState(Math.min(20, venue.capacity));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<BookingRequest | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = String(data.get("date") ?? "");
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const occasion = String(data.get("occasion") ?? bookingOccasions[0]);
    const guestCount = Number(data.get("guests"));
    const today = new Date().toISOString().slice(0, 10);

    if (!date || date < today) {
      setError("Choose a date from today onward.");
      return;
    }
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > venue.capacity) {
      setError(`Guest count must be between 1 and ${venue.capacity.toLocaleString("en-ZA")}.`);
      return;
    }
    if (name.length < 2) {
      setError("Add the name the host should use.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Add a valid email so the host can reply.");
      return;
    }

    const booking: BookingRequest = {
      id: createBookingId(),
      venueId: venue.id,
      venueName: venue.name,
      city: venue.city,
      date,
      guests: guestCount,
      occasion,
      name,
      email,
      phone,
      notes,
      createdAt: new Date().toISOString(),
    };
    saveBookingRequest(booking);
    setError("");
    setSaved(booking);
  };

  return (
    <div className="groove-page">
      <SiteHeader />
      <main className="groove-venue">
        <VenueArt category={venue.category} seed={venue.id} label={`${venue.name} artwork`} />
        <div className="groove-venue__copy">
          <p className="groove-kicker">
            {venue.city} · {venue.province}
          </p>
          <h1>{venue.name}</h1>
          <p className="groove-lede">{venue.description}</p>
          <ul className="groove-facts">
            <li>{venue.category}</li>
            <li>Up to {venue.capacity.toLocaleString("en-ZA")} guests</li>
            <li>From {priceLabel(venue)}</li>
          </ul>
          <ul className="groove-highlights">
            {venue.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="groove-note">
            Sample listing. A request is saved on this device. It is not a confirmed reservation and
            no payment is taken.
          </p>
        </div>

        {saved ? (
          <section className="groove-confirm" aria-live="polite">
            <p className="groove-kicker">Request saved</p>
            <h2>{saved.id}</h2>
            <p>
              {saved.venueName} · {saved.date} · {saved.guests} guests · {saved.occasion}
            </p>
            <Link to="/requests">See your requests</Link>
          </section>
        ) : (
          <form className="groove-form" onSubmit={onSubmit}>
            <h2>Request to book</h2>
            <label>
              Date
              <input name="date" type="date" required min={new Date().toISOString().slice(0, 10)} />
            </label>
            <label>
              Guests
              <input
                name="guests"
                type="number"
                min={1}
                max={venue.capacity}
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                required
              />
            </label>
            <label>
              Occasion
              <select name="occasion" defaultValue={bookingOccasions[0]}>
                {bookingOccasions.map((occasion) => (
                  <option key={occasion} value={occasion}>
                    {occasion}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Name
              <input name="name" type="text" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required maxLength={120} />
            </label>
            <label>
              Phone <span>optional</span>
              <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
            </label>
            <label className="is-wide">
              Notes
              <textarea
                name="notes"
                rows={4}
                maxLength={500}
                placeholder="Timing, setup, or dietary needs"
              />
            </label>
            {error && (
              <p className="groove-form__error" role="alert">
                {error}
              </p>
            )}
            <button type="submit">Send booking request</button>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
