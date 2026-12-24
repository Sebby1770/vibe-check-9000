/* Painted glass, porcelain menu boards and bronze etchings. The diner and hotel
   share one atlas. UVs are inset so adjacent frames stay separate under mipmaps. */
import * as THREE from 'three';

const ink = '#101b23',
  butter = '#ffeabc',
  gold = '#e9b764',
  garnet = '#92262f',
  pine = '#103337';
const tau = Math.PI * 2;

function paint(g, w, h) {
  const box = (c, x, y, a, b) => {
    g.fillStyle = c;
    g.fillRect(x, y, a, b);
  };
  const circle = (c, x, y, r) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  };
  const line = (c, l, ...points) => {
    g.strokeStyle = c;
    g.lineWidth = l;
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.stroke();
  };
  const ramp = (colors, vertical = true) => {
    const gradient = g.createLinearGradient(0, 0, vertical ? 0 : w, vertical ? h : 0);
    colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
    return gradient;
  };
  const type = (c, words, x, y, size, width, face = 'bold', family = 'Arial') => {
    g.fillStyle = c;
    g.font = face + ' ' + size + 'px ' + family + ', sans-serif';
    g.textAlign = 'center';
    g.fillText(words, x, y, width);
  };
  const frame = (c, p, l) => {
    g.lineWidth = l;
    g.strokeStyle = c;
    g.strokeRect(p, p, w - 2 * p, h - 2 * p);
  };
  const star = (c, x, y, r) => {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        f = (i % 2 ? 0.22 : 1) * r;
      g.lineTo(x + Math.cos(a) * f, y + Math.sin(a) * f);
    }
    g.fillStyle = c;
    g.fill();
  };
  return { box, circle, line, type, frame, star, ramp };
}

function river(g, w, h) {
  const { box, circle, line, star, ramp } = paint(g, w, h);
  let seed = 1954;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  box(ramp(['#081633', '#20487b', '#f5785d', '#573857']), 0, 0, w, h);
  for (let i = 0; i < 170; i++) star('#fff3c6', w * rand(), h * 0.53 * rand(), i % 17 ? 1 + rand() * 1.5 : 6);
  const sunset = g.createRadialGradient(1255, 174, 45, 1255, 174, 300);
  sunset.addColorStop(0, '#ffa34cae');
  sunset.addColorStop(1, '#ffbd5200');
  box(sunset, 0, 0, w, h);
  circle(butter, 1255, 174, 91);
  for (let i = 0; i < 8; i++) box('#f8a069', 1159, 182 + i * 10, 194, 1 + i);
  const waterline = 304;
  for (const [pass, c] of ['#544468', '#243253', '#0b1932'].entries()) {
    for (let x = -5; x < w;) {
      const bw = 21 + Math.floor(40 * rand()),
        steps = 1 + Math.floor(rand() * 4);
      const peak = (x > 515 && x < 945) || (x > 1680 && x < 1830);
      const y = waterline - (32 + rand() * (peak ? 176 : 106) + (2 - pass) * 12);
      box(c, x, y, bw, waterline - y);
      for (let j = 0; j < steps; j++) box(c, x + bw * (j + 1) * 0.1, y - 9 * (j + 1), bw * (0.8 - j * 0.2), 11);
      if (steps === 4) {
        box(c, x + bw * 0.47, y - 58, 2, 35);
        circle('#f28475', x + bw * 0.47 + 1, y - 58, 2.4);
      }
      for (let col = x + 4; col < x + bw - 6; col += 8)
        for (let row = y + 5; row < waterline - 6; row += 9) {
          if (rand() < 0.47) box(rand() > 0.64 ? '#ff9966' : butter, col, row, 4, 5);
        }
      x += bw - 1;
    }
  }
  box(ramp(['#63a5c1', '#225269', '#101932']), 0, waterline, w, h - waterline);
  for (let i = 0; i < 1350; i++) {
    const x = rand() * w,
      y = waterline + rand() * (h - waterline);
    box(Math.abs(x - 1255) < 85 || rand() < 0.2 ? '#ffc47fa1' : '#78c8c47d', x, y, rand() * 22 + 2, 1 + rand() * 1.3);
  }
  // Cable profile and staggered rows of bridge lamps.
  for (const x of [241, 1588]) {
    for (const a of [-1, 1]) {
      let last = 91;
      for (let i = 1; i <= 20; i++) {
        const y = 91 + 143 * (1 - (1 - i / 20) ** 2),
          dx = a * i * 14;
        line(ink, 5, x + dx - a * 14, last, x + dx, y);
        line(ink, 2, x + dx, y, x + dx, 255);
        circle('#ffd497', x + dx, y, 2.3);
        last = y;
      }
    }
    box(ink, x - 275, 251, 554, 13);
    for (let i = -15; i <= 15; i++) circle(butter, x + i * 18, 248, 2.8);
    for (const side of [-1, 1]) box(ink, x + side * 13 - 6, 77, 12, 245);
    for (const y of [84, 110, 136, 176, 223]) box(ink, x - 15, y, 31, 8);
    box(ink, x - 26, 285, 52, 38);
  }
}

function dottie(g, w, h) {
  const { box, star, line, type, ramp } = paint(g, w, h);
  box(ramp(['#102437', '#143943', '#051824']), 0, 0, w, h);
  for (const x of [85, w - 85]) {
    star('#f7a03d', x, 117, 60);
    star('#fff9bb', x, 117, 37);
    star('#71dfdc', x + 34, 52, 18);
    star('#7de6de', x - 35, 152, 16);
  }
  g.save();
  g.translate(448, 124);
  g.rotate(-0.058);
  g.shadowColor = '#fd2849';
  g.shadowBlur = 31;
  type('#ff3446', 'Dottie’s', 4, 48, 184, 602, 'bold italic', 'Georgia');
  type('#fff6ce', 'Dottie’s', 0, 38, 184, 602, 'bold italic', 'Georgia');
  g.restore();
  for (const edge of [1, -1])
    for (let j = 0; j < 3; j++) {
      line('#8ef2e1', 4, 448 + edge * (253 + 8 * j), 207 + 8 * j, 448 + edge * (406 - 15 * j), 207 + 8 * j);
    }
  type(butter, '★    O P E N    A L L    N I G H T    ★', 448, 228, 34, 460);
}

function menu(g, w, h, items) {
  const { box, line, type, frame } = paint(g, w, h);
  box('#ffe6ae', 0, 0, w, h);
  frame('#87362c', 13, 5);
  for (const [j, [name, detail]] of items.entries()) {
    const y = 73 + j * 72;
    if (j) line('#dc9d6e', 3, 33, y - 49, w - 33, y - 49);
    type(pine, name, 206, y, 41, 334);
    type(garnet, detail, 464, y, 33, 151, 'bold italic', 'Georgia');
  }
}

function radio(g, w, h) {
  const { box, line, type, frame, star } = paint(g, w, h);
  box(ink, 0, 0, w, h);
  frame(gold, 10, 5);
  type(butter, 'RHYTHM', w / 2, 115, 109, 410, 'bold italic', 'Georgia');
  type('#82fcec', '★   45     R·P·M   ★', w / 2, 203, 62, 351);
  for (const x of [64, w - 64]) star(gold, x, 97, 41);
  line(gold, 3, 40, 149, w - 40, 149);
}

function elevator(g, w, h) {
  const { box, circle, line, type, frame, ramp } = paint(g, w, h);
  box(ramp(['#261519', '#815431', '#d69547', '#643b25', '#351d18', '#ae743a', '#503020', '#26181b'], false), 0, 0, w, h);
  for (let i = 0; i < 800; i++) box(i % 3 ? '#32111012' : '#fdc17214', (i * w) / 800, 0, 1, h);
  frame(ink, 9, 12);
  frame(gold, 19, 3);
  frame('#edbc7c', 31, 2);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = w / 2 + side * (19 + i * 24);
      line(i % 3 ? gold : butter, i % 3 ? 2 : 5, x, h - 31, x, 387 - i * 18, w / 2 + side * 5, 306 - i * 22);
      line('#301917', 3, x + 3, h - 31, x + 3, 387 - i * 18);
    }
  }
  const center = h * 0.447;
  for (const [c, r] of [
    [ink, 99],
    [gold, 93],
    [pine, 86],
    [gold, 76],
    [pine, 73],
  ])
    circle(c, w / 2, center, r);
  type(gold, 'A', w / 2, center + 29, 93, w * 0.19, 'bold', 'Georgia');
  for (let i = 0; i < 5; i++) {
    line(ink, 6, 42, 449 + i * 46, w / 2, 563 + i * 25, w - 42, 449 + i * 46);
    line(gold, 3, 42, 446 + i * 46, w / 2, 560 + i * 25, w - 42, 446 + i * 46);
  }
  box(ink, w / 2 - 5, 0, 10, h);
}

function dial(g, w, h) {
  const { box, line, circle, type, ramp } = paint(g, w, h);
  box(ramp(['#2e1712', '#ba8641', '#ffdfa2']), 0, 0, w, h);
  circle(ink, w / 2, h, 316);
  circle(gold, w / 2, h, 306);
  circle(pine, w / 2, h, 298);
  for (let n = -4; n <= 4; n++) {
    const a = n * 0.29,
      dx = Math.sin(a),
      dy = Math.cos(a);
    line(gold, 4, w / 2 + dx * 203, h - dy * 203, w / 2 + dx * 159, h - dy * 159);
    type(butter, n === -4 ? 'G' : String(n + 4), w / 2 + dx * 248, h - dy * 248 + 23, 55, 57);
  }
  line('#ffad69', 18, w / 2, h, w / 2 - 198, h - 86);
  circle(gold, w / 2, h, 56);
  circle(ink, w / 2, h, 38);
}

function rosette(g, w, h) {
  const { box, line, circle, star, frame } = paint(g, w, h);
  box('#1b3433', 0, 0, w, h);
  for (const [d, weight] of [
    [8, 7],
    [23, 3],
    [57, 5],
    [72, 1],
  ])
    frame(gold, d, weight);
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate((i * Math.PI) / 2);
    g.translate(-w / 2, -h / 2);
    for (let j = 0; j < 12; j++) {
      line('#966643', 3, 78, 78 + j * 10, 78 + j * 10, 78);
      line('#966643', 3, 78, 78 + j * 10, 200, 200);
    }
    for (let k = 0; k < 17; k++) star(gold, 84 + 37.5 * k, 40, 9);
    g.restore();
  }
  for (const [c, r] of [
    [gold, 288],
    ['#2a211d', 280],
    ['#96542f', 259],
    [pine, 245],
  ])
    circle(c, w / 2, h / 2, r);
  for (let i = 0; i < 40; i++) {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate((i * tau) / 40);
    line(i % 2 ? butter : gold, 3, -26, -89, 0, -230, 26, -89);
    circle(gold, 0, -269, 6);
    g.restore();
  }
}

// A special edition of the paper Harold sells on 47th Street.
function gazette(g, w, h) {
  const { box, line, type } = paint(g, w, h);
  box('#dfd2b5', 0, 0, w, h);
  type(ink, 'MIDTOWN GAZETTE', w / 2, 68, 61, w - 54, 'bold', 'Georgia');
  for (const y of [77, 108, 172]) line(ink, 3, 24, y, w - 24, y);
  type(ink, 'EXTRA    ★    NOVEMBER 12, 1954    ★    FIVE CENTS', w / 2, 99, 18, w - 65);
  type(ink, 'NEW LIGHTS AT COMET PIER', w / 2, 157, 48, w - 57, 'bold', 'Georgia');
  for (let k = 0; k < 6; k++) {
    for (let j = 0; j < 19; j++) box(ink, 28 + k * 98, 184 + j * 6, 83 - ((j * 7 + k * 13) % 19), 2);
  }
  for (let j = 0; j < 7; j++) box('#91694616', w / 2 + j - 4, 0, 1, h);
}

let sheet;
export function venueArt() {
  if (sheet) return sheet;
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1536;
  const g = c.getContext('2d'),
    cells = {};
  function panel(id, x, y, w, h, draw) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    draw(g, w, h);
    g.restore();
    const plane = new THREE.PlaneGeometry(1, 1),
      uv = plane.attributes.uv;
    for (let i = 0; i < 4; i++)
      uv.setXY(i, (x + 5 + uv.getX(i) * (w - 10)) / c.width, 1 - (y + 5 + (1 - uv.getY(i)) * (h - 10)) / c.height);
    cells[id] = plane;
  }
  panel('river', 0, 0, 2048, 384, river);
  panel('dottie', 0, 384, 896, 256, dottie);
  panel('food', 896, 384, 576, 256, (...args) =>
    menu(...args, [
      ['CHERRY PIE', 'à la mode'],
      ['BLUE PLATE', 'special'],
      ['SHORT STACK', 'maple'],
    ]),
  );
  panel('drinks', 1472, 384, 576, 256, (...args) =>
    menu(...args, [
      ['COFFEE', 'refills'],
      ['EGG CREAM', 'chilled'],
      ['MALTED MILK', 'fountain'],
    ]),
  );
  panel('lift', 0, 640, 640, 704, elevator);
  panel('rose', 640, 640, 768, 768, rosette);
  panel('dial', 1408, 640, 640, 320, dial);
  panel('radio', 1408, 960, 640, 256, radio);
  panel('gazette', 1408, 1216, 640, 320, gazette);
  const map = new THREE.CanvasTexture(c);
  map.name = 'Night counter and Astoria glass';
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  sheet = { cells, material: new THREE.MeshBasicMaterial({ map }) };
  return sheet;
}
