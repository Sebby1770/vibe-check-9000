import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { artwork } from "../openworld/belmont-art.js";
import { PLAZA } from "../openworld/belmont-layout.js";
import { FLOORS, upper } from "./pass.js";
import { lift, lobbyLift, fixtures } from "./layout.js";
import { laneEquipment } from "./rack.js";
import { makeFireworks } from "./fireworks.js";
import * as lanes from "./lanes.js";
import * as studio from "./studio.js";
import * as roof from "./roof.js";

const rooms = {
    lanes: [lanes.buildLanes, lanes.lanesBoxes, lanes.lanesLights, lanes.lanesSeats],
    studio: [studio.buildStudio, studio.studioBoxes, studio.studioLights, studio.studioSeats],
    roof: [roof.buildRoof, roof.roofBoxes, roof.roofLights, roof.roofSeats],
};
export function towerLights() {
    return upper.flatMap((f) =>
        rooms[f.id][2].map(([x, y, z, color, intensity, distance]) => ({
            x: x + PLAZA.x,
            y: y + f.y,
            z: z + PLAZA.z,
            color,
            intensity,
            distance,
            decay: 2,
        })),
    );
}
export function towerFurniture() {
    return upper.flatMap((f) => fixtures(f, rooms[f.id][1]));
}
export const towerSeats = upper.flatMap((f) =>
    (rooms[f.id][3] || []).map(([x, z, lx, lz], i) => ({
        id: "tower-" + f.id + i,
        x: PLAZA.x + x,
        y: f.y,
        z: PLAZA.z + z,
        lookX: PLAZA.x + lx,
        lookZ: PLAZA.z + lz,
        prompt: "[E] TAKE A SEAT",
    })),
);

function elevator(root, f) {
    const group = new THREE.Group(),
        b = boxBatch();
    const { x, z } = f.y ? lift : lobbyLift;
    group.position.set(x, 0, z);
    group.rotation.y = f.y ? Math.PI : 0;
    root.add(group);
    const dark = new THREE.MeshStandardMaterial({ color: 0x183234, roughness: 0.4 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd9a253, roughness: 0.27, metalness: 0.6, emissive: 0x422611 });
    const lamp = new THREE.MeshBasicMaterial({ color: 0xffda8d });
    b.box(dark, 0, 2, 0, 5.15, 4, 1.34);
    for (const side of [-1, 1]) {
        b.box(brass, side * 0.79, 1.58, 0.68, 1.53, 3.16, 0.07);
        for (let j = 0; j < 14; j++) b.box(dark, side * (0.1 + j * 0.104), 1.58, 0.723, 0.018, 3.1, 0.02);
        for (let i = -4; i <= 4; i++) b.box(lamp, side * (0.8 + i * 0.08), 1.67, 0.746, 0.025, 1.6 - Math.abs(i) * 0.25, 0.02);
        for (const a of [1.62, 2.5]) b.box(brass, side * a, 1.94, 0.68, 0.085, 3.9, 0.15);
        for (let i = -1; i <= 1; i++) b.box(lamp, side * 2 + i * 0.135, 2, 0.695, 0.076, 1.6 - Math.abs(i) * 0.38, 0.12);
        b.box(brass, side * 2, 1, 0.7, 0.32, 0.46, 0.1);
        b.geo(lamp, new THREE.SphereGeometry(0.09, 12, 8), side * 2, 1, 0.8, 1, 1, 0.52);
    }
    for (const y of [0.12, 3.2, 3.94]) b.box(brass, 0, y, 0.72, 5.2, 0.077, 0.14);
    const map = artwork(1024, 144, (g, w, h) => {
        g.fillStyle = "#0c252c";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffdf95";
        g.textAlign = "center";
        g.font = "bold 69px Georgia";
        g.fillText("✦  " + f.number + "    E L E V A T O R    " + f.number + "  ✦", 512, 92, 968);
    });
    b.geo(new THREE.MeshBasicMaterial({ map }), new THREE.PlaneGeometry(), 0, 3.56, 0.737, 4.91, 0.66, 1);
    b.flush(group);
}

export function buildTower(scene, belmont, quality) {
    elevator(
        belmont.root,
        FLOORS.find((f) => !f.y),
    );
    const levels = new THREE.Group(),
        groups = {},
        animations = {};
    levels.name = "Belmont Plaza · upper floors";
    levels.position.set(PLAZA.x, 0, PLAZA.z);
    scene.add(levels);
    for (const f of upper) {
        const room = (groups[f.id] = new THREE.Group());
        room.name = f.title;
        room.position.y = f.y;
        room.visible = false;
        levels.add(room);
        elevator(room, f);
    }
    // Build detailed rooms only when visited. Reuse them for the entire session.
    const equipment = laneEquipment(groups.lanes);
    const fireworks = makeFireworks(groups.roof);
    return {
        levels,
        equipment,
        fireworks,
        update(zone, p, ctx) {
            for (const f of upper) {
                const room = groups[f.id];
                room.visible =
                    zone === f.id ||
                    (f.id === "roof" &&
                        Math.hypot(p.x - PLAZA.x, p.z - PLAZA.z) < 132 &&
                        p.y < 6 &&
                        !["plaza", "subway"].includes(zone));
                if (!room.visible) continue;
                if (!(f.id in animations)) animations[f.id] = rooms[f.id][0](room, quality);
                animations[f.id]?.(ctx);
            }
            if (fireworks.active) fireworks.update(ctx.dt, ctx.reduced);
        },
    };
}
