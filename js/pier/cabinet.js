import { createOrbit } from "./orbit.js";
import { createRoll } from "./roll.js";

const keys = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", Space: "launch" };
export function cabinet(id, { panel, modal, finish, speaker, togglePause, paused }) {
    const orbit = id === "orbit";
    const directions = orbit
        ? "Use both flippers to keep the ball in play. Light all three bumpers in one game for the Orbit bonus."
        : "Line up the landing marker with a ring. Hold Launch to build power, then release. The corner rings are worth 100.";
    panel(
        "game",
        orbit ? "Orbit" : "Roll-a-Ball",
        `
        <div class="c-machine">
        <canvas width="960" height="1320" aria-label="${orbit ? "Pinball table" : "Roll-a-Ball lane"}"></canvas>
        <div class="c-pads">
        <button data-input="left" aria-label="${orbit ? "Left flipper" : "Aim left"}"><kbd>A</kbd> ◀ ${orbit ? "Flip" : "Aim"}</button>
        <button class="c-gold" data-input="launch">Launch <kbd>Space</kbd></button>
        <button data-input="right" aria-label="${orbit ? "Right flipper" : "Aim right"}">${orbit ? "Flip" : "Aim"} ▶ <kbd>D</kbd></button>
        </div></div>
        <aside><div class="c-score"><div><small>Score</small><output>0</output></div><div><small>Ball</small><strong>1</strong> / ${orbit ? 3 : 9}</div></div>
        <p class="c-hint" role="status"></p><p>${directions}</p><button class="c-freeze">Pause</button></aside>`,
    );
    const $ = (s) => modal.querySelector(s);
    const controls = (orbit ? createOrbit : createRoll)($("canvas"), {
        effect: (type) => speaker.effect(type),
        finish: (score) => finish(id, score),
        report(score, ball, hint) {
            $(".c-score output").textContent = score;
            $(".c-score strong").textContent = ball;
            $(".c-hint").textContent = hint;
        },
    });
    $(".c-freeze").onclick = togglePause;
    const held = new Map();
    function input(code, action, down) {
        const el = modal.querySelector(`[data-input="${action}"]`);
        if (!el) return;
        if (down) {
            if (paused() || held.has(code)) return;
            held.set(code, action);
        } else {
            if (!held.delete(code) || [...held.values()].includes(action)) return;
        }
        el.classList.toggle("pressed", down);
        controls.input(action, down);
    }
    for (const b of modal.querySelectorAll("[data-input]")) {
        const action = b.dataset.input;
        b.onpointerdown = (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            b.setPointerCapture(e.pointerId);
            input(e.pointerId, action, true);
        };
        b.onlostpointercapture = b.onpointerup = b.onpointercancel = (e) => input(e.pointerId, action, false);
        b.onclick = (e) => {
            if (e.detail === 0) {
                input("assist", action, true);
                input("assist", action, false);
            }
        };
        b.oncontextmenu = (e) => e.preventDefault();
    }
    return {
        id,
        tick: controls.tick,
        key(e, down) {
            const action = keys[e.code];
            if (!action || e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            if (!e.repeat) input(e.code, action, down);
        },
        release() {
            held.clear();
            controls.release();
            for (const b of modal.querySelectorAll(".pressed")) b.classList.remove("pressed");
        },
    };
}
