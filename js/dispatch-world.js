/* Enamel call boxes. Every station shares one set of meshes, including the brass dial, the
   earpiece and the woven cord. Only the ringing station needs a beacon. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { PHONES } from "./dispatch.js";
import { blockedSegment } from "./interactions.js";

function placard(text, bg, ink) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(7, 7, 498, 114);
  g.fillStyle = ink; g.font = "bold 65px Georgia, serif"; g.textAlign = "center";
  g.fillText(text, 256, 87, 456);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false });
}

function telephone() {
  const g = new THREE.Group(), b = boxBatch();
  const enamel = new THREE.MeshStandardMaterial({ color: 0x195955, emissive: 0x0c4036, emissiveIntensity: 0.5, roughness: 0.29, metalness: 0.3 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xdfb76b, emissive: 0x996331, emissiveIntensity: 0.4, roughness: 0.36, metalness: 0.7 });
  const black = new THREE.MeshStandardMaterial({ color: 0x111920, emissive: 0x0a1117, roughness: 0.4 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xffebbe, emissive: 0xffca72, emissiveIntensity: 0.46 });
  b.box(black, 0, 0.095, 0, 0.82, 0.19, 0.57);
  b.box(brass, 0, 0.19, 0, 0.76, 0.04, 0.52);
  b.box(enamel, 0, 0.55, 0, 0.68, 0.7, 0.41);
  b.box(black, 0, 0.57, 0.21, 0.51, 0.5, 0.025);
  for (let x = -3; x <= 3; x++) b.box(enamel, x * 0.068, 0.57, 0.225, 0.05, 0.46, 0.02);
  b.box(enamel, 0, 1.5, -0.19, 0.81, 1.31, 0.14);
  b.box(brass, 0, 0.91, 0.05, 0.87, 0.04, 0.63);
  b.box(ivory, 0, 1.5, -0.11, 0.75, 1.14, 0.025);
  for (const side of [-1, 1]) {
    b.box(enamel, side * 0.4, 1.5, 0.02, 0.055, 1.22, 0.54);
    b.box(brass, side * 0.4, 1.5, 0.29, 0.06, 1.22, 0.02);
  }
  b.box(enamel, 0, 2.18, 0, 0.92, 0.24, 0.72);
  b.box(brass, 0, 2.31, 0, 0.96, 0.04, 0.76);
  b.box(enamel, 0, 2.37, 0, 0.85, 0.08, 0.64);
  b.box(ivory, 0, 2.05, -0.013, 0.68, 0.025, 0.47);
  const sign = placard("TELEPHONE", "#ffe7ac", "#14322f");
  const plate = new THREE.PlaneGeometry(0.83, 0.21);
  for (const s of [-1, 1]) {
    b.geo(sign, plate, 0, 2.18, s * 0.362, 1, 1, 1, s < 0 ? Math.PI : 0);
    b.geo(sign, plate, s * 0.463, 2.18, 0, 0.75, 1, 1, s * Math.PI / 2);
  }
  b.box(black, 0.037, 1.48, 0, 0.34, 0.73, 0.22);
  b.box(brass, 0.037, 1.78, 0.112, 0.28, 0.075, 0.01);
  for (let i = -1; i <= 1; i++) b.box(black, i * 0.08 + 0.037, 1.78, 0.12, 0.048, 0.014, 0.008);
  b.cyl(brass, 0.037, 1.55, 0.129, 0.123, 0.123, 0.04, 24, 0, Math.PI / 2);
  b.cyl(ivory, 0.037, 1.55, 0.152, 0.046, 0.046, 0.012, 16, 0, Math.PI / 2);
  for (let n = 0; n < 10; n++) {
    const a = 0.48 + n * 0.53;
    b.cyl(black, 0.037 + Math.cos(a) * 0.085, 1.55 + Math.sin(a) * 0.085, 0.151, 0.016, 0.016, 0.006, 8, 0, Math.PI / 2);
  }
  b.box(brass, 0.037, 1.22, 0.11, 0.15, 0.073, 0.027);
  b.box(black, 0.037, 1.22, 0.13, 0.12, 0.04, 0.02);
  b.box(brass, -0.17, 1.6, 0.052, 0.18, 0.025, 0.05);
  b.cyl(black, -0.22, 1.5, 0.12, 0.035, 0.035, 0.36);
  for (const s of [-1, 1]) {
    b.cyl(black, -0.22, 1.5 + s * 0.18, 0.065, 0.078, 0.043, 0.15, 12, 0, -Math.PI / 2);
    b.cyl(brass, -0.22, 1.5 + s * 0.18, -0.015, 0.079, 0.079, 0.018, 12, 0, -Math.PI / 2);
  }
  const cord = new THREE.CatmullRomCurve3([[-0.22,1.32,0.1],[-0.29,1.02,0.18],[-0.18,0.98,0.2],[0,1.15,0.02]].map((p) => new THREE.Vector3(...p)));
  b.geo(black, new THREE.TubeGeometry(cord, 16, 0.011, 6), 0, 0, 0);
  for (const mesh of b.flush(g)) mesh.userData.noShadow = true;
  return g;
}

export function buildDispatchWorld(world) {
  const root = new THREE.Group(), model = telephone();
  root.name = "Midnight Dispatch";
  world.scene.add(root);
  const boxes = world.colliders.boxes;
  const booths = Object.values(PHONES).map((phone) => {
    const { x, z, yaw, name } = phone;
    const booth = model.clone();
    booth.name = name;
    booth.position.set(x, 0, z);
    booth.rotation.y = yaw;
    root.add(booth);
    const box = { minX: x - 0.48, maxX: x + 0.48, minZ: z - 0.48, maxZ: z + 0.48, minY: -0.5, maxY: 2.42 };
    boxes.push(box);
    return { phone, booth, box };
  });
  const sign = placard("RINGING", "#14322f", "#ffdf8a");
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: sign.map, toneMapped: false, depthWrite: false }));
  label.scale.set(1.7, 0.425, 1);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffd46b, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2;
  const beacon = new THREE.Group();
  beacon.add(label, ring);
  beacon.visible = false;
  root.add(beacon);

  return {
    nearby(p, target) {
      for (const { phone, box } of booths) {
        if ((target && target !== phone) || Math.hypot(phone.x - p.x, phone.z - p.z) > 2.25) continue;
        if (!blockedSegment(p, { x: phone.x, y: 1.5, z: phone.z }, boxes.filter((b) => b !== box))) return phone;
      }
      return null;
    },
    update(t, p, target, reduced) {
      for (const { phone, booth } of booths) {
        booth.visible = phone === target || Math.abs(phone.x - p.x) + Math.abs(phone.z - p.z) < 105;
      }
      beacon.visible = !!target;
      if (!target) return;
      const pulse = reduced ? 0 : Math.sin(t * 3);
      beacon.position.set(target.x, 0, target.z);
      label.position.y = 2.96 + pulse * 0.065;
      ring.position.y = 0.08;
      ring.scale.setScalar(1 + pulse * 0.08);
    },
  };
}
