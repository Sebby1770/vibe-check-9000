import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "motors-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], {
    encoding: "utf8",
}).trim();
const cli = (...args) =>
    execFileSync(cmd, ["--session", session, ...args], {
        encoding: "utf8",
        timeout: 120000,
        env: { ...process.env, AGENT_BROWSER_DEFAULT_TIMEOUT: "90000", AGENT_BROWSER_ARGS: "--mute-audio" },
    });
const wait = (condition) => cli("wait", "--fn", condition, "--timeout", "90000");
const inspect = (code) => JSON.parse(cli("eval", code));
const consoleInCab = '__vibeInspect.world.city.parked.some(c=>!!c.getObjectByName("Midtown dashboard"))';

// Exercise the real WebGL geometry and Canvas textures in an isolated browser.
async function checkFleet() {
    const { VEHICLE_KINDS, buildVehicle, animateVehicle } = await import("./js/vehicles/models.js");
    const { createDashboard } = await import("./js/vehicles/dashboard.js");
    const { addNightLights } = await import("./js/vehicles/night-lights.js");
    const check = (ok, msg) => {
        if (!ok) throw Error(msg);
    };
    const dash = createDashboard(),
        stats = [],
        finishes = new Set();
    for (const k of VEHICLE_KINDS) {
        const a = buildVehicle(k, { driver: false }),
            b = buildVehicle(k, { driver: false });
        const u = a.userData;
        if (k === "bus") {
            check(u.destBoard?.parent === a.children[0], "destination board mount");
            // A plate used to overwrite this atlas entry and crop the destination
            // to the route number. The rollsign spans almost the whole sheet.
            const { uv } = u.destBoard.geometry.attributes;
            check(Math.abs(uv.getX(0) - uv.getX(1)) > 0.9, "full-width bus destination");
        }
        check(a.children[0].geometry === b.children[0].geometry, k + " geometry not shared");
        check(u.wheels.length === 4 && u.steer.length === 2, k + " wheels");
        check(u.tail !== b.userData.tail, k + " tail shared");
        check(u.tail.map && u.tail.map === b.userData.tail.map, k + " brake lens not shared");
        const rim = u.wheels[0].children[0];
        const other = b.userData.wheels[0].children[0];
        check(rim.geometry === other.geometry && rim.material.map && rim.material.map === other.material.map,
            k + " unshared wheel pressings");
        finishes.add(rim.material.map);
        if (k === "van" || k === "bus") {
            const closed = buildVehicle(k);
            check(!closed.userData.driver, k + " hidden skinned driver behind opaque glass");
        }
        check(u.spec.width > 0 && u.spec.wheelRadius > 0.3, k + " invalid spec");
        let draws = 0,
            tris = 0;
        a.traverse((obj) => {
            if (obj.isMesh) {
                draws++;
                const g = obj.geometry;
                if (g.index)
                    check(
                        g.index.array.every((i) => i < g.attributes.position.count),
                        k + " bad index",
                    );
                tris += (g.index?.count ?? g.attributes.position.count) / 3;
                for (const attr of Object.values(g.attributes))
                    check(
                        attr.array.every(Number.isFinite) && attr.count === g.attributes.position.count,
                        k + " invalid geometry",
                    );
            }
        });
        check(draws <= 14 && tris < 14500, k + " budget");
        const glow = addNightLights(a);
        check(glow.geometry === addNightLights(b).geometry, k + " lights not shared");
        const color = b.userData.tail.color.clone();
        for (let i = 0; i < 120; i++) {
            animateVehicle(a, 0.2, { steer: 0.187, braking: true });
            if (k !== "bus") {
                if (!i) dash.attach(a);
                dash.update(0.015, i * 0.21, 0.23, i < 40 ? 0.82 : 0, i < 52 ? "WSWG 1240 · SWING" : "WVTU 880 · VELVET LIVE");
                dash.root.updateMatrixWorld();
            }
        }
        check(u.tail.color.r > 3 && color.equals(b.userData.tail.color), k + " brakes");
        check(u.wheels[0].rotation.z < 0 && u.steer[0].rotation.y === -0.187, k + " steering");
        check(b.userData.wheels[0].rotation.z === 0 && b.userData.steer[0].rotation.y === 0, k + " second disturbed");
        dash.root.traverse((obj) => check(obj.matrixWorld.elements.every(Number.isFinite), k + " dashboard pose"));
        stats.push([k, draws, tris]);
    }
    check(finishes.size === 4, "four distinct wheel finishes");
    return stats;
}

try {
    cli("open", base + "/?start=taxi&quality=low&inspect=1");
    wait("!!window.__vibeInspect && !document.getElementById('enterBtn').disabled");
    cli("click", "#enterBtn");
    wait("__vibeInspect.drive().car?.kind==='checker'");
    assert.equal(inspect(consoleInCab), false);
    cli("press", "q");
    wait(consoleInCab);
    cli("press", "q");
    wait("!(" + consoleInCab + ")");
    cli("press", "q");
    wait(consoleInCab);
    cli("press", "f");
    wait("!__vibeInspect.drive().active");
    assert.equal(inspect(consoleInCab), false);
    const metrics = inspect("(" + checkFleet.toString() + ")()");
    assert.equal(metrics.length, 6);
    assert.equal(cli("errors").trim(), "");
    console.log("ok  Q and F attach and remove the cockpit, shared geometry and independent wheel and brake animations", metrics);
} finally {
    cli("close");
}
