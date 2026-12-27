import assert from "node:assert/strict";
import { STARTS, startDetails } from "../js/title.js";
import { preferences } from "../js/preferences.js";
import { bearing, createNavigator } from "../js/wayfinder.js";
import { taxiTarget } from "../js/taxi/taxi.js";
import { onRoad } from "../js/heat.js";
import { PHONES } from "../js/dispatch.js";
import { createSaveSession, saveProgress } from "../js/progress.js";

const memory = { getItem() { return this.raw; }, setItem(key, value) { this.raw = value; } };
const first = createSaveSession(memory);
first.save({ visits: 1 });
const second = createSaveSession(memory);
assert.ok(first.isCurrent() && second.isCurrent());
second.save({ visits: 2 });
assert.ok(!first.isCurrent() && second.isCurrent(), "an old tab cannot checkpoint over a new one");
saveProgress({ visits: 3 }, memory);
assert.ok(!second.isCurrent(), "checkpoint detects externally restored backups");

assert.deepEqual(STARTS.map(s => s.id), ["story", "dispatch", "taxi", "broadway", "marigold", "harbor", "comet", "tower", "salon", "street"]);
assert.equal(startDetails("missing").id, "story");
assert.match(startDetails("story", { started: true }).line, /Continue.*REXA/);
assert.match(startDetails("story", { started: true, ending: "stay" }).line, /complete/i);
assert.match(startDetails("dispatch", null, { id: "take" }).line, /hold/);
assert.equal(startDetails("taxi", { started: true }).name, "Checker cab");

const defaults = preferences(null, true);
assert.equal(defaults.reducedFx, true);
assert.deepEqual(preferences({ sensitivity: 0, fov: Infinity, hands: 0, muted: "yes", tipsy: true }, true), defaults);
assert.deepEqual(preferences({ ...defaults, reducedFx: false, crowd: false, fov: 78 }, true),
    { ...defaults, reducedFx: false, crowd: false, fov: 78 });

const origin = { x: 0, z: 0 }, ahead = { x: 0, z: -1 }, right = { x: 1, z: 0 };
assert.equal(bearing(origin, ahead, right).angle, 90);
assert.equal(bearing(origin, right, ahead).angle, -90);
assert.equal(Math.abs(bearing(origin, ahead, { x: 0, z: 1 }).angle), 180);
assert.equal(bearing(origin, right, { x: 3, z: 4 }).metres, 5);

const route = createNavigator(), start = { x: 14.4, z: 18.85 };
assert.equal(route(start, right, null), null);
for (const phone of Object.values(PHONES)) {
    const trip = route(start, right, phone);
    assert.ok(trip.points.length && trip.points.every(p => onRoad(p.x, p.z, 1)), phone.name);
    assert.ok(trip.metres >= Math.hypot(phone.x - start.x, phone.z - start.z) - .01);
}
const target = { x: 140, z: 153.9 }, outward = route(start, right, target);
assert.match(outward.hint, /^Right in /);
assert.equal(route(start, { x: -1, z: 0 }, target).hint, "Turn around");
assert.ok(route({ x: 109, z: 21 }, right, target).target.z > 40, "points out of the junction");
assert.match(route({ x: 110, z: 65 }, { x: 0, z: 1 }, target).hint, /^Left in /);
assert.ok(route({ x: 140, z: 153.9 }, right, target).metres < 1);
const fare = taxiTarget({ on: true, stage: "pickup", fare: { pickup: target } }, start, outward.metres);
assert.ok(fare.hud.includes(Math.round(outward.metres) + " M"), "fare line agrees with route distance");
console.log("midtown: six starts, saved settings, camera bearings, taxi distances, junctions and payphone routes");
