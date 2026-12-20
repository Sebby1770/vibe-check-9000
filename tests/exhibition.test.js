import assert from "node:assert/strict";
import { normalizeCommerce } from "../js/commerce.js";
import { SUBJECTS, exhibitionRoute, hangPrint, normalizeExhibition, openShow, salonWaypoint } from "../js/exhibition.js";
import { loadProgress, touchVisit } from "../js/progress.js";
import { readBackup, writeBackup } from "../js/save-backup.js";
import { SALON_DESK, SEATS } from "../js/openworld/belmont-layout.js";
import { buildColliders, getZone, isOutside } from "../js/zones.js";
import { resolveMovement } from "../js/collision.js";
import { selectInteraction } from "../js/interactions.js";
import { searchMap } from "../js/map/map-search.js";

const jpeg = "data:image/jpeg;base64,Zm9v";
const fresh = normalizeCommerce().exhibition;
assert.deepEqual(fresh, { active: false, prints: {}, paid: false });
assert.equal(hangPrint(fresh, "club", jpeg), fresh);
assert.deepEqual(normalizeExhibition({ prints: { unmatched: jpeg, diner: "file.jpg", club: jpeg.repeat(3000) } }), fresh);
let show = { ...fresh, active: true };
assert.equal(hangPrint(show, "plaza", jpeg), show);
for (const { zone } of SUBJECTS) {
    assert.equal(openShow(show).pay, 0);
    assert.equal(exhibitionRoute(show).id, "salon-" + zone);
    const previous = show;
    show = hangPrint(show, zone, jpeg);
    assert.equal(previous.prints[zone], undefined);
}
assert.equal(exhibitionRoute(show).id, "salon-plaza");
const retake = hangPrint(show, "club", jpeg + "a");
assert.equal(retake.prints.club, jpeg + "a");
assert.equal(Object.keys(retake.prints).length, 6);
const opened = openShow(retake);
assert.equal(opened.pay, 75);
assert.equal(opened.show.active, false);
assert.equal(openShow(opened.show).pay, 0);

let progress = touchVisit(loadProgress({ getItem: () => null }), "2026-12-19");
progress.night.commerce.exhibition = opened.show;
progress = readBackup(writeBackup(progress)).progress;
assert.deepEqual(progress.night.commerce.exhibition, opened.show);
assert.deepEqual(touchVisit(progress, "2026-12-20").night.commerce.exhibition, opened.show);

const walls = buildColliders();
function walk(x, z, toX, toZ) {
    const pos = { x: toX, y: 1.7, z: toZ };
    resolveMovement(pos, { x, z }, walls);
    return [pos.x, pos.z];
}
assert.deepEqual(walk(65, 155.5, 65, 165), [65, 165]);
assert.deepEqual(walk(65, 165, 65, 156), [65, 156]);
assert.ok(walk(61, 156, 61, 164)[1] <= 158);
assert.ok(walk(65, 165, 65, 174)[1] < 168);
const scene = searchMap("photo salon", { x: 0, z: 15 })[0];
assert.equal(scene.item.id, "belmontplaza");
assert.ok(isOutside(65, 156));
assert.ok(!isOutside(65, 165));
assert.equal(getZone(65, 165), "plaza");
for (const z of [164.5, 165.5, 167.05])
    assert.equal(
        selectInteraction({
            position: { x: 65, z, y: 1.7 },
            forward: { x: 0, y: 0, z: 1 },
            candidates: [SALON_DESK],
            boxes: walls.boxes,
        })?.id,
        "salon-desk",
    );
for (const seat of SEATS) {
    assert.deepEqual(walk(65, 174, seat.x, 174), [seat.x, 174]);
    assert.deepEqual(walk(seat.x, 174, seat.x, 175), [seat.x, 175]);
}
const next = exhibitionRoute(fresh);
assert.equal(salonWaypoint({ x: 65, z: 165 }, next, "plaza").target.z, 156);
assert.match(salonWaypoint({ x: 65, z: 156 }, next, "plaza").hint, /47 St/);
assert.match(salonWaypoint({ x: 0, z: 5 }, next, "club").hint, /photo/);
const home = exhibitionRoute(opened.show);
const guide = (x, z, route = home) => salonWaypoint({ x, z }, route, "subway").target;
assert.ok(guide(-22.4, 27).z > 29.1);
assert.ok(guide(-22.4, 29.18).x > -21);
assert.deepEqual(guide(-19, 29.18), { x: -16.7, z: 27.6 });
assert.ok(guide(-16.7, 28.6, next).z > 29.1);
assert.ok(guide(-22.4, 29.1, next).z < 26.85);
assert.match(salonWaypoint({ x: 27.4, z: 157 }, home, "plaza").hint, /canopy/);
assert.ok(salonWaypoint({ x: 65, z: 156 }, home, "plaza").target.z > 158);
assert.ok(salonWaypoint({ x: 14.6, z: 5 }, exhibitionRoute(fresh, SUBJECTS[1]), "lounge").target.z < 2.15);
assert.ok(salonWaypoint({ x: 14.6, z: 5 }, next, "lounge").target.z > 10.15);
assert.equal(salonWaypoint({ x: 65, z: 165 }, { id: "taxi" }, "plaza"), null);
console.log("ok  Belmont Plaza entrance, wings, desk, Photo Salon directions, six prints, single payout and permanent save");
