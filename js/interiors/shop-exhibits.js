/* Commissioned pieces on the existing counter tops. The merchandise joins
   each shop's static batches. Only the print atlas needs a separate draw. */
import { boxBatch } from './batch.js';
import { exhibitArt } from './exhibit-art.js';
import { brass, chrome, jade, walnut, burgundy, cream, opal, black, glow, neon, mint, metal } from './workshop.js';

const front = Math.PI, right = front / 2, tau = front * 2;
const pink = glow(0xff7fbc), ivory = 0xffedce, ruby = metal(0xc43742), pine = metal(0x227674);

function soundRoom(t, stamp, x) {
  const {box, cyl, oval, hoop, padded, shadow} = t;
  // A matched pair of walnut monitor cabinets, gold speaker surrounds and
  // recessed cones. Leave the rack, Sid's seal and the register exposed.
  for (const side of [-1, 1]) {
    const a = x + side * 3.28;
    shadow(a, 1.119, 38.02, 1.45, .86);
    padded(walnut, a, 1.657, 38.08, .752, 1.084, .49);
    box(brass, a, 1.657, 37.837, .68, 1.001, .041);
    box(black, a, 1.657, 37.809, .63, .954, .024);
    for (let i = -7; i <= 7; i++) box(0x64372b, a + i * .041, 1.657, 37.795, .012, .934, .008);
    for (const [y, r] of [[1.518, .252], [1.948, .115]]) {
      cyl(0x261e2b, a, y, 37.79, r, .047, r, 24, 0, right);
      hoop(brass, a, y, 37.765, r, 0, 0);
      hoop(0x5f5455, a, y, 37.76, r * .76, 0, 0);
      oval(0x7a5542, a, y, 37.763, r * .41, r * .41, .046);
    }
    for (const dx of [-.23, .23]) cyl(brass, a + dx, 1.95, 37.785, .042, .034, .042, 12, 0, right);
    box(pink, a, 1.222, 37.775, .32, .019, .011);
    box(black, x + side * 1.39, .565, 37.495, 1.65, .53, .057);
    for (let i = 0; i < 29; i++) {
      const h = .054 + .337 * Math.abs(Math.sin(i * .8) * Math.cos(i * .29));
      box(i % 5 ? brass : pink, x + side * (.631 + i * .0542), .565, 37.456, .021, h, .022);
    }
  }
  // Open-reel tape machine and an illuminated tuning scale.
  const a = x + .998;
  padded(0x563028, a, 1.455, 38.116, .836, .68, .34);
  box(metal(0xcdbe96), a, 1.456, 37.95, .783, .622, .037);
  box(black, a, 1.289, 37.916, .762, .257, .032);
  stamp('scale', a, 1.331, 37.895, .453, .116);
  for (const side of [-1, 1]) {
    const xx = a + side * .19;
    cyl(black, xx, 1.585, 37.902, .176, .066, .176, 24, 0, right);
    cyl(chrome, xx, 1.585, 37.859, .177, .018, .177, 24, 0, right);
    cyl(brass, xx, 1.585, 37.838, .039, .026, .039, 12, 0, right);
    for (let n = 0; n < 3; n++) {
      const angle = n * tau / 3 + side * .56;
      oval(black, xx + .104 * Math.sin(angle), 1.585 + .104 * Math.cos(angle), 37.849, .058, .043, .009, 0, 0, -angle);
    }
    cyl(chrome, a + side * .31, 1.286, 37.876, .056, .063, .056, 12, 0, right);
  }
  for (let n = -2; n < 3; n++) box(n ? cream : ruby, a + n * .075, 1.225, 37.883, .061, .048, .046);
  box(brass, x, .565, 37.468, 1.16, .344, .073);
  stamp('radio', x, .565, 37.425, 1.115, .291);
}

function sodaBar(t, stamp, x) {
  const {box, cyl, oval, padded, pool} = t;
  // Two enamel menus recessed between the pharmacy cabinets.
  for (const side of [-1, 1]) {
    const xx = x + side * 2.14;
    padded(chrome, xx, 2.258, 39.372, 1.228, 1.498, .155);
    stamp(side > 0 ? 'float' : 'malt', xx, 2.259, 39.289, 1.12, 1.39);
    for (const dx of [-.609, .609]) box(mint, xx + dx, 2.246, 39.351, .021, 1.253, .048);
    const a = side < 0 ? -23.1 : -20.572;
    // Fluted milkshake tumblers with striped straws and cherry stems.
    for (let n = 0; n < 12; n++) {
      const angle = n * tau / 12;
      cyl(metal(0xffc3ae), a + Math.sin(angle) * .139, 1.418, 38.003 + Math.cos(angle) * .139,
        .011, .32, .009, 5, angle, .165);
    }
    for (let i = 0; i < 4; i++) {
      const d = i * .063;
      cyl(ivory, a + .034 + d * .237, 1.769 + d, 38.009 + .202 * d, .019, .029, .019, 8, 0, .2, -.24);
    }
    cyl(jade, a - .045, 1.751, 38, .006, .075, .006, 5, 0, 0, -.44);
  }
  // Double chrome draft tower with ball levers, drip grates and low lintel.
  for (const side of [-1, 1]) {
    const a = x + side * .525;
    cyl(chrome, a, 1.599, 37.994, .079, .834);
    for (const y of [1.203, 1.276, 1.953]) cyl(chrome, a, y, 37.994, .124, .039);
    oval(chrome, a, 2.019, 37.994, .093, .093, .093);
    box(chrome, a, 1.195, 37.833, .36, .029, .317);
    for (let n = -3; n <= 3; n++) box(black, a + n * .043, 1.212, 37.833, .021, .006, .26);
    cyl(chrome, a, 1.67, 37.863, .043, .265, .043, 10, 0, right);
    cyl(chrome, a, 1.61, 37.726, .037, .153, .023);
    cyl(black, a, 1.761, 37.762, .017, .193, .023, 8, 0, .235);
    oval(side > 0 ? neon : mint, a, 1.873, 37.787, .062, .069, .062);
  }
  cyl(chrome, x, 2.02, 37.994, .065, 1.046, .065, 12, 0, 0, right);
  box(mint, x, 1.085, 37.414, 8.12, .028, .062);
  for (const sign of [-1, 1]) pool(0x4ab7a0, x + sign * 2, .991, 37.399, 5, .375, front, 0);
}

function garden(t, stamp, x) {
  const {box, cyl, oval, hoop} = t;
  const greens = [0x427049, 0x7ea43f, 0x315e49], petals = [0xff6380, 0xf7a91e, 0xefded0, 0xca2b41];
  function flower(a, y, z, r, k) {
    const tint = petals[k % 4];
    for (let i = 0; i < 7; i++) {
      const angle = i * tau / 7 + k * .62;
      oval(tint, a + Math.sin(angle) * r * .61, y + Math.cos(angle) * r * .61, z, r * .31, r * .55, r * .2, 0, .27, -angle);
    }
    oval(k % 2 ? 0x642423 : 0xfcba52, a, y, z - r * .225, r * .355, r * .355, r * .198);
  }
  // Staggered ceramic pitchers, stems, silk bows and open-faced dahlias.
  for (const side of [-1, 1]) {
    const a = x + side * 1.175, base = .835;
    cyl(pine, a, base + .254, 38.028, .21, .508, .153, 16);
    cyl(brass, a, base + .497, 38.028, .223, .045);
    hoop(brass, a + side * .193, base + .293, 38.028, .117, 0, 0);
    cyl(burgundy, a, 1.14, 38.028, .2, .07, .19, 16);
    for (const dir of [-1, 1]) {
      oval(0xd73859, a + dir * .103, 1.144, 37.802, .14, .078, .038, 0, 0, dir * .43);
      box(0xd73859, a + dir * .06, 1.032, 37.82, .073, .203, .017, 0, 0, dir * .53);
    }
    oval(brass, a, 1.147, 37.764, .045, .041, .028);
    for (let n = 0; n < 9; n++) {
      const dx = ((n % 3) - 1) * .271 + Math.sin(n * 7) * .059;
      const dy = .217 + Math.floor(n / 3) * .259 + Math.cos(n) * .042;
      const dz = 37.855 + .068 * Math.floor(n / 3);
      cyl(0x436334, a + dx * .5, 1.303 + dy * .5, (38.028 + dz) * .5, .013,
        Math.hypot(dx, dy, dz - 38.028), .015, 5, 0, Math.atan2(dz - 38.028, dy), -Math.atan2(dx, Math.hypot(dy, dz - 38.028)));
      oval(greens[n % 3], a + dx * 1.3, 1.226 + dy, dz, .084, .193, .055, 0, 0, (n % 2 ? 1 : -1) * .881);
      flower(a + dx, 1.303 + dy, dz - .047, .106 + (n % 3) * .019, n + 1 + side);
    }
  }
  // Garland suspended from the front trellis, above the walk path.
  for (let n = -13; n <= 13; n++) {
    const dx = n * .156, y = 3.061 + dx * dx * .089;
    oval(greens[Math.abs(n) % 3], x + dx, y, 36.426, .153, .071, .072, 0, 0, n % 2 ? -.32 : .32);
    if (n % 3 === 0) flower(x + dx, y - .032, 36.364, .117, n + 15);
  }
  for (const dx of [-2.03, 2.03]) cyl(brass, x + dx, 3.484, 36.426, .012, .218);
  box(brass, x + 1.175, .468, 37.564, 1.336, .383, .06);
  stamp('stems', x + 1.175, .468, 37.53, 1.273, .319);
}

function boxOffice(t, stamp, x) {
  const {box, cyl, oval, hoop, padded, pool} = t;
  // A stepped canopy over the ticket window, with etched brass wings.
  for (const side of [-1, 1]) {
    const end = x + side * 2.244;
    box(brass, end, 2.232, 36.937, .088, 1.621, .077);
    for (let n = -3; n <= 3; n++) {
      oval(opal, end, 2.144 + n * .187, 36.885, .044, .046, .039);
      const w = .825 - Math.abs(n) * .105;
      box(brass, x + side * (1.059 + w / 2), 2.724 + n * .049, 36.698, w, .019, .041);
    }
    box(brass, end, 2.914, 37.102, .139, .104, .491);
    pool(0xffac55, end, 2.158, 36.927, .518, 1.946, front, 0);
  }
  // The nameplate above Walter covers a central marquee from the door.
  box(brass, x - 1.356, .743, 36.681, 1.543, .428, .107);
  stamp('ticket', x - 1.356, .743, 36.621, 1.485, .367);
  // Reel-to-reel projector on the right, beyond Walter's interaction point.
  const a = x - 1.338;
  padded(black, a, 1.705, 37.294, .712, .442, .467);
  box(brass, a, 1.497, 37.301, .761, .066, .502);
  for (const sign of [-1, 1]) {
    const xx = a + sign * .262;
    box(black, a + sign * .169, 1.97, 37.295, .058, .509, .088, 0, 0, -sign * .444);
    cyl(0x201521, xx, 2.164, 37.179, .219, .068, .219, 24, 0, right);
    cyl(brass, xx, 2.164, 37.124, .246, .034, .246, 24, 0, right);
    hoop(black, xx, 2.164, 37.103, .235, 0, 0);
    for (let k = 0; k < 5; k++) {
      const b = tau * k / 5 + sign * .641;
      cyl(black, xx + Math.cos(b) * .144, 2.164 + Math.sin(b) * .144, 37.104, .054, .017, .054, 10, 0, right);
    }
    cyl(chrome, xx, 2.164, 37.097, .045, .066, .045, 12, 0, right);
  }
  for (let i = -2; i <= 2; i++) box(brass, a - .15 + i * .049, 1.724, 37.052, .017, .177, .023);
  for (const [z, c, r] of [[37.022, brass, .128], [36.941, black, .115], [36.882, opal, .088]]) {
    cyl(c, a + .16, 1.727, z, r, .099, r, 16, 0, right);
  }
  pool(0xffd790, a + .16, 1.727, 36.822, .682, .68, front, 0);
  // Numbered ticket roll and striped tubs set against the popcorn warmer.
  const till = x - .609;
  padded(ruby, till, 1.571, 37.19, .386, .222, .347);
  box(brass, till, 1.592, 37.016, .326, .062, .022);
  cyl(cream, till, 1.714, 37.244, .093, .283, .093, 16, 0, 0, right);
  stamp('roll', till, 1.558, 36.994, .262, .104);
  for (const dx of [.685, 1.075, 1.465]) {
    const xx = x + dx;
    cyl(cream, xx, 1.657, 37.23, .184, .391, .122, 20);
    for (let k = 0; k < 10; k++) {
      const b = k * tau / 10;
      box(ruby, xx + Math.sin(b) * .153, 1.657, 37.23 + Math.cos(b) * .153, .047, .39, .008, b, .155);
    }
    for (let k = 0; k < 11; k++) {
      const r = k < 8 ? .128 : .05;
      oval(k % 3 ? 0xffda8b : ivory, xx + Math.sin(k * .786) * r, 1.866 + (k % 3) * .022,
        37.23 + Math.cos(k * .786) * r, .058, .049, .058);
    }
  }
}

function spirits(t, stamp, x) {
  const {box, cyl, oval, hoop, pool} = t;
  const copper = metal(0xc97941);
  // Cask medallions and brass taps with wooden handles, above drip trays.
  for (const a of [23.12, 26.141]) {
    stamp('cask', a, 1.692, 37.678, .383, .383);
    cyl(brass, a, 1.438, 37.613, .037, .195, .037, 10, 0, right);
    cyl(brass, a, 1.421, 37.516, .041, .151, .023);
    cyl(0xa33b25, a, 1.505, 37.516, .084, .037, .084);
    for (let n = -3; n <= 3; n++) box(brass, a + n * .043, 1.201, 37.553, .024, .01, .204);
    box(black, a, 1.19, 37.553, .339, .019, .23);
  }
  // Keep the central two shelves visible through an arched pair of copper
  // coils, supported by the worktop. The small still remains at the side.
  for (const side of [-1, 1]) {
    const a = x + side * 2.214;
    cyl(black, a, 1.222, 38.158, .262, .078);
    cyl(copper, a, 1.303, 38.158, .183, .091, .238);
    oval(copper, a, 1.56, 38.158, .229, .266, .229);
    cyl(copper, a, 1.869, 38.158, .073, .347, .211);
    for (let n = 0; n < 6; n++) hoop(brass, a, 2.088 + n * .07, 38.158, .181);
    for (const dx of [-.176, .176]) cyl(copper, a + dx, 2.26, 38.158, .013, .38);
    cyl(copper, a, 2.242, 38.158, .068, .449);
    cyl(brass, a, 2.454, 38.158, .192, .032, .075, 16);
    oval(copper, a, 2.456, 38.158, .071, .082, .071);
    cyl(brass, a - side * .154, 2.496, 38.158, .029, .327, .029, 8, 0, 0, right);
    cyl(copper, a - side * .302, 2.258, 38.158, .031, .525);
    oval(brass, a - side * .302, 1.992, 38.158, .049, .036, .049);
    box(opal, a, 1.26, 37.978, .291, .028, .038);
    pool(0xff9b31, a, 1.419, 37.943, .784, .691, front, 0);
  }
  // Reserve card, with tasting glasses to the left of Rosie.
  box(brass, x + .909, 2.396, 39.397, .857, 1.051, .112);
  stamp('rye', x + .909, 2.396, 39.335, .779, .976);
  for (let k = 0; k < 3; k++) {
    const xx = x + k * .219 + .388;
    cyl(chrome, xx, 1.219, 37.917, .089, .051, .079);
    cyl(metal(0xda8f3e), xx, 1.306, 37.917, .09, .133, .079);
    hoop(chrome, xx, 1.384, 37.917, .089);
    oval(ivory, xx + .041, 1.35, 37.843, .009, .036, .008);
  }
}

function tonsorial(t, stamp) {
  const {box, cyl, oval, hoop} = t;
  for (const x of [34.15, 37]) {
    // Enamel washbowls, lever mixers and striped neck towels.
    cyl(ivory, x, 1.443, 37.746, .261, .143, .155, 20);
    cyl(0x649e9c, x, 1.512, 37.746, .225, .009, .224, 20);
    hoop(chrome, x, 1.515, 37.746, .251);
    cyl(chrome, x, 1.57, 37.994, .025, .421);
    cyl(chrome, x, 1.78, 37.911, .026, .181, .026, 10, 0, right);
    cyl(chrome, x, 1.747, 37.824, .03, .084);
    for (const side of [-1, 1]) {
      box(chrome, x + side * .291, 1.607, 37.842, .146, .029, .054);
      oval(side > 0 ? ruby : pine, x + side * .291, 1.63, 37.842, .041, .032, .041);
      box(chrome, x + side * .375, 1.152, 37.409, .041, .041, .161);
    }
    cyl(chrome, x, 1.152, 37.339, .017, .799, .017, 10, 0, 0, right);
    box(ivory, x, .904, 37.315, .471, .524, .036);
    for (const y of [.698, .737, 1.106]) box(burgundy, x, y, 37.294, .474, .019, .016);
    // Pomade jars and a shaving brush with bristles.
    for (let k = 0; k < 3; k++) {
      const a = x + .403;
      cyl(k % 2 ? pine : ruby, a, 1.405 + k * .084, 37.645, .086, .063, .086);
      cyl(cream, a, 1.445 + k * .084, 37.645, .089, .021);
    }
    cyl(walnut, x - .491, 1.446, 37.619, .053, .164, .078);
    cyl(brass, x - .491, 1.542, 37.619, .055, .037);
    cyl(0xedd7a2, x - .491, 1.629, 37.619, .088, .143, .047);
    oval(ivory, x - .491, 1.695, 37.619, .088, .039, .088);
  }
  for (const a of [32.46, 38.7]) {
    // Double barber lights, candy stripes following the globe cylinders.
    box(walnut, a, 2.319, 39.781, .12, 1.382, .167);
    for (const y of [1.917, 2.684]) {
      box(brass, a, y, 39.599, .081, .071, .288);
      cyl(chrome, a, y, 39.446, .169, .094, .169, 16);
      oval(opal, a, y + (y < 2 ? -.103 : .121), 39.446, .124, .139, .124);
    }
    cyl(ivory, a, 2.301, 39.446, .124, .7, .124, 16);
    for (let j = 0; j < 24; j++) {
      const angle = j * tau / 24;
      for (let k = 0; k < 3; k++) {
        const y = 1.962 + (j / 24 + k) * .225;
        box(k === 1 ? 0x244484 : ruby, a + Math.sin(angle) * .125, y, 39.446 + Math.cos(angle) * .125, .036, .107, .006, angle, 0, .278);
      }
    }
  }
  const a = 35.574;
  cyl(brass, a, 2.579, 39.736, .355, .136, .355, 24, 0, right);
  stamp('shears', a, 2.579, 39.66, .693, .693);
  box(brass, 32.59, 1.735, 38.071, .633, .824, .057);
  stamp('cut', 32.59, 1.735, 38.036, .576, .748);
}

function bookshop(t, stamp, x, z) {
  const {box, cyl, oval, hoop} = t;
  // A small armillary globe on Edith's desk. The arcs are fixed to the plinth.
  const a = x - .646, b = z + .137;
  cyl(walnut, a, 1.293, b, .176, .066, .193, 20);
  cyl(brass, a, 1.368, b, .043, .117, .082);
  oval(pine, a, 1.628, b, .197, .197, .197);
  hoop(brass, a, 1.628, b, .221, 0, 0);
  hoop(brass, a, 1.628, b, .201, right, 0);
  hoop(brass, a, 1.628, b, .199);
  cyl(brass, a, 1.628, b, .014, .484, .014, 8, 0, 0, .345);
  for (const [dx, dy, size] of [[.078, .079, .062], [.03, .012, .048], [-.111, .019, .054], [-.093, -.06, .037]]) {
    oval(0xd6ac58, a + dx, 1.628 + dy, b - Math.sqrt(.193 ** 2 - dx * dx - dy * dy), size, size * 1.218, .024, -dx * 5, dy * 5);
  }
  // Gold tooling follows the exact pitch of the book spines in the case.
  for (const side of [-1, 1]) {
    const shelf = x + side * 4.69;
    let column = 0;
    for (let zz = 33.7; zz < 46.5; zz += .28) {
      for (let row = 0; row < 4; row++) {
        const k = column + row;
        const top = .35 + row * .48 + .16 + ((row + Math.round(zz)) % 2) * .035;
        box(brass, shelf, top - .066, zz, .014, .018, .172);
        if (k % 3 !== 1) box(k % 2 ? cream : 0xb79868, shelf, top - .134, zz, .014, .072, .099);
      }
      column++;
    }
    for (let i = 0; i < 3; i++) {
      const zz = z + i * 3.95;
      box(walnut, shelf - side * .056, 2.392, zz, .093, .418, 1.097);
      stamp('stack' + (side > 0 ? i : (i + 1) % 3), shelf - side * .109, 2.392, zz, 1.025, .369, -side * right);
    }
  }
  // Worn paper fore-edges and a silk bookmark.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) box(0x9c7e5a, x + .148 * s, 1.286 + i * .007, z - .206, .291, .002, .006, 0, 0, -s * .09);
  }
  box(ruby, x + .051, 1.341, z - .028, .023, .007, .436);
  box(ruby, x + .051, 1.298, z - .246, .023, .086, .005);
}

function patisserie(t, stamp, x, z) {
  const {box, cyl, oval, hoop} = t;
  // Distinct piped layers, hand-dipped strawberries, plated price cards.
  for (const side of [-1, 1]) {
    const a = x + side * 1.031;
    for (const y of [1.414, 1.535]) hoop(ivory, a, y, z, .279);
    for (let i = 0; i < 18; i++) {
      const angle = i * tau / 18;
      const dx = Math.cos(angle), dz = Math.sin(angle);
      oval(side > 0 ? 0x683427 : ivory, a + dx * .27, 1.608, z + dz * .27, .035, .076 + (i % 3) * .014, .035);
      if (i % 2 === 0) oval(side > 0 ? 0xdd8743 : 0xb43039, a + dx * .283, 1.464, z + dz * .283, .023, .042, .022);
    }
    for (const dx of [-.065, .066]) {
      oval(ruby, a + dx, 1.713, z, .055, .091, .053, 0, 0, -dx * 4);
      oval(0x47832d, a + dx, 1.792, z, .072, .018, .042, 0, 0, dx * 4);
    }
    box(brass, a, 1.38, z - .408, .312, .232, .016);
    stamp(side > 0 ? 'cake0' : 'cake1', a, 1.38, z - .42, .296, .215);
  }
  // A scalloped awning above the case and a tier of striped pastry boxes.
  for (let i = -8; i <= 8; i++) {
    const a = x + i * .193;
    box(i % 2 ? cream : burgundy, a, 1.965, z - .401, .192, .152, .054);
    oval(i % 2 ? cream : burgundy, a, 1.891, z - .401, .096, .079, .028);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const xx = x + side * 1.188, y = 2.139 + i * .191;
      box(i % 2 ? 0xb9ddc9 : 0xdca18c, xx, y, z + .026, .716, .189, .437);
      box(ivory, xx, y + .063, z + .026, .741, .042, .45);
      box(ruby, xx + .157, y, z + .026, .048, .194, .46);
      box(ruby, xx - .157, y, z + .026, .048, .194, .46);
    }
  }
}

function prizeDesk(t, stamp, x, z) {
  const {box, cyl, oval, hoop, padded} = t;
  // Tin robots in two enamel colours. Bakelite switches, aerial, winding key.
  for (const side of [-1, 1]) {
    const a = x + side * 1.446, body = side < 0 ? ruby : pine;
    for (const dx of [-.066, .066]) {
      padded(black, a + dx, 1.309, z, .113, .088, .193);
      cyl(chrome, a + dx, 1.401, z, .038, .119);
      padded(chrome, a + dx * 2.094, 1.566, z, .057, .184, .093, 0, 0, dx * 2.85);
      oval(body, a + dx * 1.903, 1.468, z, .049, .048, .05);
    }
    padded(body, a, 1.556, z, .211, .223, .142);
    box(brass, a, 1.56, z - .069, .138, .114, .021);
    for (let i = -1; i <= 1; i++) box(black, a, 1.56 + i * .029, z - .084, .105, .012, .006);
    padded(chrome, a, 1.76, z, .241, .184, .17);
    box(black, a, 1.774, z - .082, .195, .064, .017);
    for (const dx of [-.054, .054]) oval(side > 0 ? neon : mint, a + dx, 1.781, z - .096, .018, .021, .015);
    box(black, a, 1.715, z - .088, .087, .014, .009);
    cyl(brass, a, 1.926, z, .01, .151, .01, 6);
    oval(neon, a, 2.005, z, .038, .041, .038);
    for (const dx of [-.024, .024]) hoop(brass, a + dx, 1.586, z + .114, .025, 0, 0);
    box(brass, a, 1.586, z + .083, .013, .014, .096);
    // Portholes, rivets and flame collars on the rocket prizes.
    const r = x + side * .953;
    hoop(brass, r, 1.952, z - .104, .055, 0, 0);
    hoop(chrome, r, 1.856, z, .099);
    cyl(brass, r, 1.689, z, .055, .093, .084);
    stamp('token', r, 1.459, z - .224, .44, .106);
  }
}

function eastCounter(t, x, z, id) {
  // Solid fronts in each house colour, with a narrow recess for the enamel
  // plaque. Rings, bosses and speed lines continue round the cabinet ends.
  const {box, cyl, hoop, oval} = t;
  const bread = id === 'bakery', games = id === 'arcade';
  const base = games ? 0x26243e : bread ? 0x43756b : 0x593932;
  const trim = games ? mint : bread ? cream : brass, edge = z - .455;
  box(base, x, .6, z - .413, 3.244, 1.09, .042);
  for (const y of [.15, .198, 1.057, 1.108]) box(trim, x, y, edge, 3.174, .017, .024);
  for (const side of [-1, 1]) {
    const a = x + side * 1.261;
    cyl(trim, a, .679, edge, .212, .035, .212, 24, 0, right);
    cyl(games ? black : burgundy, a, .679, edge - .019, .192, .031, .192, 24, 0, right);
    if (games) {
      hoop(neon, a, .679, edge - .041, .113, 0, 0);
      oval(opal, a, .679, edge - .045, .058, .058, .026);
    } else if (bread) {
      for (let n = -2; n <= 2; n++) {
        oval(cream, a + n * .045, .667, edge - .041, .031, .083, .019, 0, 0, -n * .15);
      }
    } else {
      for (const sign of [-1, 1]) {
        const px = a + sign * .069;
        box(brass, px, .668, edge - .047, .137, .168, .012, 0, 0, sign * .145);
        box(cream, px, .689, edge - .062, .124, .151, .012, 0, 0, sign * .145);
        for (const y of [.66, .692, .724]) box(walnut, px, y, edge - .069, .084, .008, .005, 0, 0, sign * .145);
      }
      box(brass, a, .683, edge - .073, .011, .154, .008);
    }
  }
  for (const y of [.31, .41]) box(trim, x, y, edge, 1.935, .014, .025);
}

const designs = {
  records: soundRoom, pharmacy: sodaBar, florist: garden, liquor: spirits, barber: tonsorial,
  rivoli: boxOffice, books: bookshop, bakery: patisserie, arcade: prizeDesk,
};

export function shopExhibits(t, root, id, x, z, roomZ = z) {
  const {cells, material} = exhibitArt(), prints = boxBatch();
  function stamp(key, a, h, b, w, d, ry = front) {
    prints.geo(material, cells[key], a, h, b, w, d, 1, ry);
  }
  designs[id](t, stamp, x, z);
  if (id === 'arcade' || id === 'books' || id === 'bakery') eastCounter(t, x, z, id);
  const [labels] = prints.flush(root);
  labels.name = id + ' • counter artwork';
  labels.userData.interiorDetail = {x, y: 1.7, z: roomZ, range: 34};
}
