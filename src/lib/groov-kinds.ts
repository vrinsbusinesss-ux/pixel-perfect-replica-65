export const groovKinds = [
  { id: "festival", label: "Festivals", accent: "#e2b56a" },
  { id: "restaurant", label: "Restaurants", accent: "#d7a07a" },
  { id: "nightlife", label: "Nightlife", accent: "#d8c08a" },
  { id: "market", label: "Markets", accent: "#c6b07a" },
  { id: "live-music", label: "Live music", accent: "#e0a06a" },
  { id: "sport", label: "Sport", accent: "#c9b56a" },
  { id: "beach", label: "Beach", accent: "#b7c4b4" },
  { id: "food", label: "Food", accent: "#d8926a" },
  { id: "car-meet", label: "Car meets", accent: "#c8c2b4" },
  { id: "luxury", label: "Luxury", accent: "#e6d3a1" },
  { id: "culture", label: "Culture", accent: "#d2bea4" },
  { id: "outdoors", label: "Outdoors", accent: "#b7c49a" },
] as const;

export type GroovKind = (typeof groovKinds)[number]["id"];
export type PlaceCategory = (typeof groovKinds)[number]["label"];

export const placeCategories = ["All", ...groovKinds.map((kind) => kind.label)] as const;

const glyphPaths: Record<GroovKind, readonly string[]> = {
  festival: ["M6 19V7", "M6 7l6 3.2L18 7", "M18 7v12"],
  restaurant: ["M8 10.5h8a4 4 0 0 1-8 0z", "M6.5 16.5h11"],
  nightlife: ["M15.5 5.5a6.8 6.8 0 1 0 0 13 5.2 5.2 0 0 1 0-13z"],
  market: ["M4 10.5 12 5l8 5.5", "M6.5 10.5V19h11v-8.5"],
  "live-music": ["M9 17.5a2.2 2.2 0 1 1-1.6-2.1V6.2L18 4.2v8.6", "M18 15.2a2.2 2.2 0 1 1-1.6-2.1"],
  sport: ["M12 5.2a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6z", "M5.4 12h13.2", "M12 5.4c2 2.2 2 11 0 13.2", "M12 5.4c-2 2.2-2 11 0 13.2"],
  beach: ["M3.5 15.5c2.2-2.1 4.2-2.1 6.4 0s4.2 2.1 6.4 0 4.2-2.1 4.2 0", "M12 14.2V6.2"],
  food: ["M6 12.2h12c0 3.8-2.2 6-6 6s-6-2.2-6-6z", "M8 12.2c.8-2.8 7.2-2.8 8 0"],
  "car-meet": ["M5 15.2h14.2v2.4H5z", "M6.4 15.2 8.2 11h7.6l1.8 4.2", "M8 17.6h.1", "M16 17.6h.1"],
  luxury: ["M12 3.8 19.2 11 12 20.2 4.8 11z"],
  culture: ["M4.5 9.2h15L12 4.2z", "M7 9.2V19", "M17 9.2V19", "M5 19h14"],
  outdoors: ["M3.2 18.2 8.6 8.8 12 14.2l2.8-4.6 6 8.6z"],
};

export function kindById(id: GroovKind) {
  const kind = groovKinds.find((item) => item.id === id);
  if (!kind) throw new Error(`Unknown Groov kind: ${id}`);
  return kind;
}

export function kindByLabel(label: string) {
  return groovKinds.find((item) => item.label === label) ?? null;
}

export function glyphPathsFor(kind: GroovKind) {
  return glyphPaths[kind];
}

export function glyphMarkup(kind: GroovKind) {
  return glyphPaths[kind]
    .map((path) => `<path d="${path}" fill="none" stroke="#f4ead7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join("");
}
