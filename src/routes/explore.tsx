import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Heart, MapPin, Search, X } from "lucide-react";

import { SouthAfricaMap } from "@/components/south-africa-map";
import { GrooveMark } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  isPlaceCategory,
  placeCategories,
  priceLabel,
  venturePlaces,
  type PlaceCategory,
  type VenturePlace,
} from "@/lib/venture-data";

type ExploreSearch = {
  q?: string;
  category?: PlaceCategory;
};

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): ExploreSearch => {
    const query = search["q"];
    const category = search["category"];
    const parsed: ExploreSearch = {};
    if (typeof query === "string" && query.trim()) parsed.q = query;
    if (isPlaceCategory(category)) parsed.category = category;
    return parsed;
  },
  head: () => ({
    meta: [
      { title: "Explore venues | Groove" },
      {
        name: "description",
        content:
          "Search bookable restaurants, parties, festivals and private rooms across South Africa.",
      },
      { property: "og:title", content: "Explore venues | Groove" },
      {
        property: "og:description",
        content: "A living map of venues you can request to book across South Africa.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const search = Route.useSearch();
  const [query, setQuery] = useState(search.q ?? "");
  const [category, setCategory] = useState<(typeof placeCategories)[number]>(
    search.category ?? "All",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    setQuery(search.q ?? "");
    setCategory(search.category ?? "All");
  }, [search.category, search.q]);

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
      if (next.has(placeId)) next.delete(placeId);
      else next.add(placeId);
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
        <Link to="/" className="venture-brand" aria-label="Groove home">
          <span className="venture-brand__mark">
            <GrooveMark />
          </span>
          <span className="venture-brand__wordmark">Groove</span>
          <span className="venture-brand__region">SOUTH AFRICA</span>
        </Link>

        <div className="venture-search">
          <Search className="venture-search__icon" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search venues, cities and occasions"
            aria-label="Search venues, cities and occasions"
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

      <nav className="venture-filters" aria-label="Filter venues by type">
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

      <aside className="venture-panel" aria-label="Venues to book">
        <div className="venture-panel__header">
          <p className="venture-overline">
            <span className="venture-overline__dot" />
            BOOK A PLACE
          </p>
          <h1>Venues in South Africa</h1>
          <p className="venture-panel__summary">
            {filteredPlaces.length} {filteredPlaces.length === 1 ? "venue" : "venues"} across{" "}
            {cityCount} cities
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
          <div className="venture-place-list" aria-label="Matching venues">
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
            <p>No venues match this search.</p>
            {savedOnly && savedIds.size === 0 && <span>Save a venue to start your list.</span>}
          </div>
        )}

        <div className="venture-panel__footer">
          <span>Requests, not instant checkout</span>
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
    <section className="venture-selected-place" aria-label={`Selected venue: ${place.name}`}>
      <div className="venture-selected-place__topline">
        <span>
          {place.city.toUpperCase()} · {place.province.toUpperCase()}
        </span>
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
            aria-label="Close venue details"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
      <p className="venture-selected-place__category">{place.category}</p>
      <h2>{place.name}</h2>
      <p className="venture-selected-place__description">{place.description}</p>
      <p className="venture-selected-place__price">
        {priceLabel(place)} · {place.capacity.toLocaleString("en-ZA")} guests
      </p>
      <Button asChild className="venture-book-link">
        <Link to="/venues/$venueId" params={{ venueId: place.id }}>
          Request this venue
        </Link>
      </Button>
    </section>
  );
}
