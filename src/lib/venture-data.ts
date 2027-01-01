export type PlaceCategory = "Restaurants" | "Parties" | "Festivals" | "Private events";

export type VenturePlace = {
  id: string;
  name: string;
  category: PlaceCategory;
  city: string;
  province: string;
  description: string;
  coordinates: [number, number];
  capacity: number;
  priceFrom: number;
  priceUnit: "event" | "guest";
  highlights: string[];
};

export const placeCategories: Array<"All" | PlaceCategory> = [
  "All",
  "Restaurants",
  "Parties",
  "Festivals",
  "Private events",
];

export const bookingOccasions = [
  "Dinner",
  "Birthday",
  "Wedding",
  "Corporate",
  "Festival",
  "Celebration",
] as const;

export const venturePlaces: VenturePlace[] = [
  {
    id: "old-biscuit-mill",
    name: "The Old Biscuit Mill",
    category: "Restaurants",
    city: "Cape Town",
    province: "Western Cape",
    description: "A Woodstock courtyard of kitchens, makers and long tables for group dinners.",
    coordinates: [18.4616, -33.9257],
    capacity: 180,
    priceFrom: 8500,
    priceUnit: "event",
    highlights: ["Shared tables", "Independent kitchens", "Courtyard seating"],
  },
  {
    id: "zeitz-mocaa",
    name: "Zeitz MOCAA",
    category: "Private events",
    city: "Cape Town",
    province: "Western Cape",
    description: "A grain-silo museum at the V&A Waterfront for receptions and private viewings.",
    coordinates: [18.4241, -33.9078],
    capacity: 250,
    priceFrom: 28000,
    priceUnit: "event",
    highlights: ["Waterfront setting", "Gallery rooms", "Evening hire"],
  },
  {
    id: "kirstenbosch",
    name: "Kirstenbosch Summer Stage",
    category: "Festivals",
    city: "Cape Town",
    province: "Western Cape",
    description: "Open-air concerts and garden gatherings on the slopes of Table Mountain.",
    coordinates: [18.4329, -33.9881],
    capacity: 1200,
    priceFrom: 45000,
    priceUnit: "event",
    highlights: ["Outdoor stage", "Garden lawns", "Sunset light"],
  },
  {
    id: "first-thursdays",
    name: "City Bowl Gallery Walk",
    category: "Parties",
    city: "Cape Town",
    province: "Western Cape",
    description: "An after-hours route through city-centre rooms for launches and late gatherings.",
    coordinates: [18.4215, -33.9255],
    capacity: 90,
    priceFrom: 6200,
    priceUnit: "event",
    highlights: ["After hours", "City centre", "Walkable rooms"],
  },
  {
    id: "cape-point-vineyards",
    name: "Cape Point Vineyards",
    category: "Restaurants",
    city: "Noordhoek",
    province: "Western Cape",
    description: "A coastal wine estate between mountain and sea for long lunches and tastings.",
    coordinates: [18.3653, -34.1057],
    capacity: 140,
    priceFrom: 490,
    priceUnit: "guest",
    highlights: ["Wine estate", "Valley views", "Private dining"],
  },
  {
    id: "constitution-hill",
    name: "Constitution Hill",
    category: "Private events",
    city: "Johannesburg",
    province: "Gauteng",
    description: "A heritage precinct for talks, dinners and public programmes in Braamfontein.",
    coordinates: [28.0394, -26.1887],
    capacity: 300,
    priceFrom: 18000,
    priceUnit: "event",
    highlights: ["Heritage rooms", "City views", "Guided arrival"],
  },
  {
    id: "44-stanley",
    name: "44 Stanley",
    category: "Restaurants",
    city: "Johannesburg",
    province: "Gauteng",
    description: "Restored industrial lanes of kitchens, studios and courtyard tables.",
    coordinates: [28.0123, -26.1887],
    capacity: 160,
    priceFrom: 7200,
    priceUnit: "event",
    highlights: ["Courtyard", "Independent kitchens", "Milpark"],
  },
  {
    id: "market-theatre",
    name: "Market Theatre",
    category: "Festivals",
    city: "Johannesburg",
    province: "Gauteng",
    description: "A Newtown theatre complex for showcases, festivals and seated gatherings.",
    coordinates: [28.0303, -26.2045],
    capacity: 400,
    priceFrom: 22000,
    priceUnit: "event",
    highlights: ["Stage", "Newtown", "Seated rooms"],
  },
  {
    id: "maboneng",
    name: "Maboneng Precinct",
    category: "Parties",
    city: "Johannesburg",
    province: "Gauteng",
    description: "An inner-city district for late dinners, rooftop sets and neighbourhood parties.",
    coordinates: [28.0585, -26.2044],
    capacity: 220,
    priceFrom: 9500,
    priceUnit: "event",
    highlights: ["Rooftop", "Late licence feel", "Inner city"],
  },
  {
    id: "kloof-street",
    name: "Kloof Street Rooms",
    category: "Restaurants",
    city: "Cape Town",
    province: "Western Cape",
    description: "Neighbourhood dining rooms along a city strip for birthdays and private tables.",
    coordinates: [18.4106, -33.9308],
    capacity: 70,
    priceFrom: 380,
    priceUnit: "guest",
    highlights: ["Private tables", "City strip", "Evening service"],
  },
  {
    id: "botanic-lawns",
    name: "Durban Botanic Lawns",
    category: "Festivals",
    city: "Durban",
    province: "KwaZulu-Natal",
    description: "Shaded lawns and garden clearings for daytime festivals and family gatherings.",
    coordinates: [30.9998, -29.8442],
    capacity: 800,
    priceFrom: 16000,
    priceUnit: "event",
    highlights: ["Shade trees", "Open lawn", "City garden"],
  },
  {
    id: "ushaka",
    name: "uShaka Waterfront",
    category: "Parties",
    city: "Durban",
    province: "KwaZulu-Natal",
    description: "A Golden Mile setting for celebrations beside the marine promenade.",
    coordinates: [31.0456, -29.8687],
    capacity: 350,
    priceFrom: 14500,
    priceUnit: "event",
    highlights: ["Promenade", "Family friendly", "Evening lights"],
  },
  {
    id: "lanzerac",
    name: "Lanzerac Wine Estate",
    category: "Private events",
    city: "Stellenbosch",
    province: "Western Cape",
    description: "A historic winelands estate for weddings, lunches and private celebrations.",
    coordinates: [18.9136, -33.9271],
    capacity: 200,
    priceFrom: 650,
    priceUnit: "guest",
    highlights: ["Manor setting", "Winelands", "Ceremony lawn"],
  },
  {
    id: "spier",
    name: "Spier Picnic Lawns",
    category: "Festivals",
    city: "Stellenbosch",
    province: "Western Cape",
    description: "Open lawns between vines for summer festivals, markets and outdoor dining.",
    coordinates: [18.7824, -33.9736],
    capacity: 1500,
    priceFrom: 52000,
    priceUnit: "event",
    highlights: ["Vineyard lawns", "Market layout", "Outdoor stage"],
  },
  {
    id: "moses-mabhida",
    name: "Moses Mabhida Precinct",
    category: "Festivals",
    city: "Durban",
    province: "KwaZulu-Natal",
    description: "A stadium precinct for large public festivals and city celebrations.",
    coordinates: [31.0302, -29.8289],
    capacity: 5000,
    priceFrom: 90000,
    priceUnit: "event",
    highlights: ["Large footprint", "City access", "Stage power"],
  },
  {
    id: "castle-of-good-hope",
    name: "Castle of Good Hope",
    category: "Private events",
    city: "Cape Town",
    province: "Western Cape",
    description: "Historic courtyards and halls for formal dinners and cultural evenings.",
    coordinates: [18.4278, -33.9259],
    capacity: 280,
    priceFrom: 24000,
    priceUnit: "event",
    highlights: ["Courtyard", "Historic halls", "City centre"],
  },
  {
    id: "jonkershoek",
    name: "Jonkershoek Clearing",
    category: "Festivals",
    city: "Stellenbosch",
    province: "Western Cape",
    description: "A mountain reserve clearing for small outdoor gatherings and trail lunches.",
    coordinates: [18.9584, -33.9768],
    capacity: 80,
    priceFrom: 5400,
    priceUnit: "event",
    highlights: ["Mountain air", "Small groups", "Daytime only"],
  },
  {
    id: "royal-natal",
    name: "Royal Natal Camp",
    category: "Private events",
    city: "Drakensberg",
    province: "KwaZulu-Natal",
    description: "A mountain camp for retreats, trail breakfasts and small celebrations.",
    coordinates: [29.0886, -28.6954],
    capacity: 60,
    priceFrom: 890,
    priceUnit: "guest",
    highlights: ["Mountain views", "Retreat style", "Small capacity"],
  },
];

export function isPlaceCategory(value: unknown): value is PlaceCategory {
  return placeCategories.some((item) => item !== "All" && item === value);
}

export function getVenue(venueId: string) {
  return venturePlaces.find((place) => place.id === venueId);
}

export function formatZar(amount: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function priceLabel(place: Pick<VenturePlace, "priceFrom" | "priceUnit">) {
  return `${formatZar(place.priceFrom)} / ${place.priceUnit}`;
}
