/* The nine shops use the same print run. Transparent cells are cut to shape
   by alpha test, including clock bezels, cask heads and soda bottle seals. */
import * as THREE from 'three';
import { PRICES, money } from '../life.js';

const paper = '#ffedc8', straw = '#ffc565', night = '#1d202b', sea = '#115452';
const mint = '#8af2d1', scarlet = '#ae2e39', wine = '#561c36', rose = '#ff8b9b';

let sheet;
export function exhibitArt() {
  if (sheet) return sheet;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext('2d'), cells = {};
  function plate(id, x, y, w, h, paint) {
    g.save();
    g.translate(x, y);
    g.beginPath(); g.rect(0, 0, w, h); g.clip();
    paint(w, h);
    g.restore();
    const face = new THREE.PlaneGeometry(1, 1), uv = face.attributes.uv;
    for (let i = 0; i < 4; i++) {
      uv.setXY(i, (x + 3 + uv.getX(i) * (w - 6)) / 1024, 1 - (y + 3 + (1 - uv.getY(i)) * (h - 6)) / 1024);
    }
    cells[id] = face;
  }
  function box(c, ...rect) { g.fillStyle = c; g.fillRect(...rect); }
  function circle(c, x, y, r) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function star(c, x, y, s) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? s * .28 : s;
      g.lineTo(x + Math.sin(i * Math.PI / 4) * r, y + Math.cos(i * Math.PI / 4) * r);
    }
    g.fill();
  }
  function label(c, text, x, y, size, width, face = 'Georgia') {
    g.font = 'bold ' + size + 'px ' + face;
    g.fillStyle = c; g.textAlign = 'center'; g.fillText(text, x, y, width);
  }
  function edge(w, h, color, ink) {
    box(color, 0, 0, w, h);
    box(ink, 10, 10, w - 20, h - 20);
    box(color, 13, 13, w - 26, h - 26);
    for (const x of [12, w - 12]) for (const y of [12, h - 12]) circle(ink, x, y, 6);
  }
  function plaque(id, x, y, text, color, ink) {
    plate(id, x, y, 512, 128, (w, h) => {
      edge(w, h, color, ink);
      for (const a of [48, 464]) star(ink, a, 64, 21);
      label(ink, text, 256, 89, 70, 364);
    });
  }
  plaque('ticket', 0, 0, 'T I C K E T S', wine, straw);
  plaque('radio', 512, 0, 'REX  •  HI–FI', night, rose);
  plaque('stems', 0, 128, 'Fresh Cut', sea, paper);
  plate('scale', 512, 128, 512, 128, (w, h) => {
    edge(w, h, '#563422', straw);
    for (let k = 0; k <= 50; k++) box(paper, 31 + k * 9, 25, k % 5 ? 2 : 4, k % 5 ? 17 : 33);
    for (let k = 0; k <= 5; k++) label(straw, String(55 + 20 * k), 33 + k * 90, 90, 27, 40, 'Arial');
    box(rose, 224, 19, 5, 86);
  });
  function special(id, x, title, sub, color, ink, lines) {
    plate(id, x, 256, 256, 320, (w, h) => {
      edge(w, h, color, ink);
      for (const a of [53, 203]) star(ink, a, 266, 16);
      label(ink, title, 128, 71, 52, 207);
      box(ink, 42, 87, 172, 3);
      lines.forEach((s, i) => label(paper, s, 128, 129 + 41 * i, 27, 205, 'Arial'));
      label(ink, sub, 128, 280, 40, 96);
    });
  }
  special('malt', 0, 'Tonics', money(PRICES.tonic), sea, mint, ['Midnight mint', 'Cherry fizz', 'Vanilla cloud']);
  special('cut', 256, 'Tony’s', money(PRICES.haircut), '#192f4b', rose, ['Pompadour', 'Side part', 'Crop']);
  special('rye', 512, 'Reserve', '47', '#363028', straw, ['Barrel proof', 'Bottled here', 'Cask no.']);
  special('float', 768, 'Cherry', 'Fizz', scarlet, paper, ['Real fruit', 'Cane sugar', 'Ice cold']);
  plate('cask', 0, 576, 256, 256, () => {
    for (const [r, c] of [[123, night], [115, straw], [110, wine], [97, straw], [95, wine]]) circle(c, 128, 128, r);
    label(straw, 'MIDTOWN', 128, 92, 26, 147);
    star(paper, 65, 131, 12); star(paper, 191, 131, 12);
    label(paper, '47', 128, 156, 72, 94);
    label(straw, 'DISTILLED', 128, 188, 20, 124);
  });
  plate('shears', 256, 576, 256, 256, () => {
    circle(night, 128, 128, 123); circle(paper, 128, 128, 115);
    circle(scarlet, 128, 128, 104); circle(night, 128, 128, 98);
    for (const side of [-1, 1]) {
      g.save(); g.translate(128, 128); g.rotate(side * .59);
      circle(paper, 0, 65, 21); circle(night, 0, 65, 14);
      box(paper, -4, -4, 8, 51);
      g.beginPath(); g.moveTo(-8, 0); g.lineTo(0, -91); g.lineTo(8, 0);
      g.fillStyle = paper; g.fill();
      g.restore();
      star(straw, 128 + side * 66, 128, 16);
    }
    circle(scarlet, 128, 128, 9);
  });
  for (const [i, title] of ['Fiction', 'City Life', 'Poetry'].entries()) {
    plate('stack' + i, 512 + i * 170, 576, 170, 128, (w, h) => {
      edge(w, h, wine, paper);
      label(paper, title, 85, 89, 64, 132);
    });
  }
  plaque('token', 512, 704, 'ROCKET RUN', night, mint);
  for (const [i, title] of ['Mocha', 'Rose cream'].entries()) {
    plate('cake' + i, i * 256, 832, 256, 192, (w, h) => {
      edge(w, h, paper, scarlet);
      label(sea, 'ROSA’S', 128, 73, 33, 172);
      label(scarlet, title, 128, 139, 51, 207);
    });
  }
  plate('roll', 512, 832, 512, 192, (w, h) => {
    edge(w, h, '#ffba6b', wine);
    label(wine, 'R I V O L I', 256, 71, 45, 253);
    label(wine, 'ADMIT ONE', 256, 149, 65, 346, 'Arial');
    for (const x of [53, 459]) for (let k = 0; k < 8; k++) circle(wine, x, 25 + k * 20, 4);
  });
  const map = new THREE.CanvasTexture(canvas);
  map.name = '47th and East Side shop signs and packaging';
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  sheet = {cells, material: new THREE.MeshBasicMaterial({map, alphaTest: .5})};
  return sheet;
}
