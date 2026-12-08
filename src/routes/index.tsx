import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Map as MapboxMap, Marker } from "mapbox-gl";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Compass, Heart, MapPin, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { placeCategories, venturePlaces, type VenturePlace } from "@/lib/venture-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Explore South Africa | Project Venture" },
      {
        name: "description",
        content: "Discover South African places, culture, food and events through one living map.",
      },
      { property: "og:title", content: "Explore South Africa | Project Venture" },
      {
        property: "og:description",
        content: "Discover South African places, culture, food and events through one living map.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type MapStatus = "loading" | "ready" | "unavailable";
type MarkerEntry = { marker: Marker; element: HTMLButtonElement };

function Index() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof placeCategories)[number]>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [savedOnly, setSavedOnly] = useState(false);

  const filteredPlaces = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return venturePlaces.filter((place) => {
      const matchesCategory = category === "All" || place.category === category;
      const matchesSaved = !savedOnly || savedIds.has(place.id);
      const searchableText = `${place.name} ${place.city} ${place.province} ${place.category}`;
      const matchesQuery = !searchTerm || searchableText.toLowerCase().includes(searchTerm);

      return matchesCategory && matchesSaved && matchesQuery;
    });
  }, [category, query, savedIds, savedOnly]);

  const selectedPlace = venturePlaces.find((place) => place.id === selectedId) ?? null;
  const onSelectPlace = useCallback((placeId: string) => setSelectedId(placeId), []);
  const cityCount = new Set(venturePlaces.map((place) => place.city)).size;

  useEffect(() => {
    if (selectedId && !filteredPlaces.some((place) => place.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filteredPlaces, selectedId]);

  const toggleSaved = (placeId: string) => {
    setSavedIds((current) => {
      const next = new Set(current);
      if (next.has(placeId)) {
        next.delete(placeId);
      } else {
        next.add(placeId);
      }
      return next;
    });
  };

  return (
    <main className="venture-app">
      <SouthAfricaMap
        visiblePlaces={filteredPlaces}
        selectedPlace={selectedPlace}
        onSelect={onSelectPlace}
      />
      <div className="venture-map-wash" aria-hidden="true" />

      <header className="venture-topbar">
        <Link to="/" className="venture-brand" aria-label="Project Venture home">
          <span className="venture-brand__mark">
            <Compass aria-hidden="true" />
          </span>
          <span className="venture-brand__wordmark">venture</span>
          <span className="venture-brand__region">SOUTH AFRICA</span>
        </Link>

        <div className="venture-search">
          <Search className="venture-search__icon" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search places, cities and experiences"
            aria-label="Search places, cities and experiences"
            className="venture-search__input"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="venture-search__clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>

        <Button
          type="button"
          variant={savedOnly ? "default" : "outline"}
          className="venture-saved-control"
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly((current) => !current)}
        >
          <Heart aria-hidden="true" className={savedOnly ? "is-filled" : undefined} />
          <span>Saved</span>
          {savedIds.size > 0 && <span className="venture-saved-count">{savedIds.size}</span>}
        </Button>
      </header>

      <nav className="venture-filters" aria-label="Filter places by type">
        {placeCategories.map((item) => (
          <Button
            key={item}
            type="button"
            variant={category === item ? "default" : "outline"}
            size="sm"
            className="venture-filter"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </nav>

      <aside className="venture-panel" aria-label="Places to explore">
        <div className="venture-panel__header">
          <p className="venture-overline">
            <span className="venture-overline__dot" />
            A MAP OF POSSIBILITIES
          </p>
          <h1>Explore South Africa</h1>
          <p className="venture-panel__summary">
            {filteredPlaces.length} {filteredPlaces.length === 1 ? "place" : "places"} across {cityCount} cities and regions
          </p>
        </div>

        {selectedPlace && (
          <SelectedPlace
            place={selectedPlace}
            isSaved={savedIds.has(selectedPlace.id)}
            onClose={() => setSelectedId(null)}
            onToggleSaved={() => toggleSaved(selectedPlace.id)}
          />
        )}

        {filteredPlaces.length > 0 ? (
          <div className="venture-place-list" aria-label="Matching places">
            {filteredPlaces.map((place) => (
              <PlaceRow
                key={place.id}
                place={place}
                isSelected={place.id === selectedId}
                isSaved={savedIds.has(place.id)}
                onSelect={() => setSelectedId(place.id)}
                onToggleSaved={() => toggleSaved(place.id)}
              />
            ))}
          </div>
        ) : (
          <div className="venture-empty-state">
            <MapPin aria-hidden="true" />
            <p>No places match this search.</p>
            {savedOnly && savedIds.size === 0 && <span>Save a place to start your list.</span>}
          </div>
        )}

        <div className="venture-panel__footer">
          <span>Discoveries, connected by place</span>
          <span>{filteredPlaces.length.toString().padStart(2, "0")}</span>
        </div>
      </aside>
    </main>
  );
}

function PlaceRow({
  place,
  isSelected,
  isSaved,
  onSelect,
  onToggleSaved,
}: {
  place: VenturePlace;
  isSelected: boolean;
  isSaved: boolean;
  onSelect: () => void;
  onToggleSaved: () => void;
}) {
  return (
    <div className={`venture-place-row${isSelected ? " is-selected" : ""}`}>
      <Button
        type="button"
        variant="ghost"
        className="venture-place-row__main"
        aria-pressed={isSelected}
        onClick={onSelect}
      >
        <span className="venture-place-row__copy">
          <span className="venture-place-row__name">{place.name}</span>
          <span className="venture-place-row__meta">
            {place.city} <span aria-hidden="true">·</span> {place.category}
          </span>
        </span>
        <ChevronRight className="venture-place-row__arrow" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`venture-place-row__save${isSaved ? " is-saved" : ""}`}
        aria-label={`${isSaved ? "Remove" : "Save"} ${place.name}`}
        aria-pressed={isSaved}
        onClick={onToggleSaved}
      >
        <Heart aria-hidden="true" />
      </Button>
    </div>
  );
}

function SelectedPlace({
  place,
  isSaved,
  onClose,
  onToggleSaved,
}: {
  place: VenturePlace;
  isSaved: boolean;
  onClose: () => void;
  onToggleSaved: () => void;
}) {
  return (
    <section className="venture-selected-place" aria-label={`Selected place: ${place.name}`}>
      <div className="venture-selected-place__topline">
        <span>{place.city.toUpperCase()} · {place.province.toUpperCase()}</span>
        <div className="venture-selected-place__actions">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={`venture-place-row__save${isSaved ? " is-saved" : ""}`}
            aria-label={`${isSaved ? "Remove" : "Save"} ${place.name}`}
            aria-pressed={isSaved}
            onClick={onToggleSaved}
          >
            <Heart aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="venture-place-row__save"
            aria-label="Close place details"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
      <p className="venture-selected-place__category">{place.category}</p>
      <h2>{place.name}</h2>
      <p className="venture-selected-place__description">{place.description}</p>
    </section>
  );
}

function SouthAfricaMap({
  visiblePlaces,
  selectedPlace,
  onSelect,
}: {
  visiblePlaces: VenturePlace[];
  selectedPlace: VenturePlace | null;
  onSelect: (placeId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markersRef = useRef<Map<string, MarkerEntry>>(new Map());
  const onSelectRef = useRef(onSelect);
  const [mapStatus, setMapStatus] = useState<MapStatus>("loading");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    let map: MapboxMap | null = null;
    const markers = new Map<string, MarkerEntry>();
    const publicToken = import.meta.env["VITE_LOVABLE_CONNECTOR_MAPBOX_PUBLIC_TOKEN"];

    if (!publicToken || !containerRef.current) {
      setMapStatus("unavailable");
      return;
    }

    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !containerRef.current) return;

        mapboxgl.accessToken = publicToken;
        const mapInstance = new mapboxgl.Map({
          container: containerRef.current,
          style: "mapbox://styles/mapbox/light-v11",
          center: [24.7, -29.2],
          zoom: 4.2,
          minZoom: 3.4,
          maxZoom: 16,
          attributionControl: true,
          cooperativeGestures: true,
          fadeDuration: 250,
        });
        map = mapInstance;
        mapRef.current = mapInstance;
        mapInstance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");

        mapInstance.once("load", () => {
          if (cancelled) return;

          venturePlaces.forEach((place) => {
            const element = document.createElement("button");
            element.type = "button";
            element.className = "venture-map-marker";
            element.setAttribute("aria-label", `Show ${place.name} on the map`);
            element.title = place.name;

            const pin = document.createElement("span");
            pin.className = "venture-map-marker__pin";
            const dot = document.createElement("span");
            dot.className = "venture-map-marker__dot";
            pin.append(dot);
            element.append(pin);
            element.addEventListener("click", (event) => {
              event.stopPropagation();
              onSelectRef.current(place.id);
            });

            const marker = new mapboxgl.Marker({ element, anchor: "bottom" })
              .setLngLat(place.coordinates)
              .addTo(mapInstance);
            markers.set(place.id, { marker, element });
          });

          markersRef.current = markers;
          const isMobile = window.matchMedia("(max-width: 760px)").matches;
          mapInstance.fitBounds(
            [
              [16.3, -35.2],
              [33.3, -22.0],
            ],
            {
              padding: {
                top: isMobile ? 174 : 124,
                right: isMobile ? 30 : 58,
                bottom: isMobile ? 286 : 42,
                left: isMobile ? 30 : 382,
              },
              maxZoom: 5.4,
              duration: 0,
            },
          );
          setMapStatus("ready");
        });

        mapInstance.on("error", () => {
          if (!cancelled && !mapInstance.isStyleLoaded()) setMapStatus("unavailable");
        });
      })
      .catch((error: unknown) => {
        console.error("The Project Venture map could not be loaded.", error);
        if (!cancelled) setMapStatus("unavailable");
      });

    return () => {
      cancelled = true;
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      map?.remove();
      mapRef.current = null;
      markersRef.current = new Map();
    };
  }, []);

  useEffect(() => {
    const visibleIds = new Set(visiblePlaces.map((place) => place.id));
    markersRef.current.forEach(({ element }, placeId) => {
      const isVisible = visibleIds.has(placeId);
      element.classList.toggle("is-filtered", !isVisible);
      element.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
  }, [visiblePlaces]);

  useEffect(() => {
    markersRef.current.forEach(({ element }, placeId) => {
      element.classList.toggle("is-selected", placeId === selectedPlace?.id);
    });

    const map = mapRef.current;
    if (!map || !selectedPlace || mapStatus !== "ready") return;

    map.flyTo({
      center: selectedPlace.coordinates,
      zoom: Math.max(map.getZoom(), 12),
      speed: 0.85,
      curve: 1.25,
      essential: true,
    });
  }, [mapStatus, selectedPlace]);

  return (
    <>
      <div className="venture-map" ref={containerRef} aria-label="Map of South Africa" />
      {mapStatus !== "ready" && (
        <div className={`venture-map-status is-${mapStatus}`} role="status" aria-live="polite">
          {mapStatus === "loading" ? "Preparing the map" : "Map imagery is unavailable"}
        </div>
      )}
    </>
  );
}