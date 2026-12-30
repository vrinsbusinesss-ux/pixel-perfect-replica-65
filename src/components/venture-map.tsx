import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MapboxMap, Marker } from "mapbox-gl";

import {
  APPROACH_CAMERA,
  ARRIVAL_CAMERA,
  ARRIVAL_FLIGHT_MS,
  distanceKm,
  type Atmosphere,
  type GroovFog,
} from "@/lib/groov-atmosphere";
import { glyphMarkup, kindById } from "@/lib/groov-kinds";
import type { VenturePlace } from "@/lib/venture-data";

type MarkerEntry = { marker: Marker; element: HTMLButtonElement };

const TOKEN = import.meta.env["VITE_LOVABLE_CONNECTOR_MAPBOX_PUBLIC_TOKEN"] as string | undefined;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function applyFog(map: MapboxMap, fog: GroovFog) {
  map.setFog(fog);
}

function applyLight(map: MapboxMap, preset: Atmosphere["lightPreset"]) {
  try {
    map.setConfigProperty("basemap", "lightPreset", preset);
  } catch {
    /* Classic satellite styles have no basemap config. */
  }
}

async function addKindImages(map: MapboxMap) {
  const kinds = ["festival", "restaurant", "nightlife", "market", "live-music", "sport", "beach", "food", "car-meet", "luxury", "culture", "outdoors"] as const;
  await Promise.all(
    kinds.map(
      (kind) =>
        new Promise<void>((resolve) => {
          const accent = kindById(kind).accent;
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="18" fill="rgba(12,10,8,0.72)" stroke="${accent}" stroke-width="1.4"/>
            <g transform="translate(20 20)">${glyphMarkup(kind)}</g>
          </svg>`;
          const image = new Image(64, 64);
          image.onload = () => {
            if (!map.hasImage(`venture-${kind}`)) map.addImage(`venture-${kind}`, image, { pixelRatio: 2 });
            resolve();
          };
          image.onerror = () => resolve();
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }),
    ),
  );
}

function ensureRouteLayers(map: MapboxMap) {
  if (map.getSource("venture-route")) return;
  map.addSource("venture-route", {
    type: "geojson",
    data: { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: {} },
  });
  map.addLayer({
    id: "venture-route-glow",
    type: "line",
    source: "venture-route",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#e2b56a", "line-width": 10, "line-opacity": 0.28, "line-blur": 0.45 },
  });
  map.addLayer({
    id: "venture-route-line",
    type: "line",
    source: "venture-route",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#f6edd8", "line-width": 2.5, "line-opacity": 0.95 },
  });
}

export function VentureMap({
  places,
  visibleIds,
  selectedId,
  hoveredId,
  sequence,
  replayToken,
  atmosphere,
  routeToken,
  onReady,
  onFailed,
  onArrived,
  onSelect,
  onHover,
  onPitch,
  onRouteReady,
}: {
  places: VenturePlace[];
  visibleIds: Set<string>;
  selectedId: string | null;
  hoveredId: string | null;
  sequence: "holding" | "gliding" | "present";
  replayToken: number;
  atmosphere: Atmosphere;
  routeToken: number;
  onReady: () => void;
  onFailed: () => void;
  onArrived: () => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onPitch: (pitch: number) => void;
  onRouteReady: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markersRef = useRef<Map<string, MarkerEntry>>(new Map());
  const readyRef = useRef(false);
  const callbacks = useRef({ onReady, onFailed, onArrived, onSelect, onHover, onPitch, onRouteReady });
  const placesRef = useRef(places);
  const visibleRef = useRef(visibleIds);
  const selectedRef = useRef(selectedId);
  const atmosphereRef = useRef(atmosphere);

  useEffect(() => {
    callbacks.current = { onReady, onFailed, onArrived, onSelect, onHover, onPitch, onRouteReady };
    placesRef.current = places;
    visibleRef.current = visibleIds;
    selectedRef.current = selectedId;
    atmosphereRef.current = atmosphere;
  });

  useEffect(() => {
    let cancelled = false;
    let map: MapboxMap | null = null;
    const markers = new Map<string, MarkerEntry>();
    if (!TOKEN || !containerRef.current) {
      callbacks.current.onFailed();
      return;
    }

    const fail = () => {
      if (!cancelled && !readyRef.current) callbacks.current.onFailed();
    };

    void import("mapbox-gl")
      .then(async ({ default: mapboxgl }) => {
        if (cancelled || !containerRef.current) return;
        mapboxgl.accessToken = TOKEN;
        const instance = new mapboxgl.Map({
          container: containerRef.current,
          style: "mapbox://styles/mapbox/standard-satellite",
          config: {
            basemap: {
              lightPreset: atmosphereRef.current.lightPreset,
              showPlaceLabels: false,
              showPointOfInterestLabels: false,
              showRoadLabels: false,
              showTransitLabels: false,
              show3dObjects: true,
            },
          },
          projection: "globe",
          center: APPROACH_CAMERA.center,
          zoom: APPROACH_CAMERA.zoom,
          pitch: APPROACH_CAMERA.pitch,
          bearing: APPROACH_CAMERA.bearing,
          minZoom: 1.4,
          maxZoom: 17,
          maxPitch: 70,
          attributionControl: true,
          logoPosition: "bottom-left",
          cooperativeGestures: false,
          fadeDuration: 300,
          antialias: true,
        });
        map = instance;
        mapRef.current = instance;
        instance.addControl(new mapboxgl.NavigationControl({ visualizePitch: true, showZoom: true }), "bottom-left");

        const timeout = window.setTimeout(() => {
          if (!instance.isStyleLoaded()) {
            instance.setStyle("mapbox://styles/mapbox/satellite-streets-v12");
          }
        }, 9000);
        const failTimer = window.setTimeout(fail, 18000);

        const install = () => {
          if (cancelled) return;
          applyLight(instance, atmosphereRef.current.lightPreset);
          applyFog(instance, atmosphereRef.current.approachFog);
          if (!instance.getTerrain()) {
            try {
              if (!instance.getSource("venture-dem")) {
                instance.addSource("venture-dem", {
                  type: "raster-dem",
                  url: "mapbox://mapbox.mapbox-terrain-dem-v1",
                  tileSize: 512,
                  maxzoom: 14,
                });
              }
              instance.setTerrain({ source: "venture-dem", exaggeration: 1.35 });
            } catch {
              /* Standard styles already carry terrain. */
            }
          }
          void addKindImages(instance).then(() => {
            if (cancelled) return;
            placesRef.current.forEach((place) => {
              const element = document.createElement("button");
              element.type = "button";
              element.className = `vx-marker motion-${place.motion}`;
              element.setAttribute("aria-label", `Open ${place.name}`);
              const ripple = document.createElement("span");
              ripple.className = "vx-marker__ripple";
              const jewel = document.createElement("span");
              jewel.className = "vx-marker__jewel";
              jewel.style.setProperty("--accent", kindById(place.kind).accent);
              element.append(ripple, jewel);
              element.addEventListener("click", (event) => {
                event.stopPropagation();
                pressMarker(element);
                callbacks.current.onSelect(place.id);
              });
              element.addEventListener("mouseenter", () => callbacks.current.onHover(place.id));
              element.addEventListener("mouseleave", () => callbacks.current.onHover(null));
              const marker = new mapboxgl.Marker({ element, anchor: "center" })
                .setLngLat(place.coordinates)
                .addTo(instance);
              markers.set(place.id, { marker, element });
            });
            markersRef.current = markers;
            ensureRouteLayers(instance);
            syncVisibility(markers, visibleRef.current);
            readyRef.current = true;
            window.clearTimeout(timeout);
            window.clearTimeout(failTimer);
            instance.resize();
            callbacks.current.onReady();
            callbacks.current.onPitch(instance.getPitch());
          });
        };

        instance.on("style.load", install);
        instance.on("pitch", () => callbacks.current.onPitch(instance.getPitch()));
        instance.on("error", (event) => {
          const status = (event.error as { status?: number }).status;
          if (!readyRef.current && (status === 401 || status === 403)) fail();
        });
      })
      .catch((error: unknown) => {
        console.error("Venture map failed to load.", error);
        fail();
      });

    return () => {
      cancelled = true;
      readyRef.current = false;
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      map?.remove();
      mapRef.current = null;
      markersRef.current = new Map();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || sequence !== "gliding") return;
    if (reducedMotion()) {
      map.jumpTo(ARRIVAL_CAMERA);
      onArrived();
      return;
    }
    map.flyTo({ ...ARRIVAL_CAMERA, duration: ARRIVAL_FLIGHT_MS, curve: 1.5, essential: false });
    const finish = () => onArrived();
    map.once("moveend", finish);
    return () => {
      map.off("moveend", finish);
    };
  }, [sequence, replayToken, onArrived]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || sequence !== "holding" || replayToken === 0) return;
    map.stop();
    map.jumpTo(APPROACH_CAMERA);
    applyFog(map, atmosphere.approachFog);
  }, [sequence, replayToken, atmosphere]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || sequence === "holding") return;
    applyLight(map, atmosphere.lightPreset);
    if (sequence === "present") applyFog(map, atmosphere.fog);
  }, [atmosphere, sequence]);

  useEffect(() => {
    syncVisibility(markersRef.current, visibleIds);
  }, [visibleIds]);

  useEffect(() => {
    const selected = places.find((place) => place.id === selectedId) ?? null;
    const hovered = places.find((place) => place.id === hoveredId) ?? null;
    const focus = hovered ?? selected;
    markersRef.current.forEach(({ element }, id) => {
      const place = places.find((item) => item.id === id);
      const near = Boolean(focus && place && id !== focus.id && distanceKm(place.coordinates, focus.coordinates) <= 0.3);
      element.classList.toggle("is-selected", id === selectedId);
      element.classList.toggle("is-hovered", id === hoveredId);
      element.classList.toggle("is-near-dim", near);
    });
  }, [hoveredId, places, selectedId]);

  useEffect(() => {
    const map = mapRef.current;
    const place = places.find((item) => item.id === selectedId);
    if (!map || !readyRef.current || !place || sequence !== "present") return;
    const bearingNudge = ((place.id.charCodeAt(0) % 7) - 3);
    const timer = window.setTimeout(() => {
      map.easeTo({
        center: place.coordinates,
        zoom: Math.min(13.2, Math.max(map.getZoom(), 11.8)),
        pitch: 58,
        bearing: map.getBearing() + bearingNudge,
        duration: reducedMotion() ? 0 : 1700,
        easing: (t) => 1 - (1 - t) ** 3,
        essential: true,
      });
    }, reducedMotion() ? 0 : 150);
    return () => window.clearTimeout(timer);
  }, [places, selectedId, sequence]);

  useEffect(() => {
    const map = mapRef.current;
    const place = places.find((item) => item.id === selectedId);
    if (!map || !readyRef.current || !place || routeToken === 0) return;
    let cancelled = false;
    const frame = { id: 0 };

    const draw = async () => {
      const origin = await locateOrigin(place.coordinates);
      const line = await fetchRoute(origin, place.coordinates);
      if (cancelled) return;
      ensureRouteLayers(map);
      const source = map.getSource("venture-route") as GeoJSONSource | undefined;
      if (!source) return;
      const steps = line.length;
      const paint = (count: number) => {
        source.setData({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: line.slice(0, Math.max(2, count)) },
        });
      };
      if (reducedMotion()) {
        paint(steps);
        onRouteReady();
        return;
      }
      const started = performance.now();
      const run = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - started) / 2200);
        paint(Math.ceil(progress * steps));
        if (progress < 1) frame.id = requestAnimationFrame(run);
        else onRouteReady();
      };
      frame.id = requestAnimationFrame(run);
      const bounds = line.reduce(
        (box, point) => [
          [Math.min(box[0][0], point[0]), Math.min(box[0][1], point[1])],
          [Math.max(box[1][0], point[0]), Math.max(box[1][1], point[1])],
        ] as [[number, number], [number, number]],
        [line[0] ?? origin, line[0] ?? origin] as [[number, number], [number, number]],
      );
      map.fitBounds(bounds, { padding: { top: 90, right: 520, bottom: 80, left: 70 }, duration: 1600, maxZoom: 13.5 });
    };

    void draw();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame.id);
    };
  }, [onRouteReady, places, routeToken, selectedId]);

  return <div className="vx-map" ref={containerRef} aria-label="Map of South Africa" />;
}

function pressMarker(element: HTMLButtonElement) {
  element.classList.remove("is-release");
  element.classList.add("is-pressed");
  window.setTimeout(() => {
    element.classList.remove("is-pressed");
    element.classList.add("is-release");
    element.querySelector(".vx-marker__ripple")?.classList.remove("is-on");
    window.requestAnimationFrame(() => element.querySelector(".vx-marker__ripple")?.classList.add("is-on"));
  }, 60);
}

function syncVisibility(markers: Map<string, MarkerEntry>, visibleIds: Set<string>) {
  markers.forEach(({ element }, id) => {
    const visible = visibleIds.has(id);
    element.classList.toggle("is-filtered", !visible);
    element.toggleAttribute("hidden", !visible);
  });
}

function locateOrigin(destination: [number, number]) {
  return new Promise<[number, number]>((resolve) => {
    if (!navigator.geolocation) {
      resolve([destination[0] - 0.04, destination[1] + 0.03]);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve([position.coords.longitude, position.coords.latitude]),
      () => resolve([destination[0] - 0.045, destination[1] + 0.028]),
      { enableHighAccuracy: false, timeout: 2500, maximumAge: 60000 },
    );
  });
}

async function fetchRoute(origin: [number, number], destination: [number, number]) {
  const fallback = arc(origin, destination);
  if (!TOKEN) return fallback;
  try {
    const path = `${origin[0]},${origin[1]};${destination[0]},${destination[1]}`;
    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${path}?geometries=geojson&overview=full&access_token=${TOKEN}`,
    );
    if (!response.ok) return fallback;
    const payload = (await response.json()) as {
      routes?: Array<{ geometry?: { coordinates?: Array<[number, number]> } }>;
    };
    const coordinates = payload.routes?.[0]?.geometry?.coordinates;
    return coordinates && coordinates.length > 1 ? coordinates : fallback;
  } catch {
    return fallback;
  }
}

function arc(origin: [number, number], destination: [number, number]) {
  return Array.from({ length: 48 }, (_, index) => {
    const t = index / 47;
    return [
      origin[0] + (destination[0] - origin[0]) * t,
      origin[1] + (destination[1] - origin[1]) * t,
    ] as [number, number];
  });
}
