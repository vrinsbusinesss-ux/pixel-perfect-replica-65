import { describe, expect, it } from "vitest";

import { formatZar, getVenue, isPlaceCategory, priceLabel } from "@/lib/venture-data";

describe("Groove venues", () => {
  it("keeps bookable sample venues with South African coordinates", () => {
    const venue = getVenue("lanzerac");

    expect(venue?.city).toBe("Stellenbosch");
    expect(venue?.coordinates[0]).toBeGreaterThan(16);
    expect(venue?.coordinates[0]).toBeLessThan(33);
    expect(isPlaceCategory("Festivals")).toBe(true);
    expect(isPlaceCategory("All")).toBe(false);
    expect(priceLabel({ priceFrom: 650, priceUnit: "guest" })).toBe(`${formatZar(650)} / guest`);
  });
});
