import assert from "node:assert/strict";
import { getZone, buildColliders } from "../js/zones.js";
import { buildings, onStreet } from "../js/openworld/layout.js";
import { ROYAL, royalDoors } from "../js/royal/entry.js";
import { searchMap } from "../js/map/map-search.js";
import { selectInteraction } from "../js/interactions.js";
import { printSize, focalAngle } from "../js/render/lens.js";

const houses = ["lyric", "orpheum", "royal", "gazette"];
const blocks = buildings();
const colliders = buildColliders([]).boxes;
const solid = (x, z) =>
    colliders.some((b) => b.maxY > 1.65 && b.minY <= 0 && b.minX < x && b.maxX > x && b.minZ < z && b.maxZ > z);
for (const id of houses) {
    const lot = blocks.find((b) => b.id === id);
    assert.ok(lot && solid(lot.x, lot.z), id);
    for (const other of blocks) {
        if (other === lot) continue;
        assert.ok(
            Math.abs(lot.x - other.x) >= (lot.w + other.w) / 2 || Math.abs(lot.z - other.z) >= (lot.d + other.d) / 2,
            id + " overlaps " + other.id,
        );
    }
    for (const side of [-1, 1])
        for (let i = 0; i <= 12; i++) {
            const x = lot.x + (side * lot.w) / 2,
                z = lot.z + lot.d * (i / 12 - 0.5);
            assert.ok(!onStreet(x, z, -5.2), id + " extends into traffic");
        }
}
assert.equal(getZone(-242.55, 35.7, 0), "timessquare");
assert.equal(solid(-242.55, 35.7), false);
for (let z = 34; z < 87; z += 0.5) assert.equal(solid(-264, z), false, "theater pavement stays walkable");
assert.equal(searchMap("last express", { x: 0, z: 0 })[0].item.id, ROYAL.id);
for (const door of royalDoors) {
    assert.equal(solid(ROYAL.x, door.z), false);
    assert.equal(
        selectInteraction({
            position: { x: ROYAL.x, y: 1.7, z: door.z },
            forward: { x: -1, y: 0, z: 0 },
            candidates: royalDoors,
            boxes: colliders,
        }),
        door,
    );
}
assert.deepEqual(printSize(1440, 810, 1.5), { x: 112, y: 0, w: 1215, h: 810 });
assert.deepEqual(printSize(390, 844, 1), { x: 0, y: 227, w: 390, h: 390 });
for (const [w, h] of [
    [1440, 810],
    [390, 844],
    [281, 442],
    [800, 391],
]) {
    for (const ratio of [0, 1, 1.5, 2.39]) {
        const rect = printSize(w, h, ratio);
        assert.ok(rect.w <= w && rect.h <= h);
        assert.ok(rect.w === w || rect.h === h);
        assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= w && rect.y + rect.h <= h);
        if (ratio) assert.ok(Math.abs(rect.w / rect.h - ratio) < 0.02);
    }
    let previous = 180;
    for (let lens = 14; lens <= 100; lens++) {
        const fov = focalAngle(lens, w / h);
        assert.ok(fov > 0 && fov < previous);
        previous = fov;
    }
}
console.log("Broadway lots, theater frontage, Times Square arrival, focal lengths and four print formats passed.");
