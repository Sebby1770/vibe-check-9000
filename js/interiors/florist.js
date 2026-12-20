/* LILY'S (florist) — rect x -15.4..-9.0, z 32.05..40.0 (storefront z 32.05), ceiling underside y 3.84; door gap x -13.45..-10.95.
   Targets: NPC lily (-12.2, 37.15); prop florist-counter (-12.2, 36.7); enter-florist drops you at (-12.2, 33.5) facing z 37.1;
   street-life.js hides a "47TH REGULAR" seal at (-12.2, 1.25, 37.5) on the work table.
   Collider: work table x -14.7..-9.7, z 37.6..39.15. */
import * as THREE from "three";
import { addBox, unitBox } from "../kit.js";
import { randomLounge } from "../human.js";
import { card, sharedMats, shopRoom } from "./common.js";

export function colliders() {
  return [{ minX: -14.7, maxX: -9.7, minZ: 37.6, maxZ: 39.15, minY: -1, maxY: 1.35 }];
}

export function build({ root, mats, shop, lamp, place, crowds }) {
  const { wood, cream } = mats;
  const { brass, paper } = sharedMats();
  addBox(root, unitBox, cream, -12.2, 0.02, 36.0, 6.0, 0.04, 7.6);
  addBox(root, unitBox, wood, -12.2, 0.48, 38.3, 4.8, 0.7, 1.2);
  lamp(-12.2, 35.4, 0xffadbd, 11).position.y = 3.02;
  crowds.push(place(randomLounge(0.18, { anim: "idle" }), -10.8, 34.6, -0.5, "idle"));

  shopRoom(root, mats, shop, 0xc2b29b);
  card(root, ["LILY'S FLOWER STUDIO", "A LITTLE COLOR FOR THE PIANO"], -12.2, 3.405, 39.77, 4.8, 0.47, { ink: "#fff1d9", paper: "#6d273b", trim: "#ffcab2" });
  addBox(root, unitBox, paper, -12.2, 0.9, 38.3, 2.5, 0.02, 0.6);
  addBox(root, unitBox, brass, -11.1, 0.95, 38.0, 0.28, 0.055, 0.12);
  return {};
}
