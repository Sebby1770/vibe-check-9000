/* Dottie's private booths and all-night counter. The tables, guests, lighting,
   shadows and solid geometry all use the same metre-scale floor plan. */
import { BOOTHS, JUKEBOX } from './diner-layout.js';
import * as THREE from 'three';
import { animateHuman, randomPedestrian } from '../human.js';
import { boxBatch } from './batch.js';
import { brass, chrome, opal, neon, mint, black, jade, cream, metal } from './workshop.js';

const turn = Math.PI / 2;
const cherry = metal(0xd32c30),
  red = 0xab252a,
  petrol = 0x17323b;
const vinyl = 0xb42b36,
  seafoam = 0x6faea2;
export function dinerGuests(place, crowds) {
  for (const [index, side, seed, outfit, fabric] of [
    [1, -1, 0.53, 'cabbie', 0x69412a],
    [10, -1, 0.12, 'clerk', 0x284943],
  ]) {
    const { x, z, yaw, spacing } = BOOTHS[index];
    const guest = randomPedestrian(seed, { outfit, fabric, anim: 'sit' });
    const dx = Math.sin(yaw) * side * (spacing - 0.12),
      dz = Math.cos(yaw) * side * (spacing - 0.12);
    place(guest, x + dx, z + dz, yaw + (side > 0 ? Math.PI : 0), 'sit', { sitHips: 0.647 / guest.scale.y });
    guest.userData.interiorDetail = { x, y: 1, z, range: 27 };
    animateHuman(guest, 0, { mode: 'sit' });
    crowds.push(guest);
  }
}

function booth(t, seat, index) {
  const { x, z, yaw, spacing } = seat;
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  const at = (a, b) => [x + a * cos + b * sin, z - a * sin + b * cos];
  const part = (material, a, y, b, w, h, d, soft = false) => {
    const [px, pz] = at(a, b);
    (soft ? t.padded : t.box)(material, px, y, pz, w, h, d, yaw);
  };
  const benchColor = index < 6 ? vinyl : seafoam;
  for (const side of [-1, 1]) {
    const s = spacing * side,
      back = s + side * 0.367;
    part(petrol, 0, 0.24, s, 1.925, 0.297, 0.788);
    part(chrome, 0, 0.349, s, 2.012, 0.068, 0.834);
    part(benchColor, 0, 0.459, s, 2.029, 0.209, 0.861, true);
    part(chrome, 0, 0.879, back, 2.036, 1.031, 0.22, true);
    part(benchColor, 0, 0.913, back, 2.076, 0.918, 0.184);
    part(cream, 0, 1.29, back, 2.097, 0.139, 0.26, true);
    part(benchColor, 0, 1.409, back, 2.08, 0.13, 0.289, true);
    // Finished rear shell, visible from the aisle between both banks of booths.
    part(benchColor, 0, 0.881, back + side * 0.119, 1.903, 0.632, 0.055, true);
    for (const h of [0.593, 0.673, 1.131]) part(chrome, 0, h, back + side * 0.148, 1.912, 0.018, 0.026);
    for (let k = -3; k <= 3; k++) {
      const u = k * 0.162;
      part(cream, u, 0.907, back + side * 0.158, 0.029, 0.255 - 0.054 * Math.abs(k), 0.017);
    }
    for (let k = -4; k <= 4; k++) {
      const a = k * 0.218;
      part(benchColor, a, 0.89, back - side * 0.147, 0.208, 0.724, 0.119);
      part(chrome, a, 0.99, back - side * 0.21, 0.022, 0.022, 0.015);
    }
    for (const end of [-1, 1]) {
      part(chrome, end * 1.027, 0.906, back, 0.043, 0.981, 0.26);
      part(benchColor, end * 1.044, 0.93, back, 0.028, 0.861, 0.205);
    }
  }
  // Formica tabletop with a rolled aluminium lip, two pedestals and foot rails.
  for (const edge of [-0.608, 0.608]) {
    const [px, pz] = at(edge, 0);
    t.cyl(chrome, px, 0.144, pz, 0.182, 0.097, 0.234);
    t.cyl(chrome, px, 0.488, pz, 0.058, 0.665);
  }
  part(chrome, 0, 0.824, 0, 1.886, 0.093, 1.11, true);
  part(jade, 0, 0.831, 0, 1.89, 0.032, 1.116);
  part(cream, 0, 0.886, 0, 1.856, 0.043, 1.081);
  const [cx, cz] = at(index % 2 ? 0.619 : -0.619, 0);
  t.shadow(cx, 0.912, cz, 0.89, 0.51);
  for (const [i, c] of [red, 0xedaa2b].entries()) {
    const px = cx + (i - 0.5) * 0.159 * cos,
      pz = cz - (i - 0.5) * 0.159 * sin;
    t.cyl(c, px, 1.045, pz, 0.059, 0.269, 0.067, 9);
    t.cyl(cream, px, 1.212, pz, 0.018, 0.079, 0.05, 9);
  }
  const [nx, nz] = at(index % 2 ? 0.36 : -0.36, 0);
  t.padded(chrome, nx, 1.057, nz, 0.247, 0.287, 0.151, yaw);
  for (const side of [-1, 1]) {
    t.box(cream, nx + 0.079 * side * sin, 1.059, nz + 0.079 * side * cos, 0.189, 0.154, 0.012, yaw);
  }
  // A coffee setting, with a napkin and spoon at each occupied seat.
  if (index % 3 !== 2) {
    const [px, pz] = at(0.025, -0.255);
    t.shadow(px, 0.914, pz, 0.59, 0.53);
    t.cyl(cream, px, 0.933, pz, 0.173, 0.034, 0.099, 16);
    t.cyl(cream, px, 1.021, pz, 0.088, 0.159, 0.061, 16);
    t.cyl(0x381715, px, 1.101, pz, 0.079, 0.008, 0.079, 16);
    t.hoop(cream, px + 0.096, 1.028, pz, 0.043, 0, 0);
    part(0xf1dfcb, -0.351, 0.916, -0.268, 0.159, 0.012, 0.37);
    part(chrome, -0.36, 0.927, -0.26, 0.021, 0.012, 0.21);
    const [a, b] = at(-0.36, -0.387);
    t.oval(chrome, a, 0.936, b, 0.031, 0.008, 0.049, yaw);
  }
  if (index % 2) {
    const [px, pz] = at(-0.335, 0.223);
    t.cyl(0xe3eeed, px, 0.929, pz, 0.221, 0.041, 0.154, 16);
    t.cyl(0xdd8843, px, 1.003, pz, 0.165, 0.098, 0.128, 12);
    for (let k = -2; k <= 2; k++) t.box(cream, px + k * 0.055, 1.057, pz, 0.023, 0.012, 0.31 - 0.051 * Math.abs(k));
    t.oval(red, px, 1.094, pz, 0.035, 0.038, 0.035);
  }
  t.shadow(x, 0.082, z, 3.44, 3.5);
  t.pendant(x, 2.625, z, 1.36, index < 6 ? cherry : jade, 1.21);
  t.pool(0xffb465, x, 0.918, z, 1.94, 1.28, yaw);
  t.pool(0xff9b4b, x, 0.083, z, 2.23, 2.45);
}

function canopy(t) {
  const x = -25.5,
    z = 3.7;
  t.padded(petrol, x, 2.9, z, 13.64, 0.956, 1.446);
  for (const y of [2.415, 3.336]) {
    t.box(chrome, x, y, z, 13.75, 0.083, 1.54);
    t.box(y > 3 ? mint : neon, x, y + 0.053, z, 13.78, 0.042, 1.57);
  }
  for (const side of [-1, 1]) {
    const a = side > 0 ? 0 : Math.PI;
    const face = z + side * 0.726;
    // A neon cabinet and two porcelain menu panels, printed on both sides.
    for (const [id, dx, w, h] of [
      ['dottie', -0.34, 4.58, 1.275],
      ['food', -4.486, 2.889, 0.79],
      ['drinks', 3.925, 2.889, 0.79],
    ]) {
      const px = x + dx;
      t.padded(chrome, px, 2.89, face, w + 0.19, h + 0.173, 0.187);
      t.box(id === 'dottie' ? red : petrol, px, 2.89, face + side * 0.091, w + 0.113, h + 0.115, 0.058);
      t.inlay(id, px, 2.89, face + side * 0.123, w, h, a);
      if (id === 'dottie') {
        for (const y of [2.222, 3.557]) t.box(neon, px, y, face + side * 0.123, 4.609, 0.032, 0.024);
      }
    }
    for (const dx of [-6.336, -2.855, 2.238, 5.709, 6.065, 6.421]) {
      for (let n = -1; n <= 1; n++) t.oval(n ? opal : mint, x + dx, 2.91 + n * 0.19, face, 0.054, 0.054, 0.065);
    }
    for (let k = 0; k < 33; k++) {
      const px = x + (k - 16) * 0.395;
      t.oval(opal, px, 2.383, z + side * 0.673, 0.041, 0.036, 0.041);
    }
    for (const dy of [-0.224, -0.11, 0, 0.11, 0.224])
      t.box(dy ? chrome : mint, x + 6.851 * side, 2.877 + dy, z, 0.048, 0.039, 1.19);
  }
  for (const y of [0.213, 0.514, 0.825, 1.085]) {
    for (const edge of [-32.606, -18.39]) t.box(chrome, edge, y, 3.7, 0.06, 0.048, 2.418);
    t.box(chrome, -27.02, y, 6.4, 0.06, 0.048, 1.61);
    t.box(chrome, -18.58, y, 6.4, 0.06, 0.048, 1.61);
  }
  for (const px of [-32.629, -18.376]) {
    t.cyl(chrome, px, 0.638, 3.7, 0.258, 0.046, 0.258, 28, 0, 0, turn);
    t.cyl(cherry, px + Math.sign(px - x) * 0.031, 0.638, 3.7, 0.216, 0.041, 0.216, 24, 0, 0, turn);
  }
  for (const px of [-30.59, -27.88, -24.48, -20.145]) {
    t.padded(chrome, px, 1.434, 4.54, 0.451, 0.476, 0.215);
    t.box(cream, px, 1.461, 4.65, 0.386, 0.263, 0.018);
    t.box(red, px, 1.44, 4.668, 0.274, 0.023, 0.023);
    for (const s of [-1, 1]) t.cyl(chrome, px + s * 0.168, 1.697, 4.54, 0.037, 0.104);
  }
  // Granite-topped soda station, fluted corners and a stack of fountain glasses.
  t.padded(jade, -27.026, 0.768, 6.405, 0.08, 1.279, 1.607);
  for (const h of [0.162, 0.276, 0.405, 1.284]) t.box(h === 0.276 ? neon : chrome, -27.08, h, 6.404, 0.045, 0.045, 1.606);
  for (const x of [-26.5, -26.12, -25.74]) {
    t.cyl(chrome, x, 1.531, 6.026, 0.147, 0.08, 0.132, 14);
    t.cyl(mint, x, 1.815, 6.026, 0.136, 0.496, 0.11, 18);
    t.cyl(cream, x, 2.089, 6.026, 0.145, 0.048, 0.133, 14);
    t.cyl(red, x, 2.178, 6.026, 0.019, 0.185, 0.019, 8, 0, 0, 0.26);
    t.oval(cream, x, 2.117, 6.026, 0.123, 0.051, 0.119);
    t.oval(red, x + 0.068, 2.147, 6.026, 0.048, 0.047, 0.048);
  }
}

// Suspended stainless raceways over the entrance and the long fan aisle.
// Chord lengths include a small overlap so no light shows through the joins.
function ceilingRibbon(t, x, z, straight, outer) {
  const y = 3.606;
  function loop(material, offset, width, height, lift) {
    const radius = outer - offset, h = y + lift;
    const step = Math.PI / 24, chord = 2 * (radius + width / 2) * Math.tan(step / 2);
    for (const sign of [-1, 1]) {
      t.box(material, x + radius * sign, h, z, width, height, straight * 2 + .018);
      for (let n = 0; n < 24; n++) {
        const angle = (n + .5) * step;
        t.box(material, x + radius * Math.cos(angle), h, z + sign * (straight + radius * Math.sin(angle)),
          width, height, chord, -angle * sign);
      }
    }
  }
  loop(petrol, .17, .486, .151, .063);
  loop(chrome, .17, .479, .024, -.021);
  loop(neon, .016, .059, .041, -.052);
  loop(mint, .342, .052, .041, -.052);
  for (const sign of [-1, 1]) {
    const xx = x + sign * (outer - .176);
    for (const dz of [-straight, straight]) {
      t.cyl(chrome, xx, 3.858, z + dz, .038, .252);
      t.cyl(chrome, xx, 3.945, z + dz, .138, .092, .096);
      t.oval(opal, xx, y - .048, z + dz, .071, .028, .071);
    }
    t.pool(0xf45534, xx, 3.97, z, 2.8, straight * 2 + 2.9, 0, Math.PI / 2);
    t.pool(0x348977, x, 3.97, z + sign * (straight + outer - .42), outer * 3, 2.64, 0, Math.PI / 2);
  }
}

function streamlinedCounter(t) {
  const {box, cyl, oval, hoop} = t;
  ceilingRibbon(t, -27.535, -7.034, 5.502, 1.932);
  ceilingRibbon(t, -27.535, 7.915, 1.073, 2.505);

  // Rounded enamel end caps, rising from the Formica top to the menu lightbox.
  // The supports sit on the bar footprint, clear of the rows of occupied stools.
  for (const side of [-1, 1]) {
    const a = -25.5 + side * 6.534, z = 3.7;
    cyl(petrol, a, 2.894, z, .704, .946, .704, 32);
    for (const y of [2.415, 3.336]) {
      cyl(chrome, a, y, z, .763, .085, .763, 32);
      cyl(y > 3 ? mint : neon, a, y + .052, z, .767, .044, .767, 32);
    }
    for (let i = -2; i <= 2; i++) cyl(i ? chrome : mint, a, 2.878 + i * .11, z, .719, .032, .719, 32);
    cyl(cherry, a, 1.781, z, .149, 1.191, .149, 24);
    for (const [h, r] of [[1.232, .298], [1.318, .227], [2.251, .227], [2.332, .298]]) {
      cyl(chrome, a, h, z, r, .085, r, 24);
    }
    for (let i = 0; i < 12; i++) {
      const b = i * Math.PI / 6;
      cyl(i % 3 ? chrome : mint, a + Math.sin(b) * .153, 1.786, z + Math.cos(b) * .153, .013, .862, .013, 6);
    }
    // Chrome speed lines and an illuminated star at both ends of the counter.
    const end = -25.5 + side * 7.219;
    hoop(mint, end, .638, z, .173, turn, 0);
    for (let n = 0; n < 4; n++) box(opal, end + side * .02, .638, z, .021, n % 2 ? .178 : .28, .02, 0, n * Math.PI / 4);
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const w = .861 - .198 * Math.abs(i);
        box(i ? chrome : neon, end - side * .074, .637 + i * .096, z + s * (.291 + w / 2), .035, .041, w);
      }
    }
    // Bullnose edging and a contrasting stripe on the Formica.
    cyl(chrome, -25.5, 1.139, z + side * 1.307, .044, 14.371, .044, 10, 0, 0, turn);
    box(cherry, -25.5, 1.192, z + side * 1.22, 14.36, .006, .024);
    for (const y of [1.069, 1.171]) box(chrome, end - side * .011, y, z, .048, .026, 2.584);
    box(neon, end, 1.117, z, .033, .044, 2.584);
  }

  // Rolled vinyl stool edges and chrome hydraulic collars. The seating height
  // stays unchanged. The tiny white welt follows the upper edge of the vinyl.
  for (const x of [-31, -28.6, -27, -23, -21]) {
    cyl(black, x, .106, 1.65, .283, .041, .289, 24);
    cyl(chrome, x, .139, 1.65, .215, .056, .285, 24);
    cyl(chrome, x, .327, 1.65, .078, .371, .124, 16);
    cyl(black, x, .482, 1.65, .151, .068, .11, 16);
    cyl(chrome, x, .539, 1.65, .284, .086, .157, 24);
    cyl(cherry, x, .656, 1.65, .313, .169, .311, 24);
    cyl(cream, x, .708, 1.65, .316, .014, .316, 24);
    oval(vinyl, x, .726, 1.65, .313, .043, .313);
    for (const side of [-1, 1]) box(chrome, x + side * .106, .335, 1.65, .206, .031, .028);
  }
}

function mural(t) {
  t.box(petrol, -27.62, 2.015, -16.275, 21.5, 3.926, 0.127);
  for (const y of [0.267, 1.341, 3.64, 3.726]) t.box(y === 3.64 ? neon : chrome, -27.62, y, -16.152, 21.46, 0.054, 0.08);
  // Framed backlit panorama behind the supper booths.
  const x = -29.689;
  t.box(chrome, x, 2.474, -16.144, 16.724, 2.208, 0.209);
  t.box(jade, x, 2.474, -16.027, 16.612, 2.109, 0.075);
  t.inlay('river', x, 2.474, -15.976, 16.45, 2.003);
  for (let i = -4; i <= 4; i++) {
    t.box(chrome, x + i * 2.058, 2.473, -15.962, 0.039, 2.02, 0.066);
    t.box(cream, x + i * 2.058, 2.473, -15.921, 0.015, 2.019, 0.012);
  }
  for (const y of [1.403, 3.519]) t.box(mint, x, y, -15.965, 16.54, 0.026, 0.055);
  for (const [xx, dir] of [
    [-38.265, 1],
    [-17.064, -1],
  ]) {
    const a = dir * turn;
    for (const z of [-14.67, -7.51, -0.556, 6.21, 11.67]) {
      if (dir < 0 && z > 1) continue;
      t.box(petrol, xx, 1.962, z, 0.457, 3.769, 0.133, a);
      for (const d of [-0.157, 0.157]) t.box(chrome, xx + dir * 0.111, 1.962, z + d, 0.036, 3.789, 0.076, a);
      t.box(mint, xx + dir * 0.119, 2.58, z, 0.056, 1.56, 0.096, a);
    }
    for (const h of [0.225, 0.385, 1.551]) t.box(h === 0.385 ? jade : chrome, xx, h, -2, 0.069, 0.066, 28.293);
    // A low soffit with reflected colour around the tin ceiling.
    t.box(petrol, xx + dir * 0.627, 3.843, -2, 1.411, 0.198, 28.247);
    t.box(mint, xx + dir * 1.332, 3.847, -2, 0.048, 0.029, 28.245);
    t.box(chrome, xx + dir * 1.314, 3.743, -2, 0.081, 0.041, 28.245);
  }
}

function jukebox(t) {
  const { x, z } = JUKEBOX;
  const { cyl, box, padded, hoop } = t;
  t.shadow(x, 0.082, z, 3.56, 2.17);
  padded(0x782b23, x, 1.054, z - 0.365, 1.813, 1.962, 0.783);
  cyl(0x762b21, x, 1.866, z - 0.365, 0.894, 0.737, 0.894, 36, 0, turn);
  box(petrol, x, 1.016, z + 0.031, 1.444, 1.577, 0.056);
  cyl(black, x, 1.861, z + 0.028, 0.705, 0.054, 0.705, 36, 0, turn);
  for (const [material, r, rad] of [
    [brass, 0.887, 0.047],
    [neon, 0.799, 0.062],
    [brass, 0.711, 0.031],
    [mint, 0.666, 0.024],
  ]) {
    for (let i = 0; i < 21; i++) {
      const a = ((i + 0.5) * Math.PI) / 21;
      box(material, x + Math.cos(a) * r, 1.859 + Math.sin(a) * r, z + 0.074, rad * 2, (Math.PI * r) / 20, rad * 2, 0, 0, a);
    }
    for (const side of [-1, 1]) {
      cyl(material, x + r * side, 1.047, z + 0.074, rad, 1.631);
      for (const h of [0.353, 0.446, 1.361, 1.453]) cyl(brass, x + r * side, h, z + 0.074, rad * 1.317, 0.046);
    }
  }
  for (const y of [0.199, 1.195, 1.531]) padded(brass, x, y, z + 0.134, 1.857, 0.111, 0.309);
  padded(jade, x, 1.359, z + 0.184, 1.528, 0.297, 0.281);
  for (let i = -7; i <= 7; i++) {
    box(i === -4 ? red : cream, x + i * 0.087, 1.343, z + 0.329, 0.073, 0.139, 0.087);
    box(chrome, x + i * 0.087, 1.452, z + 0.316, 0.064, 0.032, 0.062);
  }
  for (let i = -7; i <= 7; i++) {
    box(brass, x + i * 0.079, 0.72, z + 0.078, 0.017, 0.83, 0.053);
    for (let k = 0; k < 3; k++)
      t.oval(
        k === 1 ? mint : opal,
        x + i * 0.079,
        2.241 - 0.061 * k + 0.176 * Math.cos(i * 0.199),
        z + 0.078,
        0.021,
        0.021,
        0.021,
      );
  }
  box(petrol, x, 0.758, z + 0.102, 1.246, 0.492, 0.061);
  t.inlay('radio', x, 0.758, z + 0.14, 1.231, 0.479);
  hoop(brass, x, 1.936, z + 0.109, 0.386, 0, 0);
  t.pool(0x2fffea, x, 0.083, z + 0.427, 3.232, 2.725);
  t.pool(0xff542a, x, 1.659, -16.048, 4.311, 3.898, 0, 0);
}

// A visible 45 and spindle rotate in the glazed arch at 45 rpm.
export function recordPlayer(root) {
  const group = new THREE.Group(),
    batch = boxBatch();
  const disc = new THREE.MeshBasicMaterial({ vertexColors: true });
  const tint = (color) => ({ material: disc, tint: new THREE.Color(color) });
  for (const [i, [r, c]] of [
    [0.364, 0x181524],
    [0.324, 0x453642],
    [0.301, 0x191c25],
    [0.148, 0xc14636],
    [0.026, 0xf3bf6d],
  ].entries()) {
    batch.cyl(tint(c), 0, 0, i * 0.006, r, r, 0.007, 32, 0, turn);
  }
  batch.box(tint(0xffe4a6), 0, 0.087, 0.026, 0.126, 0.033, 0.007);
  batch.box(tint(0x775f72), -0.197, 0, 0.016, 0.061, 0.013, 0.005);
  batch.flush(group);
  group.name = 'Dottie’s • 45 rpm';
  group.position.set(JUKEBOX.x, 1.936, JUKEBOX.z + 0.1);
  group.userData.interiorDetail = { x: JUKEBOX.x, y: 1.9, z: JUKEBOX.z, range: 30 };
  root.add(group);
  return {
    update(dt, t, { zone, reduced }) {
      if (zone === 'diner' && !reduced) group.rotation.z -= dt * Math.PI * 1.5;
    },
  };
}

export function diningRoom(t, lamp) {
  canopy(t);
  streamlinedCounter(t);
  mural(t);
  jukebox(t);
  BOOTHS.forEach((s, i) => booth(t, s, i));
  for (const [x, z, tint, intensity] of [
    [-31, -12.8, 0xffc890, 12],
    [-21.2, -12.65, 0x75c5e7, 13],
    [-26.4, 4.75, 0xffe4b5, 9],
  ]) {
    const l = lamp(x, z, tint, intensity);
    l.distance = 9;
    l.position.y = 2.91;
  }
}
