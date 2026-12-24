/* The Astoria. Bronze etched lift doors, a luggage trolley, reading lights
   and a coffered ceiling all share the original arrival hall's material batches. */
import { boxBatch } from './batch.js';
import { HOTEL_TROLLEY, HOTEL_LAMPS, HOTEL_COLUMNS } from './hotel-layout.js';
import * as THREE from 'three';
import { venueArt } from './venue-art.js';
import { animateHuman, randomPedestrian } from '../human.js';
import { brass, black, cream, jade, opal, walnut, burgundy, metal, glow } from './workshop.js';
import { HOTEL_STAIRS, SECOND_Y } from '../zones.js';

const right = Math.PI / 2,
  gold = metal(0xe8b461),
  bronze = metal(0x855329);
const onyx = 0x10292a,
  mahogany = 0x422523,
  claret = 0x7e2131;
const lamp = glow(0xffbd69);

export function salonGuest(place, crowds) {
  const guest = randomPedestrian(0.317, { outfit: 'salesman', anim: 'sit', fabric: 0x324863 });
  place(guest, 23.21, -8.837, -0.09, 'sit', { sitHips: 0.789 / guest.scale.y });
  guest.userData.interiorDetail = { x: 23.21, y: 1, z: -8.837, range: 31 };
  animateHuman(guest, 0, { mode: 'sit' });
  // Grip the folded evening edition by one corner. It follows the wrist through
  // every idle movement and disappears with its reader if crowds are disabled.
  const print = venueArt(),
    wrist = guest.userData.joints.lHand;
  const leaves = boxBatch();
  for (const face of [0, Math.PI]) leaves.geo(print.material, print.cells.gazette, 0, 0, 0, 1, 1, 1, face);
  const paper = new THREE.Group();
  leaves.flush(paper);
  paper.position.set(0.012, 1.081, 0.472);
  paper.rotation.x = 0.409;
  paper.scale.set(0.447, 0.254, 1);
  guest.add(paper);
  wrist.attach(paper);
  crowds.push(guest);
}

function lifts(t) {
  const { box, cyl, padded, oval } = t;
  // Raised frames are stepped outwards from the green marble wall.
  box(onyx, 28.61, 2.09, -15.908, 9.157, 4.005, 0.136);
  for (const x of [26.4, 30.8]) {
    box(black, x, 1.788, -15.756, 3.127, 3.338, 0.181);
    box(gold, x, 1.439, -15.633, 2.732, 2.729, 0.106);
    box(black, x, 1.446, -15.556, 2.605, 2.667, 0.068);
    t.inlay('lift', x, 1.441, -15.512, 2.555, 2.641);
    box(bronze, x, 1.444, -15.5, 0.036, 2.65, 0.035);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const px = x + (1.36 + 0.144 * i) * side;
        const h = 2.891 + 0.214 * i;
        box(i % 2 ? bronze : brass, px, h / 2 + 0.107, -15.583 + i * 0.052, 0.132, h, 0.316);
        box(onyx, px, h / 2 + 0.112, -15.417 + i * 0.052, 0.056, h - 0.12, 0.021);
        box(gold, px, 0.281, -15.375, 0.14, 0.339, 0.383);
      }
      box(gold, x + side * 0.233, 1.439, -15.476, 0.053, 0.684, 0.061);
    }
    box(gold, x, 2.818, -15.484, 2.778, 0.09, 0.181);
    box(onyx, x, 3.126, -15.622, 2.548, 0.519, 0.135);
    t.inlay('dial', x, 3.117, -15.538, 1.02, 0.493);
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++)
        box(k ? brass : opal, x + side * 0.887, 3.124 + k * 0.076, -15.531, 0.645 - Math.abs(k) * 0.193, 0.028, 0.041);
    }
    box(gold, x, 3.391, -15.496, 3.249, 0.073, 0.174);
    box(black, x, 0.121, -15.41, 3.348, 0.082, 0.689);
    for (let i = 0; i < 4; i++) box(brass, x, 0.171, -15.275 + i * 0.051, 3.287, 0.012, 0.02);
    t.shadow(x, 0.112, -15.164, 5.688, 1.971);
    t.pool(0xffb554, x, 0.119, -14.985, 3.709, 3.744);
  }
  for (const x of [24.238, 28.6, 32.962]) {
    for (const [i, w] of [0.831, 0.692, 0.449].entries()) {
      box(i % 2 ? brass : onyx, x, 2.064, -15.786 + i * 0.107, w, 3.956, 0.293);
    }
    for (let i = -2; i <= 2; i++) {
      const h = 1.811 - 0.292 * Math.abs(i);
      const px = x + i * 0.081;
      cyl(i % 2 ? lamp : opal, px, 2.651, -15.376, 0.038, h, 0.038, 9);
      for (const sign of [-1, 1]) box(brass, px, 2.651 + sign * h * 0.5, -15.376, 0.081, 0.102, 0.106);
    }
    for (const y of [0.224, 1.556, 3.855]) box(brass, x, y, -15.532, 0.653, 0.121, 0.442);
    if (x === 28.6) {
      padded(brass, x, 1.273, -15.331, 0.295, 0.402, 0.052);
      for (const y of [1.181, 1.358]) {
        cyl(black, x, y, -15.288, 0.068, 0.044, 0.068, 16, 0, right);
        cyl(opal, x, y, -15.25, 0.043, 0.026, 0.043, 16, 0, right);
      }
    }
  }
  // The original two side bays now contain illuminated framed prints.
  for (const [x, w, art] of [
    [20.37, 6.86, 'swing'],
    [35.742, 4.658, 'liner'],
  ]) {
    t.paper(0x486e69, x, 2.607, -16.184, w, 2.739);
    t.print(art, x, 2.629, -16.108, w * 0.669, 1.653);
    for (const side of [-1, 1]) t.sconce(x + w * 0.422 * side, 2.59, -16.093);
    box(brass, x, 3.921, -16.1, w, 0.116, 0.159);
  }
  for (const y of [3.937, 4.021]) box(gold, 28.584, y, -15.611, 9.391, 0.058, 0.484);
  // Reading shelves with a brass divider and cloth spines.
  for (const y of [0.277, 0.799, 1.402]) box(brass, 20, y, -13.313, 3.326, 0.043, 0.102);
  for (const x of [18.414, 19.484, 20.555, 21.607]) box(mahogany, x, 0.829, -13.278, 0.108, 1.272, 0.162);
  for (let i = 0; i < 24; i++) {
    const x = 18.529 + i * 0.134,
      h = 0.273 + (i % 3) * 0.045;
    if (i % 8 === 7) continue;
    for (const y of [0.31, 0.835]) {
      box([onyx, burgundy, walnut, cream, jade][(i + (y > 0.5 ? 1 : 0)) % 5], x, y + h / 2, -13.315, 0.112, h, 0.194);
      box(brass, x, y + h - 0.071, -13.21, 0.113, 0.015, 0.022);
    }
  }
}

function column(t, x, z) {
  // Ribbed black stone with a striped brass collar and a tiered, luminous capital.
  const { box, cyl } = t;
  cyl(onyx, x, 2.061, z, 0.278, 3.934, 0.288, 16);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(i % 2 ? brass : bronze, x + Math.sin(a) * 0.286, 2.033, z + Math.cos(a) * 0.286, 0.028, 3.064, 0.018, a);
  }
  for (const [y, r, h, m] of [
    [0.159, 0.412, 0.153, black],
    [0.306, 0.357, 0.141, brass],
    [0.417, 0.338, 0.081, bronze],
    [0.507, 0.34, 0.068, gold],
    [1.025, 0.315, 0.071, brass],
    [3.224, 0.321, 0.096, gold],
    [3.44, 0.336, 0.332, opal],
    [3.646, 0.383, 0.11, gold],
    [3.779, 0.475, 0.153, bronze],
    [3.918, 0.598, 0.109, brass],
  ])
    cyl(m, x, y, z, r, h, r, 20);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(brass, x + Math.sin(a) * 0.334, 3.439, z + Math.cos(a) * 0.334, 0.036, 0.371, 0.032, a);
  }
  t.pool(0xffbc63, x, 4.152, z, 3.972, 3.981, 0, right);
  t.shadow(x, 0.115, z, 1.839, 1.823);
}

function ceiling(t) {
  // Recesses at 3.95 m leave the stairwell clear along the east wall.
  const { box } = t;
  for (const [x, w] of [
    [20.1, 6],
    [26.1, 6],
    [32.15, 6.1],
  ]) {
    for (const [z, d] of [
      [-12.6, 6.4],
      [-6.2, 6.4],
      [0.2, 6.4],
      [7.65, 8.5],
    ]) {
      const W = w - 0.421,
        D = d - 0.472;
      box(onyx, x, 4.147, z, W, 0.054, D);
      t.inlay('rose', x, 4.111, z, W - 0.126, D - 0.136, 0, right);
      for (const sign of [-1, 1]) {
        for (const [m, y, dx] of [
          [bronze, 4.079, 0.003],
          [opal, 4.112, 0.108],
          [gold, 4.024, 0.024],
        ]) {
          box(m, x + sign * (W / 2 - dx), y, z, 0.055, 0.068, D - 0.057);
          box(m, x, y, z + sign * (D / 2 - dx), W - 0.06, 0.068, 0.055);
        }
      }
    }
  }
  for (const { x, z } of HOTEL_COLUMNS) column(t, x, z);
}

function trolley(t, x, z) {
  const { box, padded, cyl, oval } = t;
  for (const dx of [-0.834, 0.834])
    for (const dz of [-0.338, 0.338]) {
      cyl(black, x + dx, 0.216, z + dz, 0.136, 0.114, 0.136, 16, 0, right);
      cyl(brass, x + dx, 0.216, z + dz, 0.074, 0.124, 0.074, 12, 0, right);
      box(gold, x + dx, 0.32, z + dz, 0.153, 0.221, 0.062);
      cyl(gold, x + dx, 0.36, z + dz, 0.059, 0.18);
    }
  for (const [y, m] of [
    [0.416, brass],
    [0.47, claret],
    [0.502, cream],
  ]) {
    padded(m, x, y, z, 2.102, 0.083, 0.997);
  }
  padded(claret, x, 0.551, z, 1.948, 0.043, 0.89);
  for (const dz of [-0.353, 0.353]) {
    for (const side of [-1, 1]) {
      const a = x + side * 0.887;
      cyl(brass, a, 1.259, z + dz, 0.042, 1.501);
      for (const y of [0.65, 1.831]) cyl(gold, a, y, z + dz, 0.058, 0.167);
      oval(brass, a, 1.983, z + dz, 0.063, 0.06, 0.063);
    }
    // Elliptical canopy bending over the loaded cart.
    for (let j = 0; j < 20; j++) {
      const a = ((j + 0.5) * Math.PI) / 20;
      const dx = 0.887 * Math.cos(a),
        dy = 0.566 * Math.sin(a);
      const tangent = Math.atan2(-0.566 * Math.cos(a), 0.887 * Math.sin(a));
      box(
        gold,
        x + dx,
        1.973 + dy,
        z + dz,
        Math.hypot(0.887 * Math.sin(a), 0.566 * Math.cos(a)) * 0.169,
        0.072,
        0.081,
        0,
        0,
        tangent,
      );
    }
  }
  for (const dx of [-0.887, 0, 0.887]) cyl(brass, x + dx, dx ? 1.957 : 2.537, z, 0.042, 0.729, 0.042, 12, 0, right);
  oval(gold, x, 2.614, z, 0.111, 0.11, 0.111);
  for (const [dx, y, w, h, c] of [
    [-0.229, 0.58, 1.099, 0.331, walnut],
    [-0.244, 0.928, 1.076, 0.27, claret],
    [-0.261, 1.227, 0.936, 0.266, jade],
    [0.598, 0.575, 0.414, 0.981, 0x9b5734],
  ]) {
    padded(c, x + dx, y + h / 2, z, w, h, 0.671);
    for (const side of [-1, 1]) {
      const end = x + dx + side * 0.327 * w;
      box(mahogany, end, y + h / 2, z, 0.062, h + 0.009, 0.676);
      box(brass, end, y + h * 0.64, z + 0.349, 0.082, 0.068, 0.023);
      box(brass, end, y + h * 0.65, z - 0.349, 0.082, 0.068, 0.023);
    }
    padded(brass, x + dx, y + h + 0.039, z, 0.242, 0.076, 0.047);
    padded(mahogany, x + dx, y + h + 0.053, z, 0.156, 0.056, 0.051);
    box(cream, x + dx + 0.046, y + h * 0.427, z + 0.34, 0.156, 0.091, 0.015, 0, 0, 0.21);
    box(0xb64433, x + dx + 0.046, y + h * 0.427, z + 0.349, 0.107, 0.032, 0.012, 0, 0, 0.21);
  }
  t.shadow(x, 0.114, z, 3.256, 2.124);
}

function eastStair(t) {
  const { box, cyl, oval } = t;
  const { zBottom, zTop } = HOTEL_STAIRS;
  const length = zBottom - zTop;
  const edge = 35.751;
  for (let i = 0; i < 12; i++) {
    const f = i / 11,
      y = f * SECOND_Y,
      z = zBottom - f * length;
    box(claret, 36.95, y + 0.111, z, 1.665, 0.019, 0.618);
    box(mahogany, 36.95, y + 0.055, z, 2.392, 0.076, 0.645);
    for (const sign of [-1, 1]) box(brass, 36.95 + sign * 0.793, y + 0.124, z, 0.023, 0.016, 0.603);
    // Close the open risers on the existing flight, including the runners.
    if (i < 11) {
      box(mahogany, 36.95, y + 0.255, z - 0.346, 2.392, 0.409, 0.126);
      box(claret, 36.95, y + 0.296, z - 0.281, 1.665, 0.385, 0.019);
      cyl(brass, 36.95, y + 0.146, z - 0.255, 0.017, 1.785, 0.017, 10, 0, 0, right);
    }
    for (const x of [edge, 38.179]) {
      cyl(brass, x, y + 0.616, z, 0.026, 1.077);
      oval(brass, x, y + 0.627, z, 0.062, 0.146, 0.062);
    }
  }
  const a = Math.atan2(SECOND_Y, length),
    h = Math.hypot(SECOND_Y, length);
  box(mahogany, 36.951, SECOND_Y / 2 - 0.147, (zBottom + zTop) / 2, 2.395, 0.232, h + 0.072, 0, a);
  for (const x of [edge, 38.179]) {
    box(mahogany, x, SECOND_Y / 2 - 0.003, (zBottom + zTop) / 2, 0.107, 0.48, h + 0.096, 0, a);
    box(brass, x, SECOND_Y / 2 - 0.092, (zBottom + zTop) / 2, 0.121, 0.046, h + 0.126, 0, a);
    box(mahogany, x, SECOND_Y / 2 + 1.142, (zBottom + zTop) / 2, 0.111, 0.083, h + 0.061, 0, a);
    box(brass, x, SECOND_Y / 2 + 1.076, (zBottom + zTop) / 2, 0.091, 0.038, h + 0.061, 0, a);
    cyl(brass, x, 0.643, zBottom, 0.084, 1.12);
    oval(opal, x, 1.298, zBottom, 0.144, 0.144, 0.144);
    box(mahogany, x, 3.554, 9.801, 0.103, 1.371, 0.108);
    box(brass, x, 3.095, 9.925, 0.063, 0.895, 0.089);
  }
}

function service(t) {
  const { box, cyl, oval, hoop } = t;
  // Matching framed prints continue around to the clerk's side of the desk.
  t.print('liner', 22.8, 2.069, 4.701, 2.092, 1.125, Math.PI);
  for (const y of [0.152, 0.265, 0.975, 1.151]) {
    for (const side of [-1, 1]) box(gold, 25.2 + side * 3.727, y, 5.9, 0.065, 0.041, 2.576);
    box(gold, 25.2, y, 4.579, 7.393, 0.054, 0.051);
  }
  for (let i = -16; i <= 16; i++) {
    box(i % 3 ? walnut : brass, 25.2 + i * 0.208, 0.654, 4.582, 0.036, 0.921, 0.055);
  }
  t.print('night', 25.2, 0.641, 4.541, 2.329, 0.777, Math.PI);
  for (const side of [-1, 1]) {
    const x = 25.2 + 3.726 * side;
    t.print(side > 0 ? 'liner' : 'swing', x, 0.648, 5.9, 1.713, 0.771, side * right);
    for (const dz of [-1.077, 1.077]) {
      box(brass, x, 0.66, 5.902 + dz, 0.055, 1.121, 0.057);
    }
  }
  for (const [x, z] of [
    [22.6, -5.9],
    [31.8, -3.4],
  ]) {
    const a = x - 0.435;
    t.shadow(a, 0.655, z, 0.48, 0.556);
    cyl(cream, a, 0.677, z, 0.161, 0.043, 0.1, 18);
    cyl(cream, a, 0.781, z, 0.091, 0.165, 0.064, 18);
    cyl(0x39190e, a, 0.863, z, 0.087, 0.009, 0.087, 18);
    hoop(cream, a + 0.099, 0.79, z, 0.048, 0, 0);
    t.stack(x + 0.437, 0.65, z - 0.231, 3, -0.248);
    t.shadow(x + 0.421, 0.654, z - 0.22, 0.71, 0.559);
  }
  for (const { x, z } of HOTEL_LAMPS) {
    t.shadow(x, 0.115, z, 2.042, 1.838);
    t.pool(0xffb556, x, 0.68, z, 1.419, 1.416);
    t.pool(0xffaf53, x, 0.117, z, 3.491, 3.442);
  }
  t.inlay('gazette', 22.594, 0.729, -5.915, 0.477, 0.27, -0.031, -right);
  // A small spray of lilies and willow branches above the second lounge.
  const vase = 33.99;
  cyl(onyx, vase - 0.314, 0.768, -5.461, 0.066, 0.241, 0.104);
  for (let k = -2; k <= 2; k++) {
    const a = 0.21 * k;
    cyl(0x265646, vase - 0.321 - 0.191 * Math.sin(a), 1.04, -5.461, 0.008, 0.41, 0.008, 6, 0, 0, a);
    oval(cream, vase - 0.322 - 0.392 * Math.sin(a), 1.234, -5.461, 0.038, 0.063, 0.045, 0, 0, a);
  }
}

export function astoriaHall(t) {
  lifts(t);
  ceiling(t);
  trolley(t, HOTEL_TROLLEY.x, HOTEL_TROLLEY.z);
  eastStair(t);
  service(t);
}
