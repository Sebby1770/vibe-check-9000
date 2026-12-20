import { PLAZA } from "../openworld/belmont-layout.js";
import { FLOORS, upper, floorAt } from "./pass.js";

export const lobbyLift = { x: -5.75, z: -15.84 };
export const lift = { x: 0, z: 14 };
export function towerFloor(x, z, y) {
    if (y < 15 || Math.abs(x - PLAZA.x) > 35 || Math.abs(z - PLAZA.z) > 17) return null;
    return upper.find((f) => f.id === floorAt(y));
}
export function floorBounds() {
    const boxes = [];
    for (const f of FLOORS) {
        const elevator = f.y ? lift : lobbyLift;
        boxes.push(...fixtures(f, [[elevator.x, elevator.z, 5.36, 1.82, 1.9]]));
        if (!f.y) continue;
        const [w, d] = f.id === "roof" ? [32.3, 14.3] : [31.65, 14.65];
        for (const s of [-1, 1])
            boxes.push(
                ...fixtures(f, [
                    [s * (w + 1), 0, 2, 35],
                    [0, s * (d + 1), 70, 2],
                ]),
            );
    }
    return boxes;
}
export function fixtures(f, rows) {
    return rows.map(([x, z, w, d, h = 6.9]) => ({
        minX: PLAZA.x + x - w / 2,
        maxX: PLAZA.x + x + w / 2,
        minZ: PLAZA.z + z - d / 2,
        maxZ: PLAZA.z + z + d / 2,
        minY: h < 2 ? f.y : f.y - 0.6,
        maxY: f.y + h,
    }));
}
export const towerTargets = FLOORS.flatMap((f) => {
    const pos = f.y ? lift : lobbyLift;
    const door = {
        id: "lift-" + f.id,
        type: "lift",
        x: PLAZA.x + pos.x,
        z: PLAZA.z + pos.z + (f.y ? -0.5 : 0.5),
        y: f.y,
        aimY: 1.63,
        reach: 4.1,
        prompt: "[E] ELEVATOR · STARLIGHT PASS",
    };
    if (!f.y) return [door];
    return [
        door,
        {
            id: "play-" + f.id,
            type: "tower",
            floor: f.id,
            x: PLAZA.x,
            y: f.y,
            z: PLAZA.z + f.z + { studio: 0, roof: 0.45, lanes: -0.45 }[f.id],
            aimY: f.id === "lanes" ? 1.1 : 1.55,
            reach: f.id === "lanes" ? 6.3 : 4.05,
            prompt: "[E] " + f.prompt,
        },
    ];
});
export function arrival(id) {
    const f = FLOORS.find((f) => f.id === id);
    return f.y
        ? {
              x: PLAZA.x,
              z: PLAZA.z + 10.6,
              y: f.y,
              lookX: PLAZA.x,
              lookZ: PLAZA.z + f.z,
              lookY: id === "roof" ? 3.1 : id === "studio" ? 1.85 : 1.26,
          }
        : { x: PLAZA.x + lobbyLift.x, z: PLAZA.z - 12.5, y: 0, lookX: PLAZA.x, lookZ: PLAZA.z - 7, lookY: 1.8 };
}
