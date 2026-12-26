// The race driver uses the same keyboard events as a player. It has no write access to the simulation.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { courses } from "../js/harbor/navigation.js";
const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const command = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], {
    encoding: "utf8",
}).trim();
const cli = (...args) =>
    execFileSync(command, ["--session", "harbor-" + process.pid, ...args], {
        encoding: "utf8",
        timeout: 135000,
        env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "90000", ...process.env },
    });
const ev = (expr) => JSON.parse(cli("eval", expr));
const wait = (expr) => cli("wait", "--fn", expr, "--timeout", "120000");
const click = (sel) => cli("click", sel);
const act = (name) => click(`#sail [data-act="${name}"]`);
const boat = "__vibeInspect.boat()";
const state = () => ev("__vibeInspect.snapshot().commerce");
function board() {
    wait("!!window.__vibeInspect && !document.querySelector('#enterBtn').disabled");
    assert.equal(ev("document.body.dataset.start"), "harbor");
    click("#enterBtn");
    wait(boat + "?.mode==='free' && !!document.querySelector('#sail[open]')");
}
function pilot(points) {
    const keys = new Set(),
        sail = document.getElementById("sail");
    function set(key, down) {
        if (keys.has(key) === down) return;
        if (down) keys.add(key);
        else keys.delete(key);
        sail.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key, bubbles: true }));
    }
    function steer() {
        const b = window.__vibeInspect.boat();
        if (!b?.race || b.race.done || b.paused) {
            for (const k of keys) set(k, false);
            return;
        }
        const [x, z] = points[b.race.next];
        const delta = Math.atan2(x - b.x, b.z - z) - b.yaw;
        const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
        set("w", Math.abs(angle) < 0.68);
        set("d", angle > 0.072);
        set("a", angle < -0.072);
        requestAnimationFrame(steer);
    }
    steer();
}
try {
    cli("open", base + "/?start=harbor&quality=low&inspect=1");
    board();
    const initial = state();
    cli("press", "q");
    wait(boat + ".view===1");
    act("light");
    wait(boat + ".light===1");
    act("photo");
    wait("!!document.getElementById('viewfinder').open");
    cli("press", "Escape");
    wait("!!document.querySelector('#sail[open]')");
    cli("keydown", "w");
    wait("__vibeInspect.snapshot().commerce.harbor.stamps[0]");
    cli("keyup", "w");
    assert.equal(state().pier.tickets, initial.pier.tickets + 3);
    act("menu");
    click('[data-course="0"]');
    cli("eval", `(${pilot.toString()})(${JSON.stringify(courses[0].points)})`);
    wait("!!document.querySelector('.nr-result')");
    const result = ev(boat);
    assert.equal(result.race.next, courses[0].points.length);
    assert.equal(result.race.done, true);
    assert.equal(state().harbor.best[0], Math.round(result.race.elapsed * 1000));
    assert.equal(state().pier.tickets, initial.pier.tickets + 15 + (state().harbor.best[0] <= courses[0].gold * 1000 ? 3 : 0));
    click('[data-paint="1"]');
    const won = state();
    assert.equal(won.harbor.paint, 1);
    act("tour");
    wait(boat + ".distance>12");
    assert.equal(ev(boat + ".view"), 3);
    act("view");
    wait(boat + ".view===0");
    act("take");
    wait(boat + ".mode==='free'");
    act("menu");
    act("dock");
    wait("document.body.dataset.phase==='explore'");
    cli("press", "k");
    click('[data-go="club"]');
    wait("document.body.dataset.phase==='explore'");
    cli("press", "e");
    wait(boat + "?.mode==='free'");
    assert.equal(ev("__vibeInspect.world.renderer.getContext().getError()"), 0);
    cli("reload");
    board();
    assert.deepEqual(state().harbor, won.harbor);
    assert.equal(state().pier.tickets, won.pier.tickets);
    assert.equal(cli("errors").trim(), "");
    console.log(
        "ok  Harbor stamp, helm, photo return, " + result.receipt + ", hull colour, tour, Boat Club re-entry and reload",
    );
} finally {
    cli("close");
}
