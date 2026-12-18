import { kerb, route } from "./heat.js";

/** Heading of a destination relative to the camera's horizontal forward vector.
 * In a Three.js camera facing -Z, +X is right. CSS positive angles turn clockwise. */
export function bearing(position, forward, target) {
    const x = target.x - position.x, z = target.z - position.z;
    const metres = Math.hypot(x, z);
    const right = forward.x * z - forward.z * x;
    const ahead = forward.x * x + forward.z * z;
    return { metres, angle: Math.atan2(right, ahead) * 180 / Math.PI };
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Cache the street graph search until the vehicle travels a few metres or the
 * goal changes. The live distances and bearings still follow the car every frame. */
export function createNavigator() {
    let previous = null, goal = null, path = [];
    return (position, forward, destination) => {
        if (!destination) return null;
        if (!previous || distance(position, previous) > 3 || distance(goal, destination) > 1) {
            previous = { x: position.x, z: position.z };
            goal = { x: destination.x, z: destination.z };
            const [x, z] = kerb(goal.x, goal.z);
            path = route(position.x, position.z, x, z).map(([x, z]) => ({ x, z }));
        }
        // In the junction, point along the outgoing street instead of back at its centre.
        const points = path.slice();
        while (points.length > 1 && distance(position, points[0]) < 7) points.shift();
        const last = points.at(-1);
        const target = distance(position, last) < 12 ? destination : points[0];
        let metres = 0, from = position, hint = "";
        for (let i = 0; i < points.length; i++) {
            const at = points[i], next = points[i + 1];
            metres += distance(from, at);
            if (next && !hint && distance(at, next) > 6) {
                const approach = { x: at.x - from.x, z: at.z - from.z };
                const turn = bearing(at, approach, next).angle;
                if (Math.abs(turn) > 35) hint = (turn < 0 ? "Left" : "Right") + " in " + Math.round(metres) + " m";
            }
            from = at;
        }
        if (metres > 15 && Math.abs(bearing(position, forward, target).angle) > 125) hint = "Turn around";
        if (metres < 12 && distance(last, destination) > 10) hint = "Continue on foot";
        return { points, target, hint, metres: metres + distance(last, destination) };
    };
}
