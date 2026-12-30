import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Search, X } from "lucide-react";

import { KindGlyph } from "@/components/kind-glyph";
import { VentureDossier } from "@/components/venture-dossier";
import { VentureIntro } from "@/components/venture-intro";
import { VentureMap } from "@/components/venture-map";
import { formatClock, resolveAtmosphere } from "@/lib/groov-atmosphere";
import { placeCategories, venturePlaces } from "@/lib/venture-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Venture — South Africa" },
      { name: "description", content: "A living map of venues, nights and reservations across South Africa." },
      { property: "og:title", content: "Venture — South Africa" },
      { property: "og:description", content: "A living map of venues, nights and reservations across South Africa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Sequence = "holding" | "gliding" | "present";

function Index() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof placeCategories)[number]>("All");
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sequence, setSequence] = useState<Sequence>("holding");
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [pitch, setPitch] = useState(11);
  const [replayToken, setReplayToken] = useState(0);
  const [routeToken, setRouteToken] = useState(0);
  const [routeState, setRouteState] = useState<"idle" | "drawing" | "ready">("idle");
  const [cardReady, setCardReady] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  const atmosphere = useMemo(() => resolveAtmosphere(now ?? new Date()), [now]);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mapReady && !mapFailed) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setSequence("gliding"), reduced ? 280 : 2600);
    return () => window.clearTimeout(timer);
  }, [mapFailed, mapReady, replayToken]);

  useEffect(() => {
    if (sequence !== "gliding" || !mapFailed) return;
    const timer = window.setTimeout(() => setSequence("present"), 700);
    return () => window.clearTimeout(timer);
  }, [mapFailed, sequence]);

  useEffect(() => {
    if (!selectedId || sequence !== "present") {
      setCardReady(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setCardReady(true), reduced ? 0 : 1880);
    return () => window.clearTimeout(timer);
  }, [selectedId, sequence]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return venturePlaces.filter((place) => {
      const matchesCategory = category === "All" || place.category === category;
      const matchesSaved = !savedOnly || savedIds.has(place.id);
      const matchesQuery = !term || `${place.name} ${place.city} ${place.province} ${place.category}`.toLowerCase().includes(term);
      return matchesCategory && matchesSaved && matchesQuery;
    });
  }, [category, query, savedIds, savedOnly]);

  const visibleIds = useMemo(() => new Set(filtered.map((place) => place.id)), [filtered]);
  const selected = venturePlaces.find((place) => place.id === selectedId) ?? null;
  const hovered = venturePlaces.find((place) => place.id === hoveredId) ?? null;

  const selectPlace = useCallback((id: string) => {
    setSelectedId(id);
    setQuery("");
    setRouteToken(0);
    setRouteState("idle");
    setCardReady(false);
  }, []);

  const onReady = useCallback(() => setMapReady(true), []);
  const onFailed = useCallback(() => setMapFailed(true), []);
  const onArrived = useCallback(() => setSequence("present"), []);
  const onPitch = useCallback((value: number) => setPitch(value), []);
  const onRouteReady = useCallback(() => setRouteState("ready"), []);
  const onHover = useCallback((id: string | null) => setHoveredId(id), []);

  const replay = () => {
    setSequence("holding");
    setSelectedId(null);
    setCardReady(false);
    setReplayToken((current) => current + 1);
  };

  return (
    <main className={`vx-app phase-${atmosphere.id}`} data-sequence={sequence}>
      <VentureMap
        places={venturePlaces}
        visibleIds={visibleIds}
        selectedId={selectedId}
        hoveredId={hoveredId}
        sequence={sequence}
        replayToken={replayToken}
        atmosphere={atmosphere}
        routeToken={routeToken}
        onReady={onReady}
        onFailed={onFailed}
        onArrived={onArrived}
        onSelect={selectPlace}
        onHover={onHover}
        onPitch={onPitch}
        onRouteReady={onRouteReady}
      />
      <div className={`vx-clouds${sequence === "holding" ? "" : " is-clearing"}`} aria-hidden="true" />
      <div className="vx-grade" aria-hidden="true" />
      <div className="vx-pitch" style={{ width: `${Math.min(100, (pitch / 60) * 100)}%` }} aria-hidden="true" />
      <VentureIntro phase={sequence} failed={mapFailed} />

      <header className={`vx-chrome${sequence === "holding" ? "" : " is-visible"}`}>
        <Link to="/" className="vx-brand" aria-label="Venture home">
          <span>venture</span>
          <small>South Africa</small>
        </Link>
        <form className="vx-search" role="search" onSubmit={(event) => event.preventDefault()}>
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search venues"
            aria-label="Search venues"
          />
          {query ? (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X aria-hidden="true" />
            </button>
          ) : null}
          {query.trim() ? (
            <div className="vx-results" role="listbox" aria-label="Matching venues">
              {filtered.slice(0, 6).map((place) => (
                <button key={place.id} type="button" onClick={() => selectPlace(place.id)}>
                  <KindGlyph kind={place.kind} />
                  <span>
                    <strong>{place.name}</strong>
                    <em>{place.city}</em>
                  </span>
                </button>
              ))}
              {filtered.length === 0 ? <p>Nothing matches.</p> : null}
            </div>
          ) : null}
        </form>
        <div className="vx-cluster">
          <p className="vx-telemetry">
            <span>{atmosphere.label}</span>
            <span>{now ? formatClock(now) : "—"}</span>
            <span>{Math.round(pitch)}°</span>
            <span>{filtered.length}</span>
          </p>
          <button type="button" className={savedOnly ? "is-on" : ""} aria-pressed={savedOnly} onClick={() => setSavedOnly((current) => !current)}>
            <Heart aria-hidden="true" />
            Saved
          </button>
          {sequence === "present" ? (
            <button type="button" onClick={replay}>Replay arrival</button>
          ) : null}
        </div>
      </header>

      <nav className={`vx-filters${sequence === "present" ? " is-visible" : ""}`} aria-label="Filter venues">
        {placeCategories.map((item) => (
          <FilterButton key={item} item={item} active={category === item} onSelect={setCategory} />
        ))}
      </nav>

      {hovered && hovered.id !== selectedId && sequence === "present" ? (
        <div className="vx-hovercard">
          <KindGlyph kind={hovered.kind} />
          <span>
            <strong>{hovered.name}</strong>
            <em>{hovered.city}</em>
          </span>
        </div>
      ) : null}

      {selected && cardReady ? (
        <VentureDossier
          place={selected}
          places={filtered}
          saved={savedIds.has(selected.id)}
          routeState={routeState}
          onClose={() => setSelectedId(null)}
          onSave={() =>
            setSavedIds((current) => {
              const next = new Set(current);
              if (next.has(selected.id)) next.delete(selected.id);
              else next.add(selected.id);
              return next;
            })
          }
          onSelect={selectPlace}
          onDirections={() => {
            setRouteState("drawing");
            setRouteToken((current) => current + 1);
          }}
        />
      ) : null}

      {mapFailed && sequence === "present" ? (
        <p className="vx-offline" role="status">Map imagery is offline. Search still opens a venue dossier.</p>
      ) : null}
    </main>
  );
}

function FilterButton({
  item,
  active,
  onSelect,
}: {
  item: (typeof placeCategories)[number];
  active: boolean;
  onSelect: (item: (typeof placeCategories)[number]) => void;
}) {
  return (
    <button type="button" className={active ? "is-active" : ""} aria-pressed={active} onClick={() => onSelect(item)}>
      {item}
    </button>
  );
}
