/* MIDTOWN GIN — rect x 19.6..29.6, z 32.05..40.0 (storefront z 32.05), ceiling underside y 3.84; door gap x 23.35..25.85.
   Targets: NPC rosie (24.6, 37.15); prop gin-counter (24.6, 36.5); enter-liquor drops you at (24.6, 33.5) facing z 37.1;
   street-life.js hides a "47TH REGULAR" seal at (24.6, 1.25, 37.4) on the counter.
   Collider: counter x 20.4..28.8, z 37.5..39.25. */
import * as THREE from "three";
import { addBox, unitBox } from "../kit.js";
import { randomPedestrian, randomLounge } from "../human.js";
import { card, sharedMats, shopRoom } from "./common.js";

export function colliders() {
  return [{ minX: 20.4, maxX: 28.8, minZ: 37.5, maxZ: 39.25, minY: -1, maxY: 1.5 }];
}

export function build({ root, mats, shop, lamp, place, crowds }) {
  const { wood } = mats;
  const { marble } = sharedMats();
  addBox(root, unitBox, wood, 24.6, 0.02, 36.0, 9.6, 0.04, 7.6);
  addBox(root, unitBox, wood, 24.6, 0.55, 38.3, 8.4, 1.1, 1.5);
  addBox(root, unitBox, marble, 24.6, 1.14, 38.3, 8.2, 0.08, 1.35);
  for (const x of [21.2, 28.0]) {
    addBox(root, unitBox, wood, x+(x<24.6?-.3:.3), 1.4, 35.8, 0.08, 2.5, 4.8);
  }
  lamp(24.6, 35.3, 0xffb25a, 24);
  crowds.push(place(randomPedestrian(0.47, { outfit: "hood", anim: "lean" }), 21.8, 34.2, 0.8, "lean"));
  crowds.push(place(randomLounge(0.66, { anim: "idle" }), 27.4, 35.5, -2.2, "idle"));

  shopRoom(root, mats, shop, 0x887553);
  card(root, ["THE SMOOTH CENTURY", "SEALED BOTTLES • HONEST COMPANY"], 24.6, 3.32, 39.8, 6.3, 0.38, { ink: "#ffe2ab", paper: "#412025", trim: "#deae60" });
  for (let i = 0; i < 3; i++) {
    addBox(root, unitBox, wood, 21 + i * 1.1, 0.35, 33.5, 0.85, 0.7, 0.65);
    card(root, ["MIDTOWN", "RESERVE"], 21 + i * 1.1, 0.39, 33.15, 0.63, 0.42, { ink: "#5d4933", paper: "#bc9c68" });
  }
  return {};
}
