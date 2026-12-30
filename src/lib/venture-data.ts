import { motionFor, type MarkerMotion } from "@/lib/groov-atmosphere";
import { groovKinds, kindById, placeCategories, type GroovKind, type PlaceCategory } from "@/lib/groov-kinds";

export type { GroovKind, PlaceCategory, MarkerMotion };
export { placeCategories };

export type VenturePlace = {
  id: string;
  name: string;
  category: PlaceCategory;
  kind: GroovKind;
  motion: MarkerMotion;
  city: string;
  province: string;
  description: string;
  coordinates: [number, number];
};

const kindIds = new Set<string>(groovKinds.map((kind) => kind.id));

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function requirePart(parts: string[], index: number, line: number) {
  const value = parts[index];
  if (!value) throw new Error(`Place line ${line} is missing a field.`);
  return value;
}

/**
 * city | province | lng | lat | kind | name | description
 * Starter records live here so a future provider can replace the catalog
 * without touching the map presentation.
 */
const catalog = `
Cape Town | Western Cape | 18.4616 | -33.9257 | market | Neighbourgoods Market | Saturday makers, bread and coffee in the Old Biscuit Mill.
Cape Town | Western Cape | 18.4241 | -33.9078 | culture | Zeitz MOCAA | Contemporary art held inside the silo at the Waterfront.
Cape Town | Western Cape | 18.4329 | -33.9881 | outdoors | Kirstenbosch | Indigenous garden against the eastern face of Table Mountain.
Cape Town | Western Cape | 18.4215 | -33.9255 | culture | First Thursdays | Galleries stay open after dark through the city centre.
Cape Town | Western Cape | 18.4106 | -33.9308 | nightlife | Kloof Street | A late strip of rooms, wine and neighbourhood bars.
Cape Town | Western Cape | 18.3772 | -33.9508 | beach | Camps Bay Sundowners | The bay turns gold before the restaurants fill.
Cape Town | Western Cape | 18.3768 | -33.9055 | luxury | The Silo Hotel | A quiet room above the working harbour.
Cape Town | Western Cape | 18.4498 | -33.9062 | live-music | The Armoury | Brass, amapiano and a low ceiling in Woodstock.
Cape Town | Western Cape | 18.4188 | -33.9274 | restaurant | Chefs Warehouse Beau | A long table and a short, precise menu.
Cape Town | Western Cape | 18.4902 | -33.9628 | car-meet | Observatory Meet | Classic steel under the plane trees on Sunday morning.
Cape Town | Western Cape | 18.449 | -33.978 | festival | Kirstenbosch Summer Concerts | Picnic blankets on the lawn as the mountain goes dark.
Stellenbosch | Western Cape | 18.8602 | -33.9321 | food | Stellenbosch Slow Market | Producers from the valley, under the oaks.
Stellenbosch | Western Cape | 18.9136 | -33.9271 | luxury | Lanzerac | A historic estate at the edge of the town.
Stellenbosch | Western Cape | 18.9584 | -33.9768 | outdoors | Jonkershoek | Fynbos trails climbing into the Jonkershoek mountains.
Stellenbosch | Western Cape | 18.851 | -33.937 | live-music | Dorp Street Sessions | Small rooms, local bands, midweek.
Franschhoek | Western Cape | 19.121 | -33.913 | restaurant | Franschhoek Kitchen | A fire, a garden, and a long lunch.
Franschhoek | Western Cape | 19.108 | -33.901 | festival | Bastille on the River | The village closes the street and cooks all day.
Franschhoek | Western Cape | 19.132 | -33.925 | luxury | La Residence Evening | Lanterns along the driveway after sunset.
Hermanus | Western Cape | 19.235 | -34.418 | beach | Walker Bay Cliff Path | Whales below the path from June to November.
Hermanus | Western Cape | 19.244 | -34.409 | food | Harbour Fish Market | Boats in, ice out, lunch on the quay.
Hermanus | Western Cape | 19.221 | -34.426 | festival | Whale Festival | The town gathers when the southern rights arrive.
Noordhoek | Western Cape | 18.3653 | -34.1057 | luxury | Cape Point Vineyards | A valley estate between mountain and sea.
Noordhoek | Western Cape | 18.372 | -34.099 | beach | Noordhoek Beach Ride | A long empty beach and a late horse ride.
Langebaan | Western Cape | 18.033 | -33.09 | sport | Langebaan Kite Session | Wind on the lagoon from mid-morning.
Langebaan | Western Cape | 18.026 | -33.097 | beach | Kraalbaai | Still water and white sand inside the lagoon.
Paternoster | Western Cape | 17.89 | -32.808 | restaurant | Paternoster White Houses | Crayfish, limewash walls, and a quiet bay.
Knysna | Western Cape | 23.047 | -34.035 | food | Knysna Oyster Festival | The lagoon's oysters, served for a week in July.
Knysna | Western Cape | 23.06 | -34.048 | nightlife | Thesen Island Evenings | Lights across the water after the shops close.
Knysna | Western Cape | 23.03 | -34.02 | outdoors | Knysna Heads | The narrow mouth where the lagoon meets the sea.
Plettenberg Bay | Western Cape | 23.371 | -34.052 | beach | Lookout Beach | A wide bay for a morning swim.
Plettenberg Bay | Western Cape | 23.388 | -34.06 | luxury | Robberg Sunset | The peninsula in last light, seen from the deck.
George | Western Cape | 22.458 | -33.964 | sport | George Trail Run | Forest singletrack above the garden route.
Mossel Bay | Western Cape | 22.146 | -34.183 | beach | Santos Beach | A sheltered town beach with a late fish supper.
Oudtshoorn | Western Cape | 22.206 | -33.59 | outdoors | Swartberg Pass | A gravel pass cut through folded stone.
Gqeberha | Eastern Cape | 25.602 | -33.961 | beach | King's Beach | A city beach that stays busy after work.
Gqeberha | Eastern Cape | 25.64 | -33.97 | live-music | Richmond Hill Rooms | House bands in the old hill above the harbour.
Gqeberha | Eastern Cape | 25.58 | -33.95 | car-meet | Summerstrand Cruise | A slow evening loop along the sea wall.
Jeffrey's Bay | Eastern Cape | 24.91 | -34.048 | sport | Supertubes | The right-hand point when the swell is in.
Jeffrey's Bay | Eastern Cape | 24.922 | -34.041 | festival | J-Bay Surf Week | The town rearranges itself around the contest.
East London | Eastern Cape | 27.911 | -33.015 | beach | Nahoon Reef | A reef break and a braai on the grass behind it.
East London | Eastern Cape | 27.9 | -33.02 | market | Esplanade Market | Saturday stalls facing the Indian Ocean.
Coffee Bay | Eastern Cape | 29.151 | -31.988 | outdoors | Hole in the Wall | A coastal walk to the sea-cut arch.
Mthatha | Eastern Cape | 28.785 | -31.589 | food | Mthatha Sunday Lunch | Family tables and slow meat after church.
Graaff-Reinet | Eastern Cape | 24.53 | -32.252 | culture | Valley of Desolation | Dolerite columns above the old Karoo town.
Makhanda | Eastern Cape | 26.525 | -33.311 | festival | National Arts Festival | The city becomes a stage for ten days in June.
Durban | KwaZulu-Natal | 31.0456 | -29.8687 | beach | uShaka Promenade | The Golden Mile after the heat breaks.
Durban | KwaZulu-Natal | 31.021 | -29.858 | nightlife | Florida Road | A long night of rooms, grills and music.
Durban | KwaZulu-Natal | 31.018 | -29.849 | market | Victoria Street Market | Spice, fabric and a dense, working hall.
Durban | KwaZulu-Natal | 31.03 | -29.865 | live-music | The Rainbow | A small legendary room for jazz.
Durban | KwaZulu-Natal | 30.9998 | -29.8442 | outdoors | Durban Botanic Gardens | A shaded city garden with a late lawn concert.
Umhlanga | KwaZulu-Natal | 31.082 | -29.727 | restaurant | Lighthouse Lunch | A bright room looking back at the beach.
Umhlanga | KwaZulu-Natal | 31.085 | -29.73 | luxury | Pearls Evening | Quiet tables above the illuminated pier.
Ballito | KwaZulu-Natal | 31.214 | -29.539 | beach | Ballito Tidal Pool | Families in the pool as the bars open behind them.
St Lucia | KwaZulu-Natal | 32.412 | -28.377 | outdoors | Estuary Night Drive | Hippos on the bank, the town lights behind you.
Hluhluwe | KwaZulu-Natal | 32.0 | -28.12 | outdoors | Hluhluwe Dawn Drive | Bush before the heat, gates open early.
Richards Bay | KwaZulu-Natal | 32.038 | -28.78 | sport | Alkantstrand Open Water | A harbour swim when the wind lies down.
Pietermaritzburg | KwaZulu-Natal | 30.393 | -29.6 | sport | Comrades Start Line | The city fills before a winter road race.
Pietermaritzburg | KwaZulu-Natal | 30.379 | -29.61 | culture | Tatham Gallery | A civic collection in a quiet brick building.
Drakensberg | KwaZulu-Natal | 29.0886 | -28.6954 | outdoors | Royal Natal | The amphitheatre wall above the Tugela valley.
Drakensberg | KwaZulu-Natal | 29.12 | -28.72 | luxury | Cathedral Peak Lodge | Firelight under the escarpment.
Underberg | KwaZulu-Natal | 29.497 | -29.792 | festival | Splashy Fen | Easter tents in a valley below the berg.
Johannesburg | Gauteng | 28.0394 | -26.1887 | culture | Constitution Hill | A living precinct of courts, museums and public rooms.
Johannesburg | Gauteng | 28.0123 | -26.1887 | market | 44 Stanley | Studios and kitchens in a restored industrial yard.
Johannesburg | Gauteng | 28.0303 | -26.2045 | live-music | Market Theatre | A stage in Newtown that still draws a full house.
Johannesburg | Gauteng | 28.0585 | -26.2044 | nightlife | Maboneng | Inner-city rooms that stay open late.
Johannesburg | Gauteng | 28.047 | -26.195 | food | Braamfontein Friday | A rooftop, a queue, and the city grid below.
Johannesburg | Gauteng | 28.034 | -26.147 | car-meet | Killarney Morning | Engines in the car park before the track opens.
Sandton | Gauteng | 28.057 | -26.107 | luxury | Sandton City Lights | The district glows after the offices empty.
Sandton | Gauteng | 28.043 | -26.104 | restaurant | Nelson Mandela Square | A formal room off the square, booked late.
Soweto | Gauteng | 27.854 | -26.248 | culture | Vilakazi Street | A street of houses, museums and Sunday lunch.
Soweto | Gauteng | 27.872 | -26.235 | nightlife | Soweto Theatre Nights | The square fills when the show ends.
Soweto | Gauteng | 27.89 | -26.26 | food | Chaf Pozi | A tavern lunch with the city on the horizon.
Pretoria | Gauteng | 28.188 | -25.747 | culture | Freedom Park | A hill of names above the capital.
Pretoria | Gauteng | 28.229 | -25.74 | festival | Jacaranda Week | The avenues turn violet and the cafes move outside.
Pretoria | Gauteng | 28.21 | -25.755 | live-music | Hatfield Late | Student streets, brass, and a warm night.
Bloemfontein | Free State | 26.225 | -29.116 | sport | Free State Stadium | Floodlights over the Naval Hill side of the city.
Bloemfontein | Free State | 26.214 | -29.11 | restaurant | Second Avenue | A calm dining street under jacarandas.
Clarens | Free State | 28.419 | -28.516 | market | Clarens Art Square | Makers on the square beneath the Maluti foothills.
Clarens | Free State | 28.43 | -28.51 | outdoors | Golden Gate View | Sandstone cliffs in late light.
Bethlehem | Free State | 28.307 | -28.23 | food | Dihlabeng Cherry Season | Roadside stalls when the orchards turn.
Kimberley | Northern Cape | 24.762 | -28.738 | culture | The Big Hole | The old mine, lit at night, still the centre of town.
Kimberley | Northern Cape | 24.75 | -28.73 | festival | Diamond Cup | A desert-edge weekend of racing and dust.
Upington | Northern Cape | 21.256 | -28.454 | food | Orange River Tables | Raisin harvest suppers along the river.
Upington | Northern Cape | 21.24 | -28.46 | outdoors | Kalahari Dusk | The sky goes copper before the town lights come on.
Springbok | Northern Cape | 17.886 | -29.664 | festival | Namaqualand Flowers | The veld flowers, and the town fills for a fortnight.
Sutherland | Northern Cape | 20.661 | -32.395 | outdoors | Observatory Night | A dark sky and a cold, clear Karoo night.
Polokwane | Limpopo | 29.468 | -23.896 | sport | Peter Mokaba Stadium | A match night that can be heard across the city.
Polokwane | Limpopo | 29.455 | -23.9 | market | Polokwane Civic Market | Produce and clothing under a wide roof.
Hoedspruit | Limpopo | 31.05 | -24.35 | luxury | Kapama Night | A lodge dinner after the afternoon drive.
Hoedspruit | Limpopo | 31.04 | -24.34 | outdoors | Blyde Canyon Lookout | Three rondavels in afternoon haze.
Phalaborwa | Limpopo | 31.141 | -23.943 | outdoors | Kruger Gate Dawn | The gate opens and the bush is still cool.
Skukuza | Mpumalanga | 31.591 | -24.995 | outdoors | Skukuza River | A rest camp evening with hippos in the dark.
Mbombela | Mpumalanga | 30.97 | -25.475 | sport | Mbombela Stadium | A low, wild-fig stadium on the edge of the lowveld.
Mbombela | Mpumalanga | 30.985 | -25.47 | food | Lowveld Citrus Market | Winter oranges and a Saturday queue.
Hazyview | Mpumalanga | 31.13 | -25.04 | restaurant | Numbi Road Grill | A stop between the escarpment and the park.
Sabie | Mpumalanga | 30.78 | -25.09 | outdoors | Lisbon Falls | A short walk to falling water above the town.
Graskop | Mpumalanga | 30.84 | -24.93 | market | Graskop Pancake Square | A small square that feeds the panorama route.
Dullstroom | Mpumalanga | 30.105 | -25.418 | luxury | Dullstroom Trout Evening | Fires, wool blankets, and a cold highland night.
Rustenburg | North West | 27.242 | -25.667 | sport | Royal Bafokeng Stadium | Platinum belt match days under a wide sky.
Sun City | North West | 27.088 | -25.34 | luxury | Valley of Waves | A resort evening that keeps its own lights on.
Sun City | North West | 27.1 | -25.35 | live-music | Superbowl Night | A large room that still books a national act.
Mahikeng | North West | 25.644 | -25.856 | culture | Mahikeng Museum Mile | A quiet civic street with a long local memory.
Pilanesberg | North West | 27.08 | -25.24 | outdoors | Pilanesberg Hide | A waterhole watch as the day drops.
Welkom | Free State | 26.735 | -27.977 | car-meet | Welkom Mine Cruise | Goldfields cars on a wide, empty boulevard.
Harrismith | Free State | 29.13 | -28.27 | sport | Platberg Challenge | A town race up the flat-topped mountain.
Ladysmith | KwaZulu-Natal | 29.78 | -28.56 | culture | Siege Museum Evening | A small museum that opens for winter talks.
Newcastle | KwaZulu-Natal | 29.932 | -27.756 | live-music | Newcastle Town Hall | A civic hall that still hosts a proper band.
Port Edward | KwaZulu-Natal | 30.22 | -31.05 | beach | Wild Coast South | The last KwaZulu-Natal beach before the coast turns wild.
Port St Johns | Eastern Cape | 29.545 | -31.628 | beach | Second Beach | A river mouth, a mountain, and a slow afternoon.
Aliwal North | Eastern Cape | 26.711 | -30.693 | luxury | Hot Springs Evening | Thermal water after a long N6 day.
Colesberg | Northern Cape | 25.097 | -30.72 | restaurant | Karoo Lamb Table | A one-street town and a serious plate.
Beaufort West | Western Cape | 22.583 | -32.352 | food | Karoo Lamb Festival | The N1 town cooks for a weekend in winter.
Worcester | Western Cape | 19.448 | -33.646 | festival | Worcester Wine and Food | Valley producers in the town square.
Paarl | Western Cape | 18.97 | -33.734 | luxury | Laborie Evening | Vineyards against the Paarl rock at dusk.
Robertson | Western Cape | 19.883 | -33.803 | food | Robertson Wine Valley | Breede river tables and a long Saturday.
Swellendam | Western Cape | 20.441 | -34.023 | culture | Drostdy Precinct | Cape Dutch rooms on the garden route turnoff.
Cape Agulhas | Western Cape | 20.002 | -34.83 | outdoors | Africa's Southern Tip | Two oceans, a lighthouse, and a hard wind.
Arniston | Western Cape | 20.23 | -34.667 | restaurant | Kassiesbaai Fish | A fishing village lunch in a whitewashed cottage.
Simon's Town | Western Cape | 18.433 | -34.193 | beach | Boulders Boardwalk | Penguins, granite, and a cold swim.
Kalk Bay | Western Cape | 18.449 | -34.127 | market | Kalk Bay Harbour | Boats, chips, and a brass band on the quay.
Hout Bay | Western Cape | 18.356 | -34.048 | food | Hout Bay Harbour | Working boats and a late fish counter.
`.trim();

const records = catalog
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line.length > 0)
  .map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    if (parts.length !== 7) throw new Error(`Place line ${index + 1} must have 7 fields.`);

    const city = requirePart(parts, 0, index + 1);
    const province = requirePart(parts, 1, index + 1);
    const lng = Number(requirePart(parts, 2, index + 1));
    const lat = Number(requirePart(parts, 3, index + 1));
    const kindId = requirePart(parts, 4, index + 1);
    const name = requirePart(parts, 5, index + 1);
    const description = requirePart(parts, 6, index + 1);

    if (!kindIds.has(kindId)) throw new Error(`Unknown kind "${kindId}" on line ${index + 1}.`);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
      throw new Error(`Invalid coordinates on line ${index + 1}.`);
    }

    const kind = kindById(kindId as GroovKind);
    const id = slug(`${name}-${city}`);

    return {
      id,
      name,
      category: kind.label,
      kind: kind.id,
      city,
      province,
      description,
      coordinates: [lng, lat] as [number, number],
    };
  });

const seen = new Set<string>();
for (const record of records) {
  if (seen.has(record.id)) throw new Error(`Duplicate place id: ${record.id}`);
  seen.add(record.id);
}

export const venturePlaces: VenturePlace[] = records.map((record) => ({
  ...record,
  motion: motionFor(record.id),
}));
