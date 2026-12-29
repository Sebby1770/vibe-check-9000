/* Stamp the brightwork, badges and two-tone paint into the same batches as the
   rest of the body. Nothing here moves independently of the chassis. */
import * as THREE from "three";
import { bar, loft, oval, paint, piping } from "./coachwork.js";

export function livery(s, kind, panels, { width, crown }) {
    const { chrome, shell, trim, enamel, face, decal } = panels;
    const { rear, front, wid, belt, roof, cab, wheels } = s;
    const w = wid / 2;
    const taxi = kind === "checker", patrol = kind === "police", formal = kind === "limo";
    const blade = (a, b, r, color) => trim.push(paint(bar(a, b, r), color));
    const stud = (x, y, z, sx, sy, sz, color) => trim.push(paint(oval(x, y, z, sx, sy, sz, 8), color));
    const cap = (x, h, r, height) => chrome.push(new THREE.CylinderGeometry(r, r, height, 16).translate(x, h, 0));

    // Roll the central boot lid down over the flat end cap. The same
    // samples drive its perimeter bead so the corners do not float.
    const lid = [];
    for (let j = 0; j <= 10; j++) {
        const t = 1 - j / 10, dx = t * (cab[0] - rear - 0.113);
        const top = belt + 0.062 - 0.109 * Math.max(0, 1 - dx / 0.7) ** 2;
        lid.push([rear + dx, top, w - 0.42 + 0.046 * t]);
    }
    lid.push([rear - 0.012, belt - 0.075, w - 0.423], [rear - 0.017, 0.825, w - 0.425],
        [rear - 0.018, 0.656, w - 0.436], [rear - 0.013, 0.495, w - 0.451]);
    const lidRows = lid.map(([x, y, r]) => Array.from({ length: 9 }, (_, i) => {
        const u = (i - 4) / 4;
        return [x + 0.006 * u ** 4, y - 0.028 * u ** 2, u * r];
    }));
    shell.push(loft(lidRows));
    for (const edge of [0, 8]) {
        const bead = lidRows.map((row) => row[edge]);
        chrome.push(piping(bead, 0.007, 4));
    }
    if (taxi) {
        face("checks", rear - 0.023, 0.863, 0, 0.949, 0.047, -1);
    }
    for (const side of [-1, 1]) {
        // Split rear quarter and a deeper sail panel, following the windscreen rake.
        const sail = [];
        for (let i = 0; i <= 5; i++) {
            const t = i / 5, x = THREE.MathUtils.lerp(cab[0], cab[1], t);
            const y = THREE.MathUtils.lerp(belt + 0.016, roof - 0.04, t);
            const z = side * (s.cabW * 0.5 + 0.012 - 0.098 * t + 0.029 * Math.sin(t * Math.PI));
            sail.push([[x, y, z], [x + (formal ? 0.35 : taxi ? 0.12 : 0.22) - 0.065 * t, y, z]]);
        }
        (formal || taxi ? shell : enamel).push(loft(sail, side > 0));
        chrome.push(piping(sail.map((p) => p[1]), 0.013, 4));

        const sideLine = (x, y, d = 0.011) => [x, y, side * (width(x) + d)];
        if (kind === "sedan") {
            // Ivory spear broadens into the rear quarter, then turns down in
            // front of the wheel. Keep the whole ribbon above the wheel arch.
            const path = [
                [rear + 0.14, 0.826, 0.845], [rear + 0.26, 0.79, 0.871],
                [-1.94, 0.722, 0.886], [-1.79, 0.753, 0.889], [-1.62, 0.809, 0.889],
                [-1.43, 0.812, 0.89], [-1.25, 0.753, 0.89], [-1.06, 0.625, 0.891],
                [-0.96, 0.564, 0.89], [-0.81, 0.627, 0.889], [-0.62, 0.743, 0.891],
                [-0.44, 0.811, 0.89], [-0.13, 0.85, 0.887], [0.41, 0.88, 0.884],
            ];
            const rows = path.map(([x, y, h]) => [sideLine(x, y), sideLine(x, h)]);
            enamel.push(loft(rows, side < 0));
            chrome.push(piping(rows.map((row) => row[0]), 0.014));
        }
        if (formal) {
            // Gold coach line, chrome tail crest and flush rear fender skirts.
            const arch = Array.from({ length: 13 }, (_, j) => {
                const x = wheels[1] - 0.446 * Math.cos(j * Math.PI / 12);
                const h = 0.37 + 0.456 * Math.sin(j * Math.PI / 12);
                return [sideLine(x, 0.355, -0.006), sideLine(x, h, -0.005)];
            });
            // The wheel centre stands proud, so the lower return clears its hub.
            for (const row of arch) for (const p of row) p[2] += side * 0.042;
            shell.push(loft(arch, side < 0));
            chrome.push(piping(arch.map((row) => row[1]), 0.014, 4));
            chrome.push(piping(arch.map((row) => row[0]), 0.017, 4));
            const crest = [];
            for (let i = 0; i <= 8; i++) {
                const x = rear + 0.035 + (1.65 * i) / 8;
                crest.push([x, crown(x) + 0.003, side * (width(x) - 0.116)]);
            }
            chrome.push(piping(crest, 0.019));
            blade(sideLine(-2.22, 0.878), sideLine(2.26, 0.878), 0.016, 0xffc060);
        }
        // Three recessed fender ports just ahead of the door.
        if (!patrol) for (let i = 0; i < 3; i++) {
            const x = wheels[0] - 0.26 + i * 0.121;
            const [, y, z] = sideLine(x, belt - (taxi ? 0.16 : formal ? 0.056 : 0.144));
            chrome.push(oval(x, y, z, 0.043, 0.024, 0.007, 7));
            stud(x, y, z + side * 0.006, 0.032, 0.015, 0.006, 0x17161b);
        }
        if (patrol) {
            for (const x of [-0.72, 0.61]) {
                decal(x < 0 ? "radio" : "precinct", [x - 0.183, x + 0.183].map((u) => [
                    [u, 0.508, side * (w + 0.016)], [u, 0.679, side * (w + 0.016)],
                ]), side < 0);
            }
            // The driver's searchlight is clear of the driver's forward field of view.
            if (side < 0) {
                chrome.push(bar([0.64, 1.023, -0.76], [0.56, 1.226, -0.899], 0.026));
                chrome.push(oval(0.56, 1.226, -0.899, 0.098, 0.085, 0.085));
                stud(0.635, 1.226, -0.899, 0.035, 0.071, 0.071, 0xffe8a1);
            }
        }
        // Raised hood ribs.
        const rib = [];
        for (let j = 0; j <= 7; j++) {
            const t = j / 7, x = front - 0.049 - 1.23 * t;
            const h = belt + 0.028 - 0.108 * Math.max(0, 1 - (front - x) / 0.7) ** 2;
            rib.push([x, h, side * (0.276 + 0.12 * t)]);
        }
        chrome.push(piping(rib, 0.012, 4));
        // Twin bright pipes below the bumper. A dark mouth reads at chase distance.
        const z = side * (w - 0.425);
        chrome.push(new THREE.CylinderGeometry(0.046, 0.048, 0.35, 12).rotateZ(Math.PI / 2).translate(rear, 0.219, z));
        stud(rear - 0.177, 0.219, z, 0.004, 0.039, 0.039, 0x170e12);
        chrome.push(bar([rear - 0.035, 0.612, side * 0.15], [rear - 0.033, 0.676, side * (w - 0.316)], 0.024));
    }
    const centre = (cab[1] + cab[2]) / 2;
    if (patrol) {
        cap(centre, roof + 0.107, 0.137, 0.071);
        cap(centre, roof + 0.151, 0.122, 0.021);
        // Whip aerial on the rear deck and a push rail across the radiator.
        stud(-1.712, belt + 0.052, -0.57, 0.039, 0.056, 0.039, 0x16191a);
        chrome.push(bar([-1.712, belt + 0.062, -0.57], [-2.156, 2.15, -0.57], 0.009));
        for (const z of [-0.414, 0.414]) {
            blade([front + 0.167, 0.292, z], [front + 0.167, 0.847, z], 0.065, 0x141519);
        }
        chrome.push(bar([front + 0.18, 0.735, -0.448], [front + 0.18, 0.735, 0.448], 0.034));
    }
    if (taxi || patrol) {
        const width = taxi ? 1.18 : 0.91;
        chrome.push(new THREE.BoxGeometry(0.041, 0.16, width + 0.026).translate(rear - 0.023, 0.612, 0));
        face(taxi ? "fare" : "policeRear", rear - 0.048, 0.612, 0, width, 0.137, -1);
    } else {
        face(formal ? "empire" : "comet", rear - 0.039, 0.57, 0, 0.405, 0.093, -1);
        stud(rear - 0.081, 0.773, 0, 0.009, 0.043, 0.067, formal ? 0xffbc40 : 0xc0361b);
    }
}
