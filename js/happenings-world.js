/* Street Happenings in the world (happenings.js runs them): the lost dogs and their owners, the Gazette's three
   scoops (a fire on 45th Street, a film star at the Astoria, a piano on 50th Street) and Sid's crate with its
   pickup and drop rings. Scenes are built the first time they're needed and stay a while after a job ends. No real
   lights: flashbulbs, light bars and burning windows glow by their own colour. */
import * as THREE from "three";
import { buildVehicle } from "./vehicles/models.js";
import { createHuman, randomPedestrian, animateHuman, nameSprite } from "./human.js";
import { OWNERS, RUSHES, DROP, TOURISTS, LANDMARKS } from "./happenings.js";

const LINGER = 25;
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra });
const glow = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra });
const face = (fig, x, z, tx, tz) => { fig.position.set(x, 0, z); fig.rotation.set(0, Math.atan2(tx - x, tz - z), 0); return fig; };

/** A dog, nose along +x: body, head and snout, floppy ears, a tail that wags and four legs that trot. */
export function createDog({ color = 0xc8955a, chest = null, name = "" } = {}) {
  const g = new THREE.Group();
  const fur = std(color, { roughness: 0.9 }), dark = std(0x141010, { roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 4, 10), fur);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.42;
  const head = new THREE.Group();
  head.position.set(0.36, 0.56, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), fur);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.1), fur);
  snout.position.set(0.12, -0.03, 0);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), dark);
  nose.position.set(0.2, -0.01, 0);
  head.add(skull, snout, nose);
  for (const z of [-0.075, 0.075]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.035), std(new THREE.Color(color).multiplyScalar(0.7).getHex()));
    ear.position.set(-0.02, 0.02, z * 1.25);
    ear.rotation.x = z > 0 ? 0.35 : -0.35;
    head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), dark);
    eye.position.set(0.09, 0.04, z * 0.7);
    head.add(eye);
  }
  if (chest != null) {
    const bib = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), std(chest));
    bib.position.set(0.24, 0.4, 0);
    bib.scale.set(0.8, 1, 1.05);
    g.add(bib);
  }
  const tail = new THREE.Group();
  tail.position.set(-0.36, 0.5, 0);
  const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.014, 0.26, 6), fur);
  tailMesh.position.y = 0.12;
  tail.add(tailMesh);
  tail.rotation.z = 0.7;
  const legs = [];
  for (const [x, z] of [[0.2, -0.08], [0.2, 0.08], [-0.2, -0.08], [-0.2, 0.08]]) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.36, z);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.34, 6), fur);
    leg.position.y = -0.17;
    hip.add(leg);
    legs.push(hip);
    g.add(hip);
  }
  g.add(body, head, tail);
  if (name) {
    const tag = nameSprite(name.toUpperCase(), "#f2d9a6");
    tag.position.y = 1.0;
    tag.scale.set(0.9, 0.22, 1);
    g.add(tag);
  }
  g.userData = { kind: "dog", legs, tail, head, phase: Math.random() * 6, stride: 0 };
  return g;
}

/** Trot at speed (m/s), or stand and sniff; the tail never stops. */
export function animateDog(dog, t, speed = 0, dt = 1 / 60) {
  const u = dog.userData;
  u.stride += speed * dt * 5.5;
  const swing = Math.min(0.75, speed * 0.16);
  u.legs.forEach((hip, i) => { hip.rotation.z = Math.sin(u.stride + (i === 0 || i === 3 ? 0 : Math.PI)) * swing; });
  u.tail.rotation.x = Math.sin(t * (speed > 0.5 ? 14 : 8) + u.phase) * 0.55;
  u.head.rotation.z = speed > 0.5 ? Math.sin(u.stride * 2) * 0.05 : -0.25 + Math.sin(t * 1.3 + u.phase) * 0.22;
  dog.position.y = speed > 0.5 ? Math.abs(Math.sin(u.stride)) * 0.03 : 0;
}

function crate() {
  const g = new THREE.Group();
  const wood = std(0x8a6236), slat = std(0x5d3f20);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.62), wood));
  for (const y of [-0.2, 0.2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.07, 0.65), slat); s.position.y = y; g.add(s); }
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), glow(0xf2e6c8));
  label.position.set(0, 0, 0.316);
  g.add(label);
  return g;
}

function ring(color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 40), glow(color, { transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  m.visible = false;
  return m;
}

export function buildHappeningsWorld(scene, colliders) {
  const root = new THREE.Group();
  root.name = "Street happenings";
  scene.add(root);

  // Solid things (the fire engine, the piano): a box each, parked under the street while they're away.
  const own = new Set();
  function solid() {
    const box = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, minY: -5, maxY: -4 };
    colliders.boxes.push(box);
    own.add(box);
    return { box, set(on, x, z, hx, hz, h = 1.95) { Object.assign(box, on ? { minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz, minY: -1, maxY: h } : { minY: -5, maxY: -4 }); } };
  }

  // --- Owners and their dogs.
  const LOOKS = {
    kaplan: { outfit: "lady", hairStyle: "updo", skin: 0xe8c3a4, hair: 0x9a9a9a, dog: { color: 0xc8955a } },
    okafor: { outfit: "overcoat", skin: 0x6b4630, hair: 0x1a1412, dog: { color: 0x1d1b1c, chest: 0xece6da } },
    delgado: { outfit: "lady", hairStyle: "waves", skin: 0xc99a74, hair: 0x2a1a12, dog: { color: 0x8a8580 } },
  };
  const people = new Map(), dogs = new Map();
  for (const o of OWNERS) {
    const l = LOOKS[o.id];
    const fig = createHuman({ outfit: l.outfit, hairStyle: l.hairStyle, skin: l.skin, hair: l.hair, name: o.owner.toUpperCase(), color: "#f2d9a6", anim: "idle" });
    fig.visible = false;
    root.add(fig);
    people.set(o.id, fig);
    const dog = createDog({ ...l.dog, name: o.dog });
    dog.visible = false;
    root.add(dog);
    dogs.set(o.id, dog);
  }

  // --- The scoops, built on first use.
  const scenes = new Map();
  const builders = {
    fire() {
      const g = new THREE.Group();
      const engine = buildVehicle("van", { color: 0x9e1b14, driver: false, seed: 9 });
      face(engine, -40, -114.2, -30, -114.2);
      engine.rotation.y = 0;
      const chrome = std(0xc9c6bf, { metalness: 0.8, roughness: 0.3 });
      for (const z of [-0.5, 0.5]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.06), chrome); rail.position.set(-0.1, 2.25, z); engine.add(rail); }
      for (let i = 0; i < 9; i++) { const rung = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), chrome); rung.position.set(-2.1 + i * 0.5, 2.25, 0); engine.add(rung); }
      const lamps = [glow(0xff3a2a), glow(0x3a0d0a)];
      const lightL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.35), lamps[0]), lightR = lightL.clone();
      lightL.position.set(1.9, 2.15, -0.55);
      lightR.position.set(1.9, 2.15, 0.55);
      engine.add(lightL, lightR);
      g.add(engine);
      // A hose across the pavement to the building, and a fireman holding it.
      const hose = std(0x2a2622);
      for (const [x, z, l, r] of [[-38.5, -117.2, 3.2, 0.4], [-37.4, -119.2, 1.6, -0.2]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, l, 6), hose); h.rotation.set(Math.PI / 2, 0, r); h.position.set(x, 0.05, z); g.add(h); }
      const fireman = face(createHuman({ outfit: "overcoat", accent: 0xc9a227, skin: 0xd8a882, anim: "idle" }), -37.6, -118.3, -37.6, -121);
      g.add(fireman);
      // Burning windows on the facade (z -119.8), and smoke pouring out of them up the front of the building.
      const fireMats = [glow(0xff7a22), glow(0xffb040)];
      const windows = [];
      for (const [x, y] of [[-44, 8.5], [-41, 8.5], [-38, 12], [-44, 15.5], [-35, 8.5]]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), fireMats[0]);
        w.position.set(x, y, -119.72); // just proud of the facade, facing the street (+z)
        g.add(w);
        windows.push(w);
      }
      const N = 90, pos = new Float32Array(N * 3), life = new Float32Array(N);
      for (let i = 0; i < N; i++) life[i] = Math.random();
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const puff = document.createElement("canvas");
      puff.width = puff.height = 64;
      const pg = puff.getContext("2d"), gr = pg.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(0.5, "rgba(255,255,255,0.2)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      pg.fillStyle = gr; pg.fillRect(0, 0, 64, 64);
      const smoke = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x55504a, size: 5, map: new THREE.CanvasTexture(puff), transparent: true, opacity: 0.5, depthWrite: false, sizeAttenuation: true }));
      smoke.frustumCulled = false;
      g.add(smoke);
      const box = solid();
      return {
        g, aim: { x: -40, y: 2.2, z: -116 },
        show(on) { box.set(on, -40, -114.2, 2.45, 1.05, 2.4); },
        update(dt, t, { reduced }) {
          const on = Math.floor(t * (reduced ? 1.5 : 4)) % 2;
          lightL.material = lamps[on ? 0 : 1];
          lightR.material = lamps[on ? 1 : 0];
          windows.forEach((w, i) => { w.material = fireMats[(Math.sin(t * (reduced ? 1 : 7) + i * 2.1) > 0.2) ? 1 : 0]; });
          animateHuman(fireman, t, { mode: "idle" });
          for (let i = 0; i < N; i++) {
            life[i] = (life[i] + dt * 0.08) % 1;
            const k = life[i], a = i * 2.399, src = windows[i % windows.length].position;
            pos[i * 3] = src.x + Math.cos(a) * (0.4 + k * 3) + k * 6;
            pos[i * 3 + 1] = src.y + 0.6 + k * 26;
            pos[i * 3 + 2] = -118.6 + k * 3.5 + Math.sin(a) * 0.8 * k;
          }
          geo.attributes.position.needsUpdate = true;
        },
      };
    },
    star() {
      const g = new THREE.Group();
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.6), std(0x8e1420, { roughness: 0.95 }));
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.set(27.6, 0.015, 15.1);
      g.add(carpet);
      const brass = std(0xc9a227, { metalness: 0.8, roughness: 0.35 }), velvet = std(0x6a0e18);
      for (const x of [26.2, 29.0]) {
        for (const z of [13.4, 15.4, 17.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.95, 8), brass); p.position.set(x, 0.47, z); g.add(p); }
        for (const z of [14.4, 16.3]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), velvet); rope.rotation.x = Math.PI / 2; rope.position.set(x, 0.78, z); g.add(rope); }
      }
      const starFig = face(createHuman({ outfit: "singer", hairStyle: "waves", skin: 0xf0cfb4, hair: 0xe8d27a, anim: "idle" }), 27.6, 15.3, 27.6, 22);
      g.add(starFig);
      const flashes = [];
      const press = [[25.2, 17.2, "newsboy"], [30.6, 16.9, "trench"], [24.7, 15.4, "suit"]].map(([x, z, outfit], i) => {
        const fig = face(randomPedestrian(0.3 + i * 0.21, { anim: "idle", outfit, umbrella: false }), x, z, 27.6, 15.3);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow(0xffffff));
        const dx = 27.6 - x, dz = 15.3 - z, d = Math.hypot(dx, dz);
        bulb.position.set(x + (dx / d) * 0.45, 1.75, z + (dz / d) * 0.45);
        bulb.visible = false;
        g.add(fig, bulb);
        flashes.push({ bulb, next: Math.random() * 2, on: 0 });
        return fig;
      });
      return {
        g, aim: { x: 27.6, y: 1.5, z: 15.8 },
        show() {},
        update(dt, t, { reduced }) {
          animateHuman(starFig, t, { mode: "hail" });
          for (const f of press) animateHuman(f, t, { mode: "idle" });
          for (const f of flashes) {
            f.next -= dt;
            if (f.on > 0) { f.on -= dt; if (f.on <= 0) f.bulb.visible = false; }
            if (f.next <= 0) { f.next = (reduced ? 2.5 : 0.7) + Math.random() * 1.6; f.on = 0.09; f.bulb.visible = !reduced || Math.random() < 0.5; }
          }
        },
      };
    },
    piano() {
      const g = new THREE.Group();
      const black = std(0x0d0d10, { roughness: 0.25, metalness: 0.1 }), ivory = std(0xece6d6), wood = std(0x8a6236);
      const piano = new THREE.Group();
      const case_ = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 1.9), black);
      case_.position.y = 0.62;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 1.85), black);
      lid.position.set(0.25, 1.05, 0);
      lid.rotation.z = 0.6;
      const keys = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 1.5), ivory);
      keys.position.set(0.8, 0.72, 0);
      piano.add(case_, lid, keys);
      for (const [x, z, tilt] of [[0.6, 0.8, 0], [0.6, -0.8, 0], [-0.6, 0, 0.9]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 8), black);
        leg.position.set(x, tilt ? 0.12 : 0.23, z);
        leg.rotation.z = tilt;
        piano.add(leg);
      }
      piano.position.set(-31, 0, 142.6);
      piano.rotation.set(0.12, 0.4, -0.18);
      g.add(piano);
      for (let i = 0; i < 6; i++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.16), wood);
        plank.position.set(-31 + Math.cos(i * 1.7) * 1.6, 0.03, 142.6 + Math.sin(i * 1.7) * 1.3);
        plank.rotation.y = i * 0.9;
        g.add(plank);
      }
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 13.2, 6), std(0xb9a77e));
      rope.position.set(-30.6, 7.2, 140.6);
      rope.rotation.x = 0.17;
      g.add(rope);
      const crowd = [[-28.4, 144.1], [-33.9, 143.8], [-27.9, 141.6]].map(([x, z], i) => face(randomPedestrian(0.11 + i * 0.29, { anim: "idle", umbrella: false }), x, z, -31, 142.6));
      g.add(...crowd);
      const box = solid();
      return {
        g, aim: { x: -31, y: 0.9, z: 142.6 },
        show(on) { box.set(on, -31, 142.6, 1.05, 1.15, 1.2); },
        update(dt, t) { crowd.forEach((f, i) => animateHuman(f, t + i, { mode: "idle" })); },
      };
    },
  };
  function sceneFor(id) {
    if (!scenes.has(id)) { const s = builders[id](); s.g.visible = false; root.add(s.g); scenes.set(id, { ...s, linger: 0 }); }
    return scenes.get(id);
  }

  // --- Sid's crate: a stack at the pickup, one on your roof, and rings to stop in.
  const stack = new THREE.Group();
  for (const [x, y, z] of [[0, 0.28, 0], [0.95, 0.28, 0.1], [0.45, 0.84, 0.05]]) { const c = crate(); c.position.set(x, y, z); stack.add(c); }
  stack.visible = false;
  const pickupRing = ring(0xf2a541), dropRing = ring(0xa6d99c);
  dropRing.position.set(DROP.x, 0.04, DROP.z);
  const onRoof = crate();
  onRoof.visible = false;
  onRoof.userData.crate = true;
  const delivered = crate();
  delivered.position.set(DROP.x + 3.2, 0.28, DROP.z + 1);
  delivered.visible = false;
  root.add(stack, pickupRing, dropRing, delivered);
  let roofCar = null, deliveredFor = 0;

  // A dog job that just ended well: the dog sits at her owner's feet for a moment before they go in.
  let reunion = null;

  // --- Lost tourists: a couple per group, built the first time they're needed; the first carries their name.
  const LOOK = {
    hendersons: [{ outfit: "jacket", skin: 0xe9c4a6, hair: 0x8a6a4a }, { outfit: "lady", hairStyle: "bob", skin: 0xeccab0, hair: 0xb08850 }],
    kowalskis: [{ outfit: "overcoat", skin: 0xe2bea0, hair: 0x3a2a1c }, { outfit: "lady", hairStyle: "victory", skin: 0xe5c0a2, hair: 0x5a3a22 }],
    pruitts: [{ outfit: "suit", skin: 0x7a5038, hair: 0x1a1210 }, { outfit: "lady", hairStyle: "waves", skin: 0x82563c, hair: 0x1a1210 }],
  };
  const groups = new Map();
  function groupFor(id) {
    if (!groups.has(id)) {
      const v = TOURISTS.find((t) => t.id === id), [a, b] = LOOK[id];
      const figs = [createHuman({ ...a, name: v.who.toUpperCase(), color: "#cfe3f2", anim: "idle" }), createHuman({ ...b, anim: "idle" })];
      for (const f of figs) { f.visible = false; root.add(f); }
      groups.set(id, figs);
    }
    return groups.get(id);
  }
  let arrived = null; // tourists who just got there: they stand and look about for a moment
  // --- Stop, thief: the pickpocket (with a tag to follow), and the lady he robbed, waving at the spot.
  let thief = null, victim = null, thanks = null;
  function thiefFigs() {
    if (!thief) {
      thief = createHuman({ outfit: "hood", skin: 0xd6a886, hair: 0x1a1412, anim: "walk" });
      const tag = nameSprite("STOP, THIEF!", "#ff8a7a");
      tag.position.y = 2.3;
      tag.scale.set(1.5, 0.37, 1);
      thief.add(tag);
      victim = createHuman({ outfit: "lady", hairStyle: "victory", skin: 0xf0cfb4, hair: 0x6a3a1e, anim: "idle" });
      thief.visible = victim.visible = false;
      root.add(thief, victim);
    }
    return [thief, victim];
  }
  const faceYaw = (fig, yaw) => { fig.rotation.set(0, Math.atan2(Math.cos(yaw), Math.sin(yaw)), 0); };

  return {
    root,
    /** The scenes' own boxes: a scoop's subject is never hidden behind itself. */
    ownsBox(box) { return own.has(box); },
    /** A happening ended: {kind, id, ok}. Keeps the scene (or the reunion) up a little while. */
    finished({ kind, job, ok }) {
      if (kind === "dog" && ok) reunion = { id: job.id, t: 6, x: job.dog.x, z: job.dog.z };
      if (kind === "tourists" && ok) arrived = { id: job.id, t: 8, group: job.group.map((f) => ({ x: f.x, z: f.z, yaw: f.yaw })) };
      if (kind === "thief") { if (thief) thief.visible = false; if (ok) thanks = { t: 6, x: job.thief.x, z: job.thief.z, vx: job.victim.x, vz: job.victim.z }; }
      if (kind === "scoop") sceneFor(job.id).linger = LINGER;
      if (kind === "rush") { onRoof.removeFromParent(); onRoof.visible = false; roofCar = null; if (ok) { delivered.visible = true; deliveredFor = LINGER; } }
    },
    /** job: the happening (or null). car: the car you're driving. */
    update(dt, t, job, { car = null, reduced = false } = {}) {
      // Owners and dogs.
      for (const o of OWNERS) {
        const fig = people.get(o.id), dog = dogs.get(o.id);
        const mine = job?.kind === "dog" && job.id === o.id, home = reunion?.id === o.id;
        fig.visible = mine || home;
        dog.visible = (mine && job.phase === "live") || home;
        if (fig.visible) {
          fig.position.set(o.x, 0, o.z);
          animateHuman(fig, t, { mode: mine && job.phase === "offer" ? "hail" : home ? "hail" : "idle" });
        }
        if (mine && job.phase === "live") {
          dog.position.x = job.dog.x;
          dog.position.z = job.dog.z;
          dog.rotation.y = -job.dog.yaw;
          animateDog(dog, t, job.dog.with ? job.dog.v : 0, dt);
          // The owner turns to watch for her.
          fig.rotation.y = Math.atan2(job.dog.x - o.x, job.dog.z - o.z);
        } else if (home) {
          dog.position.set(reunion.x, 0, reunion.z); // where she came home to, facing her owner
          dog.rotation.y = Math.atan2(-(o.z - dog.position.z), o.x - dog.position.x);
          animateDog(dog, t, 0, dt);
        }
      }
      if (reunion && (reunion.t -= dt) <= 0) reunion = null;

      // Lost tourists: waiting together to be asked, then walking your trail; a moment at the landmark after.
      const tour = job?.kind === "tourists" ? job : null;
      for (const v of TOURISTS) {
        if (!groups.has(v.id) && tour?.id !== v.id) continue;
        const figs = groupFor(v.id), mine = tour?.id === v.id, here = arrived?.id === v.id;
        figs.forEach((f, i) => {
          f.visible = mine || here;
          if (!f.visible) return;
          if (mine && tour.phase === "offer") {
            f.position.set(v.x + i * 0.8, 0, v.z);
            animateHuman(f, t + i, { mode: i === 0 ? "hail" : "idle" });
          } else {
            const g = mine ? tour.group[i] : arrived.group[i];
            f.position.set(g.x, 0, g.z);
            faceYaw(f, g.yaw);
            animateHuman(f, t + i * 0.37, { mode: mine && g.v > 0.4 ? "walk" : "idle" });
          }
        });
      }
      if (arrived && (arrived.t -= dt) <= 0) arrived = null;

      // Stop, thief.
      const chase = job?.kind === "thief" ? job : null;
      if (chase || thanks || thief) {
        const [th, vic] = thiefFigs();
        th.visible = !!chase;
        if (chase) {
          th.position.set(chase.thief.x, 0, chase.thief.z);
          faceYaw(th, chase.thief.yaw);
          animateHuman(th, t * 1.9, { mode: "walk" }); // a run: the walk, quicker
        }
        vic.visible = !!chase || !!thanks;
        if (chase) { vic.position.set(chase.victim.x, 0, chase.victim.z); animateHuman(vic, t, { mode: "hail" }); }
        else if (thanks) { vic.position.set(thanks.vx, 0, thanks.vz); animateHuman(vic, t, { mode: "idle" }); if ((thanks.t -= dt) <= 0) thanks = null; }
      }

      // The scoops: up while live, and a little while after.
      for (const id of Object.keys(builders)) {
        const live = job?.kind === "scoop" && job.id === id;
        if (!live && !scenes.has(id)) continue;
        const s = sceneFor(id);
        if (!live && s.linger > 0) s.linger -= dt;
        const on = live || s.linger > 0;
        if (s.g.visible !== on) { s.g.visible = on; s.show(on); }
        if (on) s.update(dt, t, { reduced });
      }

      // Sid's crate.
      const rush = job?.kind === "rush" ? job : null, p = rush && RUSHES.find((r) => r.id === rush.id);
      stack.visible = pickupRing.visible = !!rush && rush.phase === "offer";
      if (stack.visible) { stack.position.set(p.x + 4.6, 0, p.z + 3.4); pickupRing.position.set(p.x, 0.04, p.z); }
      dropRing.visible = !!rush && rush.phase === "live";
      const pulse = 1 + Math.sin(t * 4) * 0.06;
      pickupRing.scale.setScalar(pulse);
      dropRing.scale.setScalar(pulse);
      if (rush?.phase === "live" && car && roofCar !== car) {
        onRoof.removeFromParent();
        const roof = (car.userData.spec?.chase?.y ?? 2.9) - 1.4;
        onRoof.position.set(-0.3, roof + 0.3, 0);
        onRoof.rotation.y = Math.PI / 2;
        car.add(onRoof);
        onRoof.visible = true;
        roofCar = car;
      }
      if (deliveredFor > 0 && (deliveredFor -= dt) <= 0) delivered.visible = false;
    },
  };
}
