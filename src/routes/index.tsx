import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import type { Map as MapboxMap } from "mapbox-gl";

import { grooveCategories, groovePlaces, type GroovePlace } from "@/lib/venture-data";
import "@/groove.css";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Project Groove | Find your next good time" },
      {
        name: "description",
        content:
          "Discover restaurants, nightlife and events across South Africa with Project Groove.",
      },
      { property: "og:title", content: "Project Groove | Find your next good time" },
      {
        property: "og:description",
        content:
          "Discover restaurants, nightlife and events across South Africa with Project Groove.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof grooveCategories)[number]>("All spots");

  const places = useMemo(() => {
    const term = search.trim().toLowerCase();
    return groovePlaces.filter(
      (place) =>
        (category === "All spots" || place.grooveCategory === category) &&
        (!term ||
          `${place.name} ${place.city} ${place.province} ${place.grooveCategory}`
            .toLowerCase()
            .includes(term)),
    );
  }, [category, search]);

  const browseCategory = (nextCategory: (typeof grooveCategories)[number]) => {
    setCategory(nextCategory);
    setQuery("");
    setSearch("");
    document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="groove">
      <header className="groove-header">
        <a className="groove-logo" href="#home" aria-label="Project Groove home">
          groove<span>.</span>
          <small>PROJECT GROOVE</small>
        </a>
        <nav className="groove-nav" aria-label="Main navigation">
          <a className="active" href="#discover">
            Discover
          </a>
          <a href="#categories">Explore</a>
          <a href="#cities">Our cities</a>
        </nav>
        <a className="header-link" href="#discover">
          Find your groove <ArrowUpRight size={16} />
        </a>
      </header>

      <main id="home">
        <section className="groove-hero">
          <div className="hero-overlay" />
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span /> THE GOOD TIMES START HERE <span />
            </div>
            <h1>
              Go where the
              <br />
              <em>good times</em> are.
            </h1>
            <p>
              Great food, unforgettable nights, and everything in between. Discover your next
              favourite spot in South Africa.
            </p>
            <form
              className="hero-search"
              onSubmit={(event) => {
                event.preventDefault();
                setSearch(query);
                setCategory("All spots");
                document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <MapPin size={20} aria-hidden="true" />
              <label className="sr-only" htmlFor="venue-search">
                Search venues or cities
              </label>
              <input
                id="venue-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Where do you want to go?"
              />
              <button type="submit">
                <Search size={17} /> <span>Explore spots</span>
              </button>
            </form>
            <div className="hero-suggestions">
              POPULAR RIGHT NOW <span>✦</span> Cape Town <span>✦</span> Johannesburg <span>✦</span>{" "}
              Durban
            </div>
          </div>
          <div className="hero-bottom">
            <span>YOUR GUIDE TO GOING OUT IN SOUTH AFRICA</span>
            <a href="#categories">
              SCROLL TO EXPLORE <ArrowDown size={14} />
            </a>
          </div>
        </section>

        <section className="intro-strip" aria-label="About Project Groove">
          <span>GOOD PLACES.</span>
          <Sparkles size={20} />
          <span>GOOD PEOPLE.</span>
          <Sparkles size={20} />
          <span>GOOD TIMES.</span>
        </section>

        <section className="section categories-section" id="categories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</p>
              <h2>
                What&apos;s your <em>kind of groove?</em>
              </h2>
            </div>
            <p>Whatever the occasion, there&apos;s a place for it. Let&apos;s find yours.</p>
          </div>
          <div className="category-grid">
            {[
              {
                title: "Restaurants",
                sub: "For the food lovers",
                image:
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85",
              },
              {
                title: "Nightlife",
                sub: "For the night owls",
                image:
                  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=85",
              },
              {
                title: "Events",
                sub: "For the memory makers",
                image:
                  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=85",
              },
            ].map((item, index) => (
              <button
                className="category-card"
                key={item.title}
                onClick={() => browseCategory(item.title as (typeof grooveCategories)[number])}
                style={{
                  backgroundImage: `linear-gradient(180deg, transparent 25%, rgba(19, 17, 15, .78)), url("${item.image}")`,
                }}
              >
                <span className="category-number">0{index + 1} / 03</span>
                <span className="category-copy">
                  <span>
                    <small>{item.sub}</small>
                    <strong>{item.title}</strong>
                  </span>
                  <span className="round-arrow">
                    <ArrowUpRight size={20} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="section discover-section" id="discover">
          <div className="section-heading discover-heading">
            <div>
              <p className="eyebrow">
                THE GROOVE GUIDE <span>✳</span>
              </p>
              <h2>
                Places worth <em>going out for.</em>
              </h2>
            </div>
            <p>A little inspiration for your next great day or night out.</p>
          </div>
          <div className="filter-row">
            <div className="filter-buttons" aria-label="Filter venues">
              {grooveCategories.map((item) => (
                <button
                  key={item}
                  className={category === item ? "selected" : ""}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <span>
              {places.length} {places.length === 1 ? "spot" : "spots"} to discover
            </span>
          </div>
          {places.length ? (
            <div className="venue-grid">
              {places.map((place) => (
                <VenueCard key={place.id} place={place} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <Compass size={28} />
              <h3>No spots found just yet.</h3>
              <p>Try another city, venue, or category.</p>
              <button
                onClick={() => {
                  setQuery("");
                  setSearch("");
                  setCategory("All spots");
                }}
              >
                See all spots
              </button>
            </div>
          )}
          <p className="sample-note">
            A curated starting point for exploring South Africa. Photos are illustrative; check with
            each venue for current details and bookings.
          </p>
        </section>

        <section className="cities-section" id="cities">
          <div className="cities-copy">
            <p className="eyebrow">GOOD TIMES, ALL OVER MZANSI</p>
            <h2>
              There&apos;s a whole lot
              <br />
              to <em>discover.</em>
            </h2>
            <p>
              From city streets to coastal escapes, the best moments are waiting just around the
              corner.
            </p>
            <a
              href="#discover"
              onClick={() => {
                setCategory("All spots");
                setSearch("");
                setQuery("");
              }}
            >
              Explore all spots <ArrowRight size={17} />
            </a>
          </div>
          <div className="cities-map">
            <GrooveMap />
            <div className="map-label">
              <MapPin size={17} />
              <span>
                MADE FOR DISCOVERING
                <br />
                <strong>South Africa</strong>
              </span>
            </div>
          </div>
        </section>
      </main>
      <footer className="groove-footer">
        <div>
          <a className="groove-logo footer-logo" href="#home">
            groove<span>.</span>
            <small>PROJECT GROOVE</small>
          </a>
          <p>Good times are closer than you think.</p>
        </div>
        <div className="footer-right">
          <p>
            MADE FOR SOUTH AFRICA, WITH LOVE <span>✳</span>
          </p>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </div>
  );
}

function VenueCard({ place }: { place: GroovePlace }) {
  const bookingSearch = `https://www.google.com/search?q=${encodeURIComponent(`${place.name} ${place.city} official bookings`)}`;
  return (
    <article className="venue-card">
      <div className="venue-image">
        <img src={place.image} alt="" loading="lazy" />
        <span>{place.grooveCategory}</span>
        <a
          href={bookingSearch}
          target="_blank"
          rel="noreferrer"
          aria-label={`Find booking information for ${place.name}`}
        >
          <ArrowUpRight size={19} />
        </a>
      </div>
      <div className="venue-meta">
        <span>
          <MapPin size={13} /> {place.city}, {place.province}
        </span>
        <span>✳ GROOVE GUIDE</span>
      </div>
      <h3>{place.name}</h3>
      <p>{place.description}</p>
      <a className="venue-link" href={bookingSearch} target="_blank" rel="noreferrer">
        Find booking information <ArrowRight size={15} />
      </a>
    </article>
  );
}

function GrooveMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const token = import.meta.env["VITE_LOVABLE_CONNECTOR_MAPBOX_PUBLIC_TOKEN"];
    if (!token || !containerRef.current) {
      setUnavailable(true);
      return;
    }

    let cancelled = false;
    let map: MapboxMap | undefined;
    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !containerRef.current) return;
        map = new mapboxgl.Map({
          accessToken: token,
          container: containerRef.current,
          style: "mapbox://styles/mapbox/light-v11",
          center: [25, -29],
          zoom: 3.8,
          cooperativeGestures: true,
        });
        map.on("error", () => {
          if (!cancelled && !map?.isStyleLoaded()) setUnavailable(true);
        });
        groovePlaces.forEach((place) =>
          new mapboxgl.Marker({ color: "#e77050" })
            .setLngLat(place.coordinates)
            .setPopup(new mapboxgl.Popup({ offset: 25 }).setText(place.name))
            .addTo(map!),
        );
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className="groove-map"
        aria-label="Map of featured South African places"
      />
      {unavailable && (
        <div className="map-fallback">
          <Compass size={42} />
          <span>YOUR NEXT ADVENTURE AWAITS</span>
          <strong>
            Find your place
            <br />
            in South Africa.
          </strong>
        </div>
      )}
    </>
  );
}
