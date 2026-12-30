import { useEffect, useRef, useState } from "react";
import type { Map as MapboxMap, Marker } from "mapbox-gl";

import { venturePlaces, type VenturePlace } from "@/lib/venture-data";

type MapStatus = "loading" | "ready" | "unavailable";
type MarkerEntry = { marker: Marker; element: HTMLButtonElement };

export function SouthAfricaMap({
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
        mapInstance.addControl(
          new mapboxgl.NavigationControl({ showCompass: false }),
          "bottom-right",
        );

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
        console.error("The Groove map could not be loaded.", error);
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
      <div className="venture-map" ref={containerRef} aria-label="Map of South African venues" />
      {mapStatus !== "ready" && (
        <div className={`venture-map-status is-${mapStatus}`} role="status" aria-live="polite">
          {mapStatus === "loading" ? "Preparing the map" : "Map imagery is unavailable"}
        </div>
      )}
    </>
  );
}
