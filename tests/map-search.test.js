import assert from "node:assert/strict";
import { cityMap } from "../js/map/map-data.js";
import { searchMap } from "../js/map/map-search.js";
import { PHONES } from "../js/dispatch.js";
import { buildColliders } from "../js/zones.js";

const player = { x: 0, z: 15.5 };
const find = phrase => searchMap(phrase, player);
const { places, stations, venues, roads } = cityMap();

// Every clickable pin is also directly discoverable, including the station and
// the district that share an internal id. Results preserve the entrance data.
for (const item of places) {
  const hit = find(item.name)[0];
  assert.equal(hit.type, "place");
  assert.equal(hit.item, item);
}
for (const item of stations) {
  const hit = find(item.name)[0];
  assert.equal(hit.type, "station");
  assert.equal(hit.item, item);
}
for (const venue of venues) assert.ok(find(venue.name).length, venue.name);
assert.equal(find("Meridian Radio")[0].item.id, "meridian");
assert.equal(find("M2")[0].item.id, "home-parkview");
assert.equal(find("DOTTIE’S")[0].item.id, "diner");
assert.equal(find("rexS")[0].item.id, "records");
assert.equal(find("  station   47th  Street ")[0].item.id, "47th");
assert.equal(find("Times Sq")[0].item.id, "timessquare");
assert.equal(find("cinema")[0].item.id, "rivoli");
for (const query of ["Palace Arcade", "pinball", "Sky Queen", "Riptide"]) {
  assert.equal(find(query)[0].item.id, "comet", query);
}
assert.equal(find("3rd AVE EL")[0].item.id, "garment");
assert.equal(find("third avenue")[0].item.id, "road-3-avenue");
assert.deepEqual(find("missing landmark"), []);

const nearby = find("");
assert.equal(nearby.length, 5);
assert.ok(nearby.every((r, i) => !i || nearby[i - 1].distance <= r.distance));
assert.equal(find("phone").length, Object.keys(PHONES).length);
for (const [id, phone] of Object.entries(PHONES)) {
  const first = searchMap("payphone", phone)[0];
  assert.equal(first.item.id, "phone-" + id);
  assert.equal(first.distance, 0);
}

// All repeated street segments resolve to one entry, on the pavement rather
// than inside the footprint of a building.
const boxes = buildColliders([]).boxes;
for (const name of new Set(roads.map(r => r.name))) {
  const result = find(name).filter(hit => hit.label === "Street");
  if (!result.length) {
    assert.ok(places.some(p => p.name.split(" · ")[0] === name));
    continue;
  }
  const rows = result.filter(hit => hit.item.name === name);
  assert.equal(rows.length, 1, name);
  const { x, z } = rows[0].item;
  assert.ok(Number.isFinite(x) && Number.isFinite(z));
  assert.ok(!boxes.some(b => b.minY < 1.7 && b.maxY > 0.3 && x + 0.3 > b.minX &&
    x - 0.3 < b.maxX && z + 0.3 > b.minZ && z - 0.3 < b.maxZ), name);
}
console.log("map search: pins, station names, building signs, aliases, road destinations and nearby phones");
