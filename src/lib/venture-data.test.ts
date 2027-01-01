import { describe, expect, it } from "vitest";

import { resolveAtmosphere } from "@/lib/groov-atmosphere";
import { groovKinds } from "@/lib/groov-kinds";
import { venturePlaces } from "@/lib/venture-data";
import { frameSources, storyFor } from "@/lib/venue-story";

describe("Venture catalog", () => {
  it("keeps every place inside South Africa and unique", () => {
    const ids = new Set(venturePlaces.map((place) => place.id));
    expect(ids.size).toBe(venturePlaces.length);
    expect(venturePlaces.length).toBeGreaterThan(80);

    for (const place of venturePlaces) {
      expect(place.coordinates[0]).toBeGreaterThan(16);
      expect(place.coordinates[0]).toBeLessThan(33.2);
      expect(place.coordinates[1]).toBeLessThan(-22);
      expect(place.coordinates[1]).toBeGreaterThan(-35);
    }
  });

  it("represents every venue kind and never repeats a photograph more than twice", () => {
    for (const kind of groovKinds) {
      expect(venturePlaces.some((place) => place.kind === kind.id)).toBe(true);
    }
    for (const count of frameSources(venturePlaces).values()) {
      expect(count).toBeLessThanOrEqual(2);
    }
    expect(storyFor(venturePlaces[0]!).frames).toHaveLength(3);
  });
});

describe("time of day light", () => {
  it("maps the day into morning, afternoon, golden hour and night", () => {
    expect(resolveAtmosphere(new Date(2026, 5, 1, 7, 0)).lightPreset).toBe("dawn");
    expect(resolveAtmosphere(new Date(2026, 5, 1, 13, 0)).lightPreset).toBe("day");
    expect(resolveAtmosphere(new Date(2026, 5, 1, 17, 30)).id).toBe("golden");
    expect(resolveAtmosphere(new Date(2026, 5, 1, 22, 0)).lightPreset).toBe("night");
    expect(resolveAtmosphere(new Date(2026, 5, 1, 2, 0)).id).toBe("night");
  });
});
