import { distanceKm } from "@/lib/groov-atmosphere";
import { kindById, type GroovKind } from "@/lib/groov-kinds";
import type { VenturePlace } from "@/lib/venture-data";

export type VenueFacts = {
  hours: string;
  openUntil: string;
  attendance: string;
  music: string;
  dress: string;
  spend: string;
  parking: string;
  access: string;
  family: string;
  reservation: string;
  pets: string;
  setting: string;
  age: string;
};

export type GuestNote = {
  id: string;
  name: string;
  occasion: string;
  visited: string;
  text: string;
};

export type VenueStory = {
  place: VenturePlace;
  kicker: string;
  locationLine: string;
  summary: string;
  facts: VenueFacts;
  frames: [string, string, string];
  notes: GuestNote[];
  grade: string;
};

const metros: Record<string, string> = {
  Sandton: "Johannesburg",
  Soweto: "Johannesburg",
  Umhlanga: "Durban",
  Ballito: "Durban",
  "Camps Bay": "Cape Town",
  "Kalk Bay": "Cape Town",
  "Hout Bay": "Cape Town",
  "Simon's Town": "Cape Town",
  Noordhoek: "Cape Town",
  Stellenbosch: "Winelands",
  Franschhoek: "Winelands",
  Paarl: "Winelands",
};

const grades: Record<GroovKind, string> = {
  festival: "grade-ember",
  restaurant: "grade-warm",
  nightlife: "grade-ink",
  market: "grade-paper",
  "live-music": "grade-copper",
  sport: "grade-clear",
  beach: "grade-coast",
  food: "grade-warm",
  "car-meet": "grade-steel",
  luxury: "grade-gold",
  culture: "grade-stone",
  outdoors: "grade-leaf",
};

function hash(value: string) {
  let result = 0;
  for (const char of value) result = (result * 33 + char.charCodeAt(0)) >>> 0;
  return result;
}

function pick<T>(id: string, salt: string, options: readonly T[]): T {
  const choice = options[hash(`${id}:${salt}`) % options.length];
  if (choice === undefined) throw new Error("Expected a story option.");
  return choice;
}

function frameUrl(id: string, frame: number) {
  return `https://picsum.photos/seed/venture-${id}-${frame}/1400/980`;
}

const hoursByKind: Record<GroovKind, readonly string[]> = {
  festival: ["Gates 11:00–23:00", "Gates 12:00–00:00", "From 14:00 until late"],
  restaurant: ["Lunch and dinner, until 22:30", "Dinner from 18:00, kitchen until 22:00", "Open 12:00–23:00"],
  nightlife: ["Open until 2:00 AM", "Doors 20:00, until 3:00 AM", "From 18:00 until late"],
  market: ["Saturday 09:00–15:00", "Friday to Sunday, 08:00–14:00", "Morning trade, until 13:00"],
  "live-music": ["Doors 19:00, music 20:30", "Sets from 21:00", "Evening programme, until 00:30"],
  sport: ["Session dependent, mornings preferred", "Match days from 15:00", "Gates open two hours before start"],
  beach: ["Daylight, lifeguards in season", "Best before 11:00 and after 16:00", "Open shore, busiest at sunset"],
  food: ["Kitchen 11:00–21:30", "Lunch service until 15:00", "All-day plates, until 21:00"],
  "car-meet": ["Sunday 07:30–11:00", "Meet from 08:00, depart by noon", "Early morning gathering"],
  luxury: ["House open, dining until 22:00", "Check-in from 14:00, dinner until 21:30", "Estate hours, last seating 21:00"],
  culture: ["Tuesday to Sunday, 10:00–17:00", "Open 09:00–18:00, closed Monday", "Evening programme on Thursdays"],
  outdoors: ["Gates 06:00–18:00", "Best at first light", "Daylight reserve, last entry 16:00"],
};

const factsByKind: Record<
  GroovKind,
  {
    openUntil: readonly string[];
    attendance: readonly string[];
    music: readonly string[];
    dress: readonly string[];
    spend: readonly string[];
    parking: readonly string[];
    family: readonly string[];
    reservation: readonly string[];
    pets: readonly string[];
    setting: readonly string[];
    age: readonly string[];
  }
> = {
  festival: {
    openUntil: ["Programme ends 23:00", "Last act around midnight", "Gates close 00:30"],
    attendance: ["Large gathering", "A full field", "Capacity weekend"],
    music: ["Several stages through the day", "Headline after sunset", "Local and visiting acts"],
    dress: ["Come prepared for weather", "Comfortable shoes", "Layers for the evening"],
    spend: ["Day pass from R450", "Weekend pass from R980", "Food and drink extra"],
    parking: ["Event field parking", "Shuttle from the nearest lot", "Arrive early for a bay"],
    family: ["Day programme is family friendly", "Under-12s with a ticketed adult", "Late stages are louder"],
    reservation: ["Ticket required", "VIP tables book out", "General admission at the gate if unsold"],
    pets: ["No pets on the grounds", "Assistance animals only"],
    setting: ["Open-air grounds", "Stages and food lanes"],
    age: ["All ages by day", "18+ in licensed areas"],
  },
  restaurant: {
    openUntil: ["Last seating 21:30", "Kitchen until 22:00", "Bar until 23:00"],
    attendance: ["Intimate, under 80", "Reservation book", "Neighbourhood pace"],
    music: ["No programmed music", "Low jazz in the dining room", "Voice and piano on Fridays"],
    dress: ["Smart casual", "Jacket optional", "Relaxed, considered"],
    spend: ["R350–R700 a guest", "Tasting from R620", "Lunch lighter than dinner"],
    parking: ["Valet at the door", "Street parking, limited after 18:00", "Secure basement"],
    family: ["Welcome until 19:00", "High chairs on request", "Quieter at lunch"],
    reservation: ["Reservation required", "Book the terrace", "Recommended on weekends"],
    pets: ["No pets indoors", "Dogs on the pavement terrace"],
    setting: ["Indoor and terrace", "Garden rooms", "Beside the water"],
    age: ["All ages", "No age restriction"],
  },
  nightlife: {
    openUntil: ["Open until 2:00 AM", "Last entry 00:30", "Until 3:00 AM on Saturday"],
    attendance: ["A full room", "Queue after 22:00", "Intimate before 21:00"],
    music: ["Resident DJ from 21:00", "Amapiano after 22:00", "Live set, then the floor"],
    dress: ["Evening dress after 19:00", "Smart, no sportswear", "Considered, not costume"],
    spend: ["Cover from R150", "R180–R420 a guest", "Bottle service by request"],
    parking: ["Secure basement", "Street parking, limited after 18:00", "Ride-hail is easier"],
    family: ["Adult evening", "Not suitable for children"],
    reservation: ["Table reservation recommended", "Guest list until 22:00", "Walk-ins if the room allows"],
    pets: ["No pets", "Assistance animals only"],
    setting: ["Rooftop and lounge", "Indoor room", "Courtyard after midnight"],
    age: ["18+ after 20:00", "21+ in the late room"],
  },
  market: {
    openUntil: ["Trade ends early afternoon", "Stalls pack down by 15:00", "Last coffee around 14:30"],
    attendance: ["Neighbourhood pace", "Busy from 10:00", "Quieter in the last hour"],
    music: ["A busker or a small speaker", "No programmed music", "Acoustic in the morning"],
    dress: ["Come as you are", "Sun and a light layer"],
    spend: ["No cover, order at the counter", "A plate from R80", "Tasting from R60"],
    parking: ["Street parking nearby", "Park and walk five minutes", "On-site bays fill early"],
    family: ["Easy with children", "Strollers manage the main aisle"],
    reservation: ["No reservation", "Some kitchens take a name", "Arrive before noon"],
    pets: ["Dogs on a lead outdoors", "Not inside food stalls"],
    setting: ["Open air", "Covered lane and courtyard"],
    age: ["All ages", "No age restriction"],
  },
  "live-music": {
    openUntil: ["Music until 00:30", "Last set around 23:30", "Room closes after the encore"],
    attendance: ["A full room", "Standing near the stage", "Seated if you book"],
    music: ["Live set from 20:30", "Support, then the headline", "Jazz and voice"],
    dress: ["Smart casual", "Come from dinner as you are"],
    spend: ["Tickets from R180", "R220–R480 with a drink", "No cover on the early set"],
    parking: ["Street parking, limited after 18:00", "Park and walk five minutes", "Secure basement"],
    family: ["All ages for the early show", "Late room is adult"],
    reservation: ["Tickets recommended", "Door sales if unsold", "Tables book separately"],
    pets: ["No pets indoors", "Assistance animals only"],
    setting: ["Indoor room", "Courtyard stage in summer"],
    age: ["All ages early", "18+ after 21:00"],
  },
  sport: {
    openUntil: ["Session ends on the whistle", "Ground closes an hour after full time", "Morning sessions finish by 11:00"],
    attendance: ["Match-day crowd", "Quiet midweek", "Club gathering"],
    music: ["Stadium sound on match day", "No programmed music", "A speaker at the clubhouse"],
    dress: ["Club colours welcome", "Comfortable shoes", "A layer for the stand"],
    spend: ["Tickets from R80", "Members free, guests from R120", "No cover for the social ride"],
    parking: ["On-site bays", "Overflow field on match day", "Park and walk five minutes"],
    family: ["Easy with children", "Family stand on the east side"],
    reservation: ["Tickets for fixtures", "Book a court or bay", "Turn up for the social"],
    pets: ["No pets in the stand", "Dogs outside the ground"],
    setting: ["Open stands", "Indoor court", "Beside the water"],
    age: ["All ages", "No age restriction"],
  },
  beach: {
    openUntil: ["Closes at sunset", "Lifeguards until 17:00 in season", "Shore stays public"],
    attendance: ["Neighbourhood pace", "Busy at sunset", "Quiet at first light"],
    music: ["No programmed music", "A speaker at the tidal pool", "Live set on summer Sundays"],
    dress: ["Come as you are from the coast", "Cover-up for the cafe"],
    spend: ["No cover", "A table from R160", "Parking may be metered"],
    parking: ["Beachfront bays", "Park and walk five minutes", "Full by late morning in season"],
    family: ["Easy with children by day", "Rock pools at low tide"],
    reservation: ["No reservation for the shore", "Book the cafe on weekends", "Walk-ins for the deck"],
    pets: ["Dogs on the lawn", "Seasonal dog beach", "Not on the swimming beach"],
    setting: ["Beside the water", "Open air"],
    age: ["All ages", "No age restriction"],
  },
  food: {
    openUntil: ["Kitchen until 21:00", "Last plates 20:30", "Counter closes 21:30"],
    attendance: ["Neighbourhood pace", "A queue at lunch", "Intimate after 19:00"],
    music: ["No programmed music", "Low room sound", "A radio in the kitchen"],
    dress: ["Come as you are", "Relaxed, considered"],
    spend: ["R180–R420 a guest", "A plate from R95", "No cover, order at the counter"],
    parking: ["Street parking nearby", "On-site bays", "Park and walk five minutes"],
    family: ["Easy with children", "Welcome until close"],
    reservation: ["Name at the counter", "Recommended on weekends", "Walk-ins most nights"],
    pets: ["No pets indoors", "Dogs at the pavement tables"],
    setting: ["Indoor counter", "Courtyard tables"],
    age: ["All ages", "No age restriction"],
  },
  "car-meet": {
    openUntil: ["Depart by noon", "Gathering ends 11:00", "Road closes to display at 10:30"],
    attendance: ["A full lot by 08:30", "Neighbourhood pace after 10:00"],
    music: ["Engines, not a playlist", "A speaker at the coffee stall"],
    dress: ["Come as you are", "Closed shoes on the lot"],
    spend: ["No cover", "Coffee and a plate from R70"],
    parking: ["Display bays for entrants", "Spectator street parking"],
    family: ["Easy with children if you hold hands near the cars"],
    reservation: ["Register the car", "Spectators just arrive", "No reservation"],
    pets: ["Dogs on a lead, away from the line-up"],
    setting: ["Open-air lot", "Beside the water"],
    age: ["All ages", "No age restriction"],
  },
  luxury: {
    openUntil: ["Last seating 21:00", "House dining until 22:00", "Bar until 23:00"],
    attendance: ["Intimate, under 80", "Reservation book", "A quiet house"],
    music: ["Piano in the early evening", "No programmed music", "A trio on Saturdays"],
    dress: ["Smart casual", "Jacket optional", "Evening dress after 19:00"],
    spend: ["R700–R1 400 a guest", "Tasting from R980", "Rooms booked separately"],
    parking: ["Valet at the door", "On-site bays", "Secure arrival court"],
    family: ["Welcome in the garden by day", "Dining room is quieter without small children"],
    reservation: ["Reservation required", "Book the terrace", "Ask for a suite table"],
    pets: ["Dogs on the lawn", "Not in the dining room"],
    setting: ["Garden rooms", "Indoor and terrace", "Estate grounds"],
    age: ["All ages by day", "No age restriction in the house"],
  },
  culture: {
    openUntil: ["Galleries close 17:00", "Last entry 16:30", "Thursday evening until 20:00"],
    attendance: ["Neighbourhood pace", "School groups in the morning", "Quieter after 15:00"],
    music: ["No programmed music", "A performance in the atrium on Thursdays", "Silence in the galleries"],
    dress: ["Come as you are", "Comfortable shoes"],
    spend: ["Entry from R120", "Residents and students less", "No cover on free days"],
    parking: ["On-site bays", "Park and walk five minutes", "Secure basement"],
    family: ["Easy with children", "Prams in the main galleries"],
    reservation: ["Tickets recommended on weekends", "Walk-ins most weekdays", "Timed entry in peak season"],
    pets: ["No pets indoors", "Assistance animals only"],
    setting: ["Indoor galleries", "Atrium and terrace"],
    age: ["All ages", "No age restriction"],
  },
  outdoors: {
    openUntil: ["Gates close 18:00", "Last entry 16:00", "Best before the heat"],
    attendance: ["Quiet at first light", "Busier from 10:00", "Neighbourhood pace on weekdays"],
    music: ["No programmed music", "Birdsong and wind"],
    dress: ["Walking shoes", "A layer for the wind", "Sun protection"],
    spend: ["Entry from R90", "Residents less", "No cover on the public trail"],
    parking: ["On-site bays", "Park and walk five minutes", "Overflow on holidays"],
    family: ["Easy with children", "Some paths are better without a pram"],
    reservation: ["No reservation for the trails", "Book a guided walk", "Picnic sites on request"],
    pets: ["Dogs on marked trails", "Not in the cultivated gardens"],
    setting: ["Open air", "Garden and trail"],
    age: ["All ages", "No age restriction"],
  },
};

export function storyFor(place: VenturePlace): VenueStory {
  const kind = kindById(place.kind);
  const metro = metros[place.city];
  const locationLine = metro
    ? `${place.city} • ${metro} • ${place.province}`
    : `${place.city} • ${place.province}`;
  const hours = pick(place.id, "hours", hoursByKind[place.kind]);
  const kindFacts = factsByKind[place.kind];

  return {
    place,
    kicker: kind.label,
    locationLine,
    summary: place.description,
    grade: grades[place.kind],
    frames: [frameUrl(place.id, 1), frameUrl(place.id, 2), frameUrl(place.id, 3)],
    facts: {
      hours,
      openUntil: pick(place.id, "until", kindFacts.openUntil),
      attendance: pick(place.id, "attend", kindFacts.attendance),
      music: pick(place.id, "music", kindFacts.music),
      dress: pick(place.id, "dress", kindFacts.dress),
      spend: pick(place.id, "spend", kindFacts.spend),
      parking: pick(place.id, "park", kindFacts.parking),
      access: pick(place.id, "access", ["Step-free main room", "Partial, ask ahead", "Ramp at the garden entrance", "Uneven ground beyond the terrace"]),
      family: pick(place.id, "family", kindFacts.family),
      reservation: pick(place.id, "reserve", kindFacts.reservation),
      pets: pick(place.id, "pets", kindFacts.pets),
      setting: pick(place.id, "setting", kindFacts.setting),
      age: pick(place.id, "age", kindFacts.age),
    },
    notes: [0, 1, 2].map((index) => ({
      id: `${place.id}-note-${index}`,
      name: pick(`${place.id}:${index}`, "name", ["Amina", "Johan", "Lerato", "Noah", "Sipho", "Elena", "Thandi", "Mark"]),
      occasion: pick(`${place.id}:${index}`, "occasion", ["Date night", "Birthday", "Family dinner", "New Year’s Eve", "First visit", "After a show"]),
      visited: pick(`${place.id}:${index}`, "visited", ["March 2026", "November 2025", "January 2026", "Last winter", "A Sunday in spring"]),
      text: pick(`${place.id}:${index}`, "text", [
        "We stayed longer than we meant to. The room never hurried us.",
        "Asked for a table with the view and they actually held it.",
        "Loud enough to feel alive, quiet enough to talk.",
        "The walk back through the neighbourhood was half the evening.",
      ]),
    })),
  };
}

export function nearbyPlaces(place: VenturePlace, places: VenturePlace[], limit = 4) {
  return places
    .filter((candidate) => candidate.id !== place.id)
    .map((candidate) => ({ candidate, distance: distanceKm(place.coordinates, candidate.coordinates) }))
    .filter((item) => item.distance <= 18)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

export function frameSources(places: VenturePlace[]) {
  const counts = new Map<string, number>();
  for (const place of places) {
    for (const frame of storyFor(place).frames) {
      counts.set(frame, (counts.get(frame) ?? 0) + 1);
    }
  }
  return counts;
}
