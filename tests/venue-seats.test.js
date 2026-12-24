import assert from "node:assert/strict";
import { buildColliders } from "../js/zones.js";
import { SIT_SPOTS, PROPS } from "../js/people.js";
import { resolveMovement } from "../js/collision.js";
import { selectInteraction, blockedSegment } from "../js/interactions.js";
import { dinerColliders } from "../js/interiors/diner-layout.js";
import { hotelLobbyColliders } from "../js/interiors/hotel-layout.js";

const world = buildColliders([...dinerColliders(), ...hotelLobbyColliders()]);
const eye = ([x, z]) => ({ x, y: 1.7, z });
const candidates = [
  ...PROPS.map(p => ({ ...p, aimY: 1.05, reach: p.r })),
  ...SIT_SPOTS.map(s => ({ ...s, aimY: 0.62, reach: 2.15 })),
];

// Follow a continuous path from the street, past the counter, to each prompt.
// Each segment is axis aligned, like player navigation through a narrow aisle.
const paths = {
  "diner-booth": [[-27, 13], [-27, 10], [-32.97, 10], [-32.97, -9.43], [-36.6, -9.43]],
  "diner-menu": [[-27, 13], [-27, 10], [-32.97, 10], [-32.97, -0.1], [-28.6, -0.1]],
  "hotel-lobby": [[25, 13], [25, 10], [29.6, 10], [29.6, -4.57], [31.8, -4.57]],
};
for (const [id, path] of Object.entries(paths)) {
  for (let i = 1; i < path.length; i++) {
    const next = eye(path[i]);
    assert.deepEqual(resolveMovement({ ...next }, eye(path[i - 1]), world), next, id + " has a clear approach");
  }
  const position = eye(path.at(-1));
  const spot = candidates.find(p => p.id === id);
  const dx = spot.x - position.x, dy = spot.aimY - position.y, dz = spot.z - position.z;
  const distance = Math.hypot(dx, dy, dz);
  const forward = { x: dx / distance, y: dy / distance, z: dz / distance };
  for (const touch of [false, true]) {
    const hit = selectInteraction({ position, forward, candidates, boxes: world.boxes, touch });
    assert.equal(hit?.id, id, id + " can be selected in the furnished room");
  }
  if (id !== "diner-menu") {
    // Raising a seat's collision height to 2 m incorrectly makes it a wall
    // and blocks aiming at the cushion. Removing its box allows walking through.
    const destination = eye([spot.x, spot.z]);
    const stopped = resolveMovement({ ...destination }, position, world);
    assert.notDeepEqual(stopped, destination, id + " physically stops a walking player");
    assert.deepEqual(resolveMovement({ ...position }, destination, world), position, id + " can be left after standing");
  }
}
assert.ok(blockedSegment(eye([31.42, 0]), eye([31.42, 3]), world.boxes), "the marble column blocks sight");
assert.ok(resolveMovement(eye([33.08, 4]), eye([33.08, 7]), world).z > 6, "the luggage cart is solid");
console.log("ok  walks from 47th Street, Dottie's booth and menu, Astoria seats, columns and luggage");
