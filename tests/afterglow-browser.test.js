// Launch from the title screen and sample rendered frames in real Chromium.
// In particular, the tips of the moving searchlights must not spoil the
// entire bloom chain at camera angles with partial pixel coverage.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const command = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], {
    encoding: "utf8",
}).trim();
const cli = (...args) =>
    execFileSync(command, ["--session", "afterglow-" + process.pid, ...args], {
        encoding: "utf8",
        timeout: 120000,
        env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "90000", ...process.env },
    });
const ev = (expr) => JSON.parse(cli("eval", expr));
// A discrete down/up pair avoids repeated toggles when the browser runner
// retries a combined press while a scene is being drawn.
const tap = key => {
    cli("keydown", key);
    cli("keyup", key);
};
const wait = (expr) => cli("wait", "--fn", expr, "--timeout", "90000");
const view = "document.getElementById('viewfinder')";
const world = "__vibeInspect.world";

async function examine() {
    const api = window.__vibeInspect,
        w = api.world;
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 16;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const light = [];
    const frame = () => new Promise(requestAnimationFrame);
    for (const [x, z, lx, ly, lz] of [
        [-241.9, 35.7, -249, 9.9, 69],
        [-241.5, 42, -255, 10, 70],
        [-243.1, 30, -251, 11, 75],
        [-261, 45, -266, 7, 69],
        [-242.55, 35.7, -249, 9.9, 69],
    ]) {
        api.place(x, z, lx, lz);
        api.look(lx, ly, lz);
        for (let j = 0; j < 5; j++) {
            await frame();
            w.captureFrame((canvas) => ctx.drawImage(canvas, 0, 0, 24, 16));
            const data = ctx.getImageData(0, 0, 24, 16).data;
            light.push(Math.round(data.reduce((sum, v, k) => sum + (k % 4 === 3 ? 0 : v), 0) / (24 * 16 * 3)));
        }
    }
    return {
        light,
        errors: w.renderer.getContext().getError(),
        sign: w.scene.getObjectByName("Broadway • Times Square").children.length,
    };
}
try {
    cli("open", base + "/?start=broadway&inspect=1&quality=high");
    wait("!!window.__vibeInspect && !document.querySelector('#enterBtn').disabled");
    cli("click", "#enterBtn");
    wait("__vibeInspect.snapshot().zone==='timessquare'");
    const result = ev("(" + examine.toString() + ")()");
    assert.ok(result.sign > 6);
    assert.equal(result.errors, 0);
    assert.ok(Math.min(...result.light) > 12, "Dark frame in Times Square " + result.light.join(","));
    console.log("ok  Times Square launch, animated signs and 25 frames of MSAA and bloom");
    tap("x");
    wait(view + ".open");
    const elapsed = ev("__vibeInspect.snapshot().elapsed");
    const saved = ev(world + ".camera.quaternion.toArray()");
    tap("ArrowRight");
    assert.notDeepEqual(ev(world + ".camera.quaternion.toArray()"), saved);
    cli("click", '[data-stock="3"]');
    cli("click", ".vf-shape");
    cli("click", ".vf-grid");
    ev(
        "(()=>{const s=document.querySelector('#vf-blur');s.value=50;s.dispatchEvent(new Event('input',{bubbles:true}));return true})()",
    );
    assert.ok(ev(world + ".optics.uniforms.aperture.value") > 0);
    assert.equal(ev(world + ".grade.uniforms.uFilm.value"), 3);
    assert.equal(ev("__vibeInspect.snapshot().elapsed"), elapsed);
    tap("Escape");
    cli("wait", "350");
    assert.equal(ev("document.body.dataset.phase"), "explore", "Escape from photo mode resumes play");
    assert.equal(ev(world + ".grade.uniforms.uFilm.value"), 0);
    assert.equal(ev(world + ".optics.uniforms.aperture.value"), 0);
    assert.deepEqual(ev(world + ".camera.quaternion.toArray()"), saved);
    tap("Escape");
    wait("document.body.dataset.phase==='pause'");
    cli("click", "#viewfinderBtn");
    wait(view + ".open");
    for (const [w, h] of [
        [390, 844],
        [844, 390],
        [320, 568],
    ]) {
        cli("set", "viewport", String(w), String(h));
        cli("wait", "220");
        assert.equal(
            ev(
                "[...document.querySelectorAll('#viewfinder button,#viewfinder input')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})",
            ),
            true,
            "camera controls fit " + w,
        );
    }
    cli("click", ".vf-exit");
    wait("document.body.dataset.phase==='pause'");
    console.log("ok  Photo mode freezes time, changes focus and film, restores the player and fits phones");

    cli("click", "#resumeBtn");
    cli("wait", "360");
    assert.equal(ev("document.body.dataset.phase"), "explore", "Resume after photo mode");
    ev("__vibeInspect.place(-264.7,78.9,-268,78.9);true");
    wait("document.querySelector('#interact').textContent.includes('LAST EXPRESS')");
    const pos = ev(world + ".camera.position.toArray()");
    const watch = (id) => cli("click", '#royal [data-action="' + id + '"]');
    const projector = "document.querySelector('#royal progress')";
    tap("e");
    wait("!!document.querySelector('#royal[open]:not(.royal-wait)') && " + projector + ".value > .25");
    watch("play");
    const where = ev(projector + ".value");
    assert.equal(ev(projector + ".max"), 60);
    for (const name of ["Balcony", "Stalls", "Circle"]) {
        watch("seat");
        assert.ok(ev("document.querySelector('#royal [data-action=seat]').textContent").includes(name));
    }
    assert.equal(ev(projector + ".value"), where);
    watch("zoom");
    assert.equal(ev("!!document.querySelector('#royal.royal-full')"), true);
    watch("zoom");
    watch("restart");
    wait(projector + ".value > .15");
    tap("Escape");
    cli("wait", "350");
    assert.equal(ev("document.body.dataset.phase"), "explore", "Escape at the Royal");
    assert.deepEqual(ev(world + ".camera.position.toArray()"), pos);
    tap("e");
    wait("!!document.querySelector('#royal[open]:not(.royal-wait)')");
    watch("exit");
    cli("wait", "350");
    assert.equal(ev("document.body.dataset.phase"), "explore", "Exit after replay");
    assert.equal(ev(world + ".renderer.getContext().getError()"), 0);
    assert.equal(cli("errors").trim(), "");
    console.log("ok  Royal Theatre entry, reel, seat changes, pause, full screen, replay and return to the street");
} finally {
    cli("close");
}
