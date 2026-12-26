import * as THREE from "three";
import { courses, flags, seaLevel, mouth } from "./navigation.js";
import { boxBatch } from "../interiors/batch.js";

// Painted race marks stand on either side of a 20 m lane. The active
// number always faces the launch, even on a missed approach.
function pennant(index, stamp) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const disc = (r, color) => {
        g.fillStyle = color;
        g.beginPath();
        g.arc(128, 128, r, 0, Math.PI * 2);
        g.fill();
    };
    disc(113, stamp ? "#ffc040" : "#41ffe8");
    disc(100, "#081b29");
    disc(94, stamp ? "#ff9424" : "#1dc5ad");
    disc(90, "#0e2836");
    g.fillStyle = stamp ? "#ffda81" : "#eaffde";
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (stamp) {
        g.font = "bold 140px Georgia";
        g.fillText("★", 128, 132);
    } else {
        g.font = 'bold 134px "Oswald", sans-serif';
        g.fillText(String(index + 1), 128, 120, 141);
    }
    g.fillStyle = "white";
    g.beginPath();
    g.moveTo(104, 238);
    g.lineTo(152, 238);
    g.lineTo(128, 255);
    g.fill();
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: new THREE.Color(2.2, 1.96, 1.46), depthWrite: false }));
    s.scale.setScalar(stamp ? 2.2 : 6.4);
    return s;
}
export function createMarks(root) {
    const geometry = new THREE.CylinderGeometry(1, 1, 1, 12);
    const bands = new THREE.MeshBasicMaterial({ vertexColors: true });
    const hull = new THREE.MeshStandardMaterial({ roughness: 0.48, vertexColors: true });
    const paint = (color, k = 0) => ({ material: k ? bands : hull, tint: new THREE.Color(color).multiplyScalar(k || 1) });
    const buoy = new THREE.Group();
    const b = boxBatch();
    for (const [y, r, h, c, k] of [
        [0, 0.76, 0.46, 0x0b1620, 0],
        [0.3, 0.61, 0.34, 0xe84220, 0],
        [0.52, 0.48, 0.13, 0xfff4db, 1],
        [1.19, 0.17, 1.22, 0xc94229, 0],
        [1.31, 0.19, 0.26, 0xffffff, 1],
        [1.88, 0.25, 0.2, 0x203945, 0],
        [2.17, 0.2, 0.5, 0xff9e1c, 4],
        [2.46, 0.25, 0.08, 0xfec764, 1],
    ]) {
        b.geo(paint(c, k), geometry, 0, y, 0, r, h, r);
    }
    b.flush(buoy);
    const stamps = flags.map(([x, z], i) => {
        const mark = buoy.clone(),
            s = pennant(i, true);
        s.position.y = 4;
        mark.add(s);
        mark.position.set(x, seaLevel, z);
        root.add(mark);
        return mark;
    });
    const gates = [0, 1, 2].map((j) => {
        const gate = new THREE.Group();
        root.add(gate);
        for (const side of [-1, 1]) {
            const m = buoy.clone();
            m.position.x = 10 * side;
            gate.add(m);
            const strut = new THREE.Mesh(
                new THREE.CylinderGeometry(0.065, 0.065, 4, 6),
                new THREE.MeshBasicMaterial({ color: j ? 0xe38d45 : 0xffeb98 }),
            );
            strut.position.set(side * 10, 4.4, 0);
            gate.add(strut);
        }
        if (!j) {
            const arch = new THREE.Mesh(
                new THREE.BoxGeometry(20.12, 0.12, 0.15),
                new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 3.8, 3) }),
            );
            arch.position.y = 6.36;
            gate.add(arch);
        }
        return gate;
    });
    const numbers = new Map();
    let label;
    return (mode, race, state, t) => {
        stamps.forEach((m, i) => {
            m.visible = mode === "free" && !state.stamps[i];
            if (m.visible) {
                m.rotation.z = 0.068 * Math.sin(t * 2 + i);
                m.position.y = seaLevel + 0.09 * Math.sin(2 * t + i * 2.34);
            }
        });
        for (const [j, gate] of gates.entries()) {
            const index = (race?.next || 0) + j;
            const path = race && courses[race.index].points,
                p = path?.[index];
            gate.visible = !!p && mode === "race";
            if (!gate.visible) continue;
            const a = path[index - 1] || [mouth.x, mouth.z],
                next = path[index + 1] || p;
            gate.position.set(p[0], seaLevel, p[1]);
            gate.rotation.y = Math.atan2(a[0] - next[0], a[1] - next[1]);
            if (j === 0) {
                if (!numbers.has(index)) numbers.set(index, pennant(index, false));
                if (label !== numbers.get(index)) {
                    label?.removeFromParent();
                    label = numbers.get(index);
                    gate.add(label);
                }
                label.position.y = 7.9 + 0.17 * Math.sin(t * 2.6);
            }
        }
    };
}
