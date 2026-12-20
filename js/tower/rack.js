import * as THREE from "three";
import { aimLine, newGame } from "./bowling.js";

// The visible pins, aim guides and rolling ball occupy the actual centre lane.
export function laneEquipment(root) {
    const rackRoot = new THREE.Group();
    rackRoot.name = "Lane 07 • regulation rack";
    root.add(rackRoot);
    const std = (color, roughness = 0.29) => new THREE.MeshStandardMaterial({ color, roughness });
    const basic = (color) => new THREE.MeshBasicMaterial({ color });
    function mesh(parent, geometry, material) {
        const item = new THREE.Mesh(geometry, material);
        parent.add(item);
        return item;
    }
    const profile = [
        [0.052, 0],
        [0.099, 0.09],
        [0.105, 0.154],
        [0.093, 0.21],
        [0.043, 0.31],
        [0.041, 0.36],
        [0.048, 0.41],
        [0.063, 0.457],
        [0.052, 0.501],
        [0.03, 0.523],
        [0.001, 0.53],
    ];
    const body = new THREE.LatheGeometry(
        profile.map((a) => new THREE.Vector2(...a)),
        16,
    );
    const pin = new THREE.Group();
    mesh(pin, body, std(0xfffbeb));
    const red = basic(0xb1162c);
    for (const y of [0.33, 0.372]) mesh(pin, new THREE.CylinderGeometry(0.047, 0.046, 0.017, 16), red).position.y = y;
    const shadowGeo = new THREE.CircleGeometry(0.125, 20),
        shadowMat = new THREE.MeshBasicMaterial({ color: 0x140e17, transparent: true, opacity: 0.45, depthWrite: false });
    function shadow() {
        const disk = mesh(rackRoot, shadowGeo, shadowMat);
        disk.rotation.x = -Math.PI / 2;
        return disk;
    }
    const models = Array.from({ length: 10 }, () => {
        const pivot = new THREE.Group();
        pivot.add(pin.clone());
        rackRoot.add(pivot);
        return { pivot, disk: shadow() };
    });
    const ball = mesh(rackRoot, new THREE.SphereGeometry(0.177, 28, 18), std(0x157593, 0.15)),
        ballShadow = shadow();
    const holes = new THREE.SphereGeometry(0.021, 8, 6),
        black = basic(0x07121e);
    for (const [x, y] of [
        [-0.038, 0.04],
        [0.038, 0.04],
        [0, -0.038],
    ])
        mesh(ball, holes, black).position.set(x, y, 0.16);
    const line = new THREE.Group();
    const dot = new THREE.CircleGeometry(0.046, 12),
        teal = basic(0x0c4251),
        pink = basic(0xff462d);
    rackRoot.add(line);
    for (let i = 0; i < 36; i++) mesh(line, dot, teal).rotation.x = -Math.PI / 2;
    function paint(game, aim = 0, hook = 0) {
        const shot = game.shot;
        for (const { pivot, disk } of models) pivot.visible = disk.visible = false;
        for (const p of game.pins) {
            const { pivot, disk } = models[p.index];
            const tilt = (p.tip * Math.PI) / 2;
            pivot.visible = disk.visible = Math.abs(p.x) < 1.06 && p.z > -12.95;
            pivot.rotation.set(tilt, p.angle, 0, "YXZ");
            pivot.position.set(p.x, 0.05 + 0.104 * Math.sin(tilt), p.z);
            disk.position.set(p.x, 0.053, p.z);
        }
        ball.visible = ballShadow.visible = !game.done && (!shot || shot.ball.z > -13);
        ball.position.set(shot?.ball.x || 0, shot?.gutter ? 0.118 : 0.227, shot?.ball.z ?? 4.9);
        ball.rotation.x = (ball.position.z - 4.9) / 0.177;
        ballShadow.position.set(ball.position.x, 0.053, ball.position.z);
        line.visible = !shot && !game.done;
        if (line.visible)
            line.children.forEach((item, i) => {
                const u = (i + 1) / 36,
                    x = aimLine(aim, hook, u);
                item.position.set(x, 0.065, 4.9 - u * 15.7);
                item.material = Math.abs(x) > 0.91 ? pink : teal;
            });
    }
    function reset() {
        paint(newGame());
        ball.visible = ballShadow.visible = line.visible = false;
    }
    reset();
    return { paint, reset };
}
