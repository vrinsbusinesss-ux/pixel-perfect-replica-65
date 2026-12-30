import { useEffect, useState, type FormEvent } from "react";
import { Heart, X } from "lucide-react";

import { KindGlyph } from "@/components/kind-glyph";
import type { VenturePlace } from "@/lib/venture-data";
import { nearbyPlaces, storyFor, type VenueStory } from "@/lib/venue-story";

type Reservation = {
  reference: string;
  date: string;
  time: string;
  party: number;
  name: string;
  occasion: string;
};

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function VentureDossier({
  place,
  places,
  saved,
  routeState,
  onClose,
  onSave,
  onSelect,
  onDirections,
}: {
  place: VenturePlace;
  places: VenturePlace[];
  saved: boolean;
  routeState: "idle" | "drawing" | "ready";
  onClose: () => void;
  onSave: () => void;
  onSelect: (id: string) => void;
  onDirections: () => void;
}) {
  const story = storyFor(place);
  const nearby = nearbyPlaces(place, places);
  const [frame, setFrame] = useState(0);
  const [gallery, setGallery] = useState<number | null>(null);
  const [booking, setBooking] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [party, setParty] = useState(2);
  const [date, setDate] = useState(tomorrow);
  const [time, setTime] = useState("19:30");
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("Date night");

  useEffect(() => {
    setFrame(0);
    setGallery(null);
    setBooking(false);
    setReservation(null);
    setName("");
  }, [place.id]);

  useEffect(() => {
    const timer = window.setInterval(() => setFrame((current) => (current + 1) % 3), 9000);
    return () => window.clearInterval(timer);
  }, [place.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (gallery !== null) setGallery(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gallery, onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const guest = name.trim();
    if (!guest) return;
    const reference = `VN-${(hash(place.id + guest + date) % 9000 + 1000).toString()}`;
    setReservation({ reference, date, time, party, name: guest, occasion });
    setBooking(false);
  };

  return (
    <article className={`vx-dossier ${story.grade}`} aria-label={place.name}>
      <div className="vx-dossier__hero">
        {story.frames.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            className={index === frame ? "is-visible" : ""}
            style={{ animationDelay: `${index * 1.4}s` }}
          />
        ))}
        <div className="vx-dossier__shade" />
        <div className="vx-dossier__hero-copy">
          <p>{story.kicker}</p>
          <h2>{place.name}</h2>
          <span>{story.locationLine}</span>
          <span>{story.facts.openUntil}</span>
        </div>
        <div className="vx-dossier__hero-actions">
          <button type="button" className={saved ? "is-saved" : ""} aria-pressed={saved} aria-label={saved ? "Remove saved place" : "Save place"} onClick={onSave}>
            <Heart aria-hidden="true" />
          </button>
          <button type="button" aria-label="Close venue" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="vx-dossier__body">
        <p className="vx-dossier__summary">{story.summary}</p>
        <FactGrid story={story} />

        {reservation ? (
          <section className="vx-hold" aria-live="polite">
            <p>Request prepared</p>
            <strong>{reservation.reference}</strong>
            <span>
              {reservation.name} · {reservation.party} guests · {reservation.date} · {reservation.time}
            </span>
            <span>{reservation.occasion}. Held on this device until the venue confirms.</span>
          </section>
        ) : null}

        {booking ? (
          <form className="vx-book" onSubmit={submit}>
            <label>
              Date
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label>
              Time
              <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            </label>
            <label>
              Guests
              <input type="number" min={1} max={16} value={party} onChange={(event) => setParty(Number(event.target.value))} required />
            </label>
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name for the table" required />
            </label>
            <label>
              Occasion
              <select value={occasion} onChange={(event) => setOccasion(event.target.value)}>
                {["Date night", "Birthday", "Family dinner", "New Year’s Eve", "Business"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="vx-reserve">Hold this table</button>
          </form>
        ) : (
          <button type="button" className="vx-reserve" onClick={() => setBooking(true)}>
            Reserve
          </button>
        )}

        <section className="vx-route-actions">
          <button type="button" onClick={onDirections} disabled={routeState === "drawing"}>
            {routeState === "drawing" ? "Drawing the approach" : "Get directions"}
          </button>
          {routeState === "ready" ? (
            <div className="vx-route-links">
              <a href={`https://waze.com/ul?ll=${place.coordinates[1]},${place.coordinates[0]}&navigate=yes`} target="_blank" rel="noreferrer">Open in Waze</a>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.coordinates[1]},${place.coordinates[0]}`} target="_blank" rel="noreferrer">Open in Google Maps</a>
              <span>Route remains on the Venture map</span>
            </div>
          ) : null}
        </section>

        <section className="vx-gallery" aria-label="Photographs">
          {story.frames.map((src, index) => (
            <button key={src} type="button" className="vx-gallery__card" onClick={() => setGallery(index)}>
              <img src={src} alt={`${place.name} photograph ${index + 1}`} />
            </button>
          ))}
        </section>

        <section className="vx-notes" aria-label="Sample guest notes">
          <header>
            <h3>Guest notes</h3>
            <span>Sample visits for this preview</span>
          </header>
          {story.notes.map((note) => (
            <article key={note.id}>
              <img src={`https://picsum.photos/seed/venture-guest-${note.id}/80/80`} alt="" />
              <div>
                <strong>{note.name}</strong>
                <span>{note.occasion} · {note.visited}</span>
                <p>{note.text}</p>
              </div>
            </article>
          ))}
        </section>

        {nearby.length > 0 ? (
          <section className="vx-nearby" aria-label="Nearby">
            <h3>Build the evening</h3>
            {nearby.map(({ candidate, distance }) => (
              <button key={candidate.id} type="button" onClick={() => onSelect(candidate.id)}>
                <img src={storyFor(candidate).frames[0]} alt="" />
                <span>
                  <strong>{candidate.name}</strong>
                  <em>{distance < 1.2 ? `${Math.max(1, Math.round(distance * 1000))} m walk` : `${distance.toFixed(1)} km`}</em>
                </span>
                <KindGlyph kind={candidate.kind} />
              </button>
            ))}
          </section>
        ) : null}
      </div>

      {gallery !== null ? (
        <div className="vx-lightbox" role="dialog" aria-modal="true" aria-label="Photograph">
          <button type="button" className="vx-lightbox__close" onClick={() => setGallery(null)} aria-label="Close photograph">
            <X aria-hidden="true" />
          </button>
          <img src={story.frames[gallery]} alt={`${place.name} photograph ${gallery + 1}`} />
        </div>
      ) : null}
    </article>
  );
}

function FactGrid({ story }: { story: VenueStory }) {
  const rows = [
    ["Attendance", story.facts.attendance],
    ["Music", story.facts.music],
    ["Dress", story.facts.dress],
    ["Spend", story.facts.spend],
    ["Parking", story.facts.parking],
    ["Access", story.facts.access],
    ["Family", story.facts.family],
    ["Reservation", story.facts.reservation],
    ["Pets", story.facts.pets],
    ["Setting", story.facts.setting],
    ["Age", story.facts.age],
    ["Hours", story.facts.hours],
  ] as const;

  return (
    <dl className="vx-facts">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function hash(value: string) {
  let result = 0;
  for (const char of value) result = (result * 33 + char.charCodeAt(0)) >>> 0;
  return result;
}
