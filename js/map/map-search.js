/* A small street directory. Resolve building labels to the existing map pins so a
   search and a click both lead to the same door, even when the signs differ. */
import { cityMap } from "./map-data.js";
import { HOMES } from "../life.js";
import { PHONES } from "../dispatch.js";

const names = {
  belmontplaza: "Belmont Photo Salon camera club exhibition gallery hotel Starlight Gardens WBLM 900 recording studio bowling Lucky Lanes rooftop telescope elevator",
  club: "Velvet Tuesday nightclub lounge", meridian: "Meridian Radio",
  barber: "barber", florist: "florist flowers", rivoli: "cinema theatre movies",
  marigold: "S.S. Marigold ship detective mystery midnight gala diamond cabin bridge jewel caper",
  harbor: "North River Boat Club Bluebird speedboat time trials regatta scenic tour marina cruise",
  royal: "Royal Broadway The Last Express picture palace screening Times Square movie",
  comet: "Comet Pier Palace Arcade pinball Orbit Roll-a-Ball amusement park Ferris wheel Sky Queen Riptide roller coaster",
  pier47: "waterfront north river", hotel: "Hotel Astoria", liquor: "liquor",
};
const labels = { landmark: "Landmark", shop: "Shop", local: "Place" };
const abbreviations = { av: "avenue", ave: "avenue", st: "street", sq: "square", rd: "road", third: "3", seventh: "7", eighth: "8", twelfth: "12" };

function normalise(value) {
  return value.toLowerCase().replace(/[’']/g, "").replace(/(\d)(st|nd|rd|th)\b/g, "$1")
    .replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\b[a-z]+\b/g, word => Object.hasOwn(abbreviations, word) ? abbreviations[word] : word);
}

function buildIndex() {
  const { places, stations, roads } = cityMap();
  const entries = [];
  function add(item, label, aliases = "", type = "place") {
    const title = normalise(item.name);
    const words = normalise([title, label, aliases].join(" ")).split(" ");
    entries.push({ item, type, label, title, words });
  }
  for (const place of places) add(place, labels[place.kind], names[place.id]);
  for (const station of stations) add(station, station.el ? "Elevated" : "Subway", "station train " + station.line, "station");
  for (const home of HOMES.filter(h => h.floorY === 0)) {
    add({ id: "home-" + home.id, name: home.number + " · " + home.name, x: home.entryX, z: home.entryZ }, "Home", "Mercer Row");
  }
  for (const [id, phone] of Object.entries(PHONES)) {
    add({ id: "phone-" + id, name: phone.name + " payphone", x: phone.x, z: phone.z }, "Phone", "telephone dispatch");
  }

  // A road can span several blocks. Use the pavement of the first named
  // stretch, preferring the game's own landmark for streets that have one.
  const seen = new Set(places.map(place => place.name.split(" · ")[0]));
  for (const { name, a, b, width } of roads) {
    if (seen.has(name)) continue;
    seen.add(name);
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const side = (width / 2 + 1.5) / Math.hypot(dx, dz);
    const x = (a[0] + b[0]) / 2 - side * dz, z = (a[1] + b[1]) / 2 + side * dx;
    add({ name, id: "road-" + normalise(name).replaceAll(" ", "-"), x, z }, "Street");
  }
  return entries;
}

let index;
export function searchMap(query, player) {
  index ??= buildIndex();
  const phrase = normalise(query);
  const terms = phrase.split(" ");
  const hits = [];
  for (const { item, type, label, title, words } of index) {
    if (!terms.every(term => words.some(word => word.startsWith(term)))) continue;
    // The place itself comes before its namesake payphone, even when the
    // phone is nearer. Still honour exact matches and explicit phone queries.
    const rank = !phrase || title === phrase ? 0
      : label === "Phone" ? 4
      : title.startsWith(phrase) ? 1
      : title.includes(phrase) ? 2 : 3;
    const distance = player ? Math.hypot(player.x - item.x, player.z - item.z) : 0;
    hits.push({ item, type, label, rank, distance });
  }
  hits.sort((a, b) => a.rank - b.rank || a.distance - b.distance || a.item.name.localeCompare(b.item.name));
  return phrase ? hits : hits.slice(0, 5);
}
