export type LightPreset = "dawn" | "day" | "dusk" | "night";

export type AtmosphereId = "morning" | "afternoon" | "golden" | "night";

export type GroovFog = {
  range: [number, number];
  color: string;
  "high-color": string;
  "horizon-blend": number;
  "space-color": string;
  "star-intensity": number;
};

export type Atmosphere = {
  id: AtmosphereId;
  label: string;
  lightPreset: LightPreset;
  fog: GroovFog;
  approachFog: GroovFog;
};

const morning: Atmosphere = {
  id: "morning",
  label: "Morning light",
  lightPreset: "dawn",
  fog: {
    range: [0.8, 8.5],
    color: "#efe3d2",
    "high-color": "#cbb59a",
    "horizon-blend": 0.16,
    "space-color": "#14110e",
    "star-intensity": 0,
  },
  approachFog: {
    range: [0.4, 6],
    color: "#f4efe8",
    "high-color": "#d9cfc3",
    "horizon-blend": 0.52,
    "space-color": "#0b0b0a",
    "star-intensity": 0,
  },
};

const afternoon: Atmosphere = {
  id: "afternoon",
  label: "Afternoon",
  lightPreset: "day",
  fog: {
    range: [1, 9],
    color: "#e7eef1",
    "high-color": "#b9cdd8",
    "horizon-blend": 0.12,
    "space-color": "#101418",
    "star-intensity": 0,
  },
  approachFog: {
    range: [0.4, 6],
    color: "#f3f6f7",
    "high-color": "#d5e0e6",
    "horizon-blend": 0.5,
    "space-color": "#0b0d10",
    "star-intensity": 0,
  },
};

const golden: Atmosphere = {
  id: "golden",
  label: "Golden hour",
  lightPreset: "dusk",
  fog: {
    range: [0.7, 8],
    color: "#f0d3ae",
    "high-color": "#c98958",
    "horizon-blend": 0.2,
    "space-color": "#140e0b",
    "star-intensity": 0.08,
  },
  approachFog: {
    range: [0.35, 5.5],
    color: "#f6e2c8",
    "high-color": "#e2b48a",
    "horizon-blend": 0.56,
    "space-color": "#100c09",
    "star-intensity": 0.04,
  },
};

const night: Atmosphere = {
  id: "night",
  label: "Night",
  lightPreset: "night",
  fog: {
    range: [0.6, 8],
    color: "#1a2230",
    "high-color": "#24344a",
    "horizon-blend": 0.18,
    "space-color": "#07080c",
    "star-intensity": 0.45,
  },
  approachFog: {
    range: [0.3, 5.2],
    color: "#d9e0ea",
    "high-color": "#9eafc4",
    "horizon-blend": 0.58,
    "space-color": "#07080c",
    "star-intensity": 0.2,
  },
};

export function resolveAtmosphere(date: Date): Atmosphere {
  const hour = date.getHours() + date.getMinutes() / 60;

  if (hour >= 5 && hour < 10) return morning;
  if (hour >= 10 && hour < 16) return afternoon;
  if (hour >= 16 && hour < 19.5) return golden;
  return night;
}

export function formatClock(date: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function distanceKm(from: [number, number], to: [number, number]) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(to[1] - from[1]);
  const dLng = toRadians(to[0] - from[0]);
  const lat1 = toRadians(from[1]);
  const lat2 = toRadians(to[1]);
  const haversine =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

const motions = ["pulse", "breathe", "shimmer"] as const;
export type MarkerMotion = (typeof motions)[number];

export function motionFor(id: string): MarkerMotion {
  let hash = 0;
  for (const char of id) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return motions[hash % motions.length] ?? "pulse";
}

export const APPROACH_CAMERA = {
  center: [18.2, -22.4] as [number, number],
  zoom: 1.62,
  pitch: 11,
  bearing: -14,
};

export const ARRIVAL_CAMERA = {
  center: [24.9, -30.35] as [number, number],
  zoom: 4.72,
  pitch: 60,
  bearing: -18,
};

export const ARRIVAL_FLIGHT_MS = 9800;
