import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, MapPin, Users } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { VenueArt } from "@/components/venue-art";
import { placeCategories, priceLabel, venturePlaces, type PlaceCategory } from "@/lib/venture-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Groove | Book venues across South Africa" },
      {
        name: "description",
        content:
          "Groove is where you book restaurants, parties, festivals and private rooms across South Africa.",
      },
      { property: "og:title", content: "Groove | Book venues across South Africa" },
      {
        property: "og:description",
        content:
          "Find a table, a party room or a festival ground from Cape Town to Durban and send a booking request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const featuredIds = [
  "lanzerac",
  "maboneng",
  "kirstenbosch",
  "ushaka",
  "old-biscuit-mill",
  "market-theatre",
];

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof placeCategories)[number]>("All");
  const cities = useMemo(() => [...new Set(venturePlaces.map((place) => place.city))], []);
  const featured = featuredIds
    .map((id) => venturePlaces.find((place) => place.id === id))
    .filter((place) => place !== undefined);

  return (
    <div className="groove-page">
      <div className="groove-night">
        <SiteHeader tone="ink" />
        <section className="groove-hero">
          <div className="groove-hero__copy">
            <p className="groove-kicker">South Africa · venues</p>
            <h1>Book the room. Bring the night.</h1>
            <p className="groove-lede">
              Groove is a map of places you can actually book — restaurants, parties, festivals and
              private rooms from the Cape to KwaZulu-Natal.
            </p>
            <form
              className="groove-search"
              onSubmit={(event) => {
                event.preventDefault();
                const trimmed = query.trim();
                void navigate({
                  to: "/explore",
                  search: {
                    ...(trimmed ? { q: trimmed } : {}),
                    ...(category === "All" ? {} : { category }),
                  },
                });
              }}
            >
              <label>
                <span>City or venue</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cape Town, Durban, Stellenbosch"
                  aria-label="Search by city or venue"
                />
              </label>
              <label>
                <span>Type</span>
                <select
                  value={category}
                  aria-label="Venue type"
                  onChange={(event) =>
                    setCategory(event.target.value as (typeof placeCategories)[number])
                  }
                >
                  {placeCategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit">
                Search venues
                <ArrowRight aria-hidden="true" />
              </button>
            </form>
            <ul className="groove-city-row">
              {cities.map((city) => (
                <li key={city}>
                  <Link to="/explore" search={{ q: city }}>
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="groove-hero__stage">
            <VenueArt category="Festivals" seed="hero" label="Festival artwork" />
            <article className="groove-ticket">
              <p>Sample listing</p>
              <strong>Lanzerac Wine Estate</strong>
              <span>Stellenbosch · from R650 / guest</span>
            </article>
          </div>
        </section>
      </div>
      <main>
        <section className="groove-band" aria-label="Venue types">
          {(placeCategories.filter((item) => item !== "All") as PlaceCategory[]).map((item) => {
            const count = venturePlaces.filter((place) => place.category === item).length;
            return (
              <Link key={item} to="/explore" search={{ category: item }} className="groove-type">
                <VenueArt category={item} seed={item} label="" />
                <div>
                  <h2>{item}</h2>
                  <p>{count} places to book</p>
                </div>
              </Link>
            );
          })}
        </section>

        <section className="groove-section" aria-labelledby="featured-heading">
          <div className="groove-section__head">
            <div>
              <p className="groove-kicker">On the map</p>
              <h2 id="featured-heading">Venues ready for a request</h2>
            </div>
            <Link to="/explore">Open the map</Link>
          </div>
          <div className="groove-grid">
            {featured.map((place) => (
              <Link
                key={place.id}
                to="/venues/$venueId"
                params={{ venueId: place.id }}
                className="groove-card"
              >
                <VenueArt category={place.category} seed={place.id} label="" />
                <div className="groove-card__body">
                  <p>{place.category}</p>
                  <h3>{place.name}</h3>
                  <p className="groove-card__meta">
                    <MapPin aria-hidden="true" />
                    {place.city}
                    <Users aria-hidden="true" />
                    {place.capacity.toLocaleString("en-ZA")}
                  </p>
                  <strong>{priceLabel(place)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section
          className="groove-section groove-steps"
          id="how-it-works"
          aria-labelledby="how-heading"
        >
          <div>
            <p className="groove-kicker">How Groove works</p>
            <h2 id="how-heading">Find a place. Ask for the date. Keep the reference.</h2>
          </div>
          <ol>
            <li>
              <span>01</span>
              <h3>Look across the country</h3>
              <p>
                Search restaurants, parties, festivals and private rooms on one South Africa map.
              </p>
            </li>
            <li>
              <span>02</span>
              <h3>Send a booking request</h3>
              <p>
                Choose a date, guest count and occasion. No payment is taken on this sample site.
              </p>
            </li>
            <li>
              <span>03</span>
              <h3>Hold the reference</h3>
              <p>
                Your request is saved on this device with a Groove reference until a host confirms
                it.
              </p>
            </li>
          </ol>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
