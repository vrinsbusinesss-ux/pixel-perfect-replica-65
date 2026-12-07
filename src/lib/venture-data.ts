export type PlaceCategory =
  | "Food & drink"
  | "Arts & culture"
  | "Outdoors"
  | "Events"
  | "Nightlife";

export type VenturePlace = {
  id: string;
  name: string;
  category: PlaceCategory;
  city: string;
  province: string;
  description: string;
  coordinates: [number, number];
};

export const placeCategories: Array<"All" | PlaceCategory> = [
  "All",
  "Food & drink",
  "Arts & culture",
  "Outdoors",
  "Events",
  "Nightlife",
];

export const venturePlaces: VenturePlace[] = [
  {
    id: "old-biscuit-mill",
    name: "The Old Biscuit Mill",
    category: "Food & drink",
    city: "Cape Town",
    province: "Western Cape",
    description: "Independent food, makers and design in the heart of Woodstock.",
    coordinates: [18.4616, -33.9257],
  },
  {
    id: "zeitz-mocaa",
    name: "Zeitz MOCAA",
    category: "Arts & culture",
    city: "Cape Town",
    province: "Western Cape",
    description: "Contemporary art inside a landmark grain silo at the V&A Waterfront.",
    coordinates: [18.4241, -33.9078],
  },
  {
    id: "kirstenbosch",
    name: "Kirstenbosch National Botanical Garden",
    category: "Outdoors",
    city: "Cape Town",
    province: "Western Cape",
    description: "Indigenous gardens set against the eastern slopes of Table Mountain.",
    coordinates: [18.4329, -33.9881],
  },
  {
    id: "first-thursdays",
    name: "First Thursdays",
    category: "Events",
    city: "Cape Town",
    province: "Western Cape",
    description: "An after-hours art walk through Cape Town's city-centre galleries.",
    coordinates: [18.4215, -33.9255],
  },
  {
    id: "cape-point-vineyards",
    name: "Cape Point Vineyards",
    category: "Food & drink",
    city: "Noordhoek",
    province: "Western Cape",
    description: "A coastal wine estate in a dramatic valley between mountain and sea.",
    coordinates: [18.3653, -34.1057],
  },
  {
    id: "constitution-hill",
    name: "Constitution Hill",
    category: "Arts & culture",
    city: "Johannesburg",
    province: "Gauteng",
    description: "A living heritage precinct with museums, tours and public programmes.",
    coordinates: [28.0394, -26.1887],
  },
  {
    id: "44-stanley",
    name: "44 Stanley",
    category: "Food & drink",
    city: "Johannesburg",
    province: "Gauteng",
    description: "Independent shops, studios and eateries in a restored industrial precinct.",
    coordinates: [28.0123, -26.1887],
  },
  {
    id: "market-theatre",
    name: "Market Theatre",
    category: "Events",
    city: "Johannesburg",
    province: "Gauteng",
    description: "A celebrated theatre complex in Newtown's cultural district.",
    coordinates: [28.0303, -26.2045],
  },
  {
    id: "maboneng",
    name: "Maboneng Precinct",
    category: "Nightlife",
    city: "Johannesburg",
    province: "Gauteng",
    description: "A lively inner-city district for art, food and late evenings.",
    coordinates: [28.0585, -26.2044],
  },
  {
    id: "kloof-street",
    name: "Kloof Street",
    category: "Nightlife",
    city: "Cape Town",
    province: "Western Cape",
    description: "A city-centre strip of restaurants, bars and neighbourhood spots.",
    coordinates: [18.4106, -33.9308],
  },
  {
    id: "durban-botanic-gardens",
    name: "Durban Botanic Gardens",
    category: "Outdoors",
    city: "Durban",
    province: "KwaZulu-Natal",
    description: "A leafy city garden known for its living collections and open spaces.",
    coordinates: [30.9998, -29.8442],
  },
  {
    id: "ushaka",
    name: "uShaka Marine World",
    category: "Outdoors",
    city: "Durban",
    province: "KwaZulu-Natal",
    description: "A family-friendly marine attraction on Durban's Golden Mile.",
    coordinates: [31.0456, -29.8687],
  },
  {
    id: "lanzerac",
    name: "Lanzerac Wine Estate",
    category: "Food & drink",
    city: "Stellenbosch",
    province: "Western Cape",
    description: "A historic wine estate on the edge of the Stellenbosch Winelands.",
    coordinates: [18.9136, -33.9271],
  },
  {
    id: "jonkershoek",
    name: "Jonkershoek Nature Reserve",
    category: "Outdoors",
    city: "Stellenbosch",
    province: "Western Cape",
    description: "Mountain trails and fynbos landscapes just beyond Stellenbosch.",
    coordinates: [18.9584, -33.9768],
  },
  {
    id: "royal-natal",
    name: "Royal Natal National Park",
    category: "Outdoors",
    city: "Drakensberg",
    province: "KwaZulu-Natal",
    description: "Hiking routes and dramatic mountain scenery in the uKhahlamba range.",
    coordinates: [29.0886, -28.6954],
  },
];