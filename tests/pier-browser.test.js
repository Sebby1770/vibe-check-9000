import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { normalizePier, themes } from "../js/pier/tickets.js";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "pier-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args], {
  encoding: "utf8", timeout: 120000,
  env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "100000", AGENT_BROWSER_ARGS: "--mute-audio", ...process.env },
});
const ev = code => JSON.parse(cli("eval", code).trim());
const wait = condition => cli("wait", "--fn", condition, "--timeout", "90000");
const snapshot = "__vibeInspect.snapshot()";
const pier = () => ev(snapshot + ".commerce.pier");
const dialog = "dialog.comet[open]";
const view = id => wait(`!!document.querySelector('${dialog}[data-view="${id}"]')`);
const click = selector => cli("click", dialog + " " + selector);
const explore = zone => wait(`document.body.dataset.phase === "explore" && ${snapshot}.zone === "${zone}"`);
const progress = "document.querySelector('.c-trip progress')?.value";

function enter() {
  wait("!!window.__vibeInspect && !document.getElementById('enterBtn').disabled");
  assert.equal(ev("document.body.dataset.start"), "comet");
  cli("click", "#enterBtn");
  explore("comet");
}

function useStop(id, panel) {
  cli("press", "k");
  view("guide");
  click(`[data-go="${id}"]`);
  explore(panel === "ride" ? "comet" : "palace");
  // Landing positions and viewing angles must actually offer E.
  wait(`${snapshot}.target === "comet-${id}"`);
  cli("press", "e");
  view(panel);
}

try {
  cli("open", base + "/?inspect=1&quality=low&start=comet");
  enter();
  const initial = normalizePier();
  assert.deepEqual(pier(), initial);

  useStop("coaster", "ride");
  wait(progress + " > 0.015");
  click(".c-freeze");
  const paused = ev(progress);
  assert.equal(ev("document.querySelector('.c-freeze').textContent"), "Resume");
  cli("wait", "250");
  assert.equal(ev(progress), paused, "pause must stop the train");
  click(".c-freeze");
  wait(progress + " > " + paused);
  click(".c-close");
  explore("comet");
  assert.deepEqual(pier(), initial, "leaving early must not pay tickets");
  assert.equal(ev(snapshot + ".target"), "comet-coaster");
  console.log("ok  Comet Pier launch, K guide, Riptide boarding, pause, resume and early exit");

  useStop("wheel", "ride");
  wait(progress + " > 0.01");
  // Advance the live wheel through its circuit. The UI still has to observe
  // the final second of braking, disembark and award the rider's tickets.
  ev('__vibeInspect.world.pier.board("wheel").update(45, {}); true');
  view("result");
  assert.equal(pier().wheel, 1);
  assert.equal(pier().tickets, 8);
  click(".c-close");
  explore("comet");
  console.log("ok  Sky Queen finishes at the boarding platform and pays eight tickets");

  useStop("orbit", "game");
  click('[data-input="launch"]');
  click(".c-close");
  explore("palace");
  assert.equal(pier().tickets, 8, "closing an unfinished game must not pay out");

  useStop("roll", "game");
  // With the spring released immediately a centered ball rolls into the
  // outer cup. Wait for the next ball to be ready, including the settle time.
  for (let ball = 1; ball <= 9; ball++) {
    click('[data-input="launch"]');
    if (ball < 9) {
      wait(`Number(document.querySelector('.c-score output')?.textContent) === ${ball * 10}`);
      wait("document.querySelector('dialog.comet').textContent.includes('Aim left or right')");
    }
  }
  view("result");
  const finished = pier();
  assert.equal(finished.roll, 90);
  assert.equal(finished.tickets, 14);
  click(".c-prizes");
  view("prizes");
  assert.equal(ev("!!document.pointerLockElement"), false);
  click(".c-close");
  explore("palace");
  console.log("ok  Orbit launch and all nine Roll-a-Ball shots, score and tickets");

  useStop("prizes", "prizes");
  assert.equal(ev("document.querySelector('[data-light=\"2\"]').disabled"), true);
  click('[data-light="1"]');
  const saved = pier();
  assert.equal(saved.theme, 1);
  assert.equal(saved.owned[1], true);
  assert.equal(saved.tickets, finished.tickets - themes[1].cost);
  click('[data-light="0"]');
  click('[data-light="1"]');
  assert.deepEqual(pier(), saved, "reactivating owned colors is free");
  click(".c-see");
  explore("comet");

  cli("reload");
  enter();
  assert.deepEqual(pier(), saved);
  assert.equal(ev("document.getElementById('pierBalance').textContent"), saved.tickets + " tickets");
  useStop("prizes", "prizes");
  assert.equal(ev("document.querySelector('[data-light=\"1\"]').getAttribute('aria-pressed')"), "true");
  assert.equal(cli("errors").trim(), "");
  console.log("ok  affordable lights, free color changes and saved pier progress after reload");
} finally {
  try { cli("close"); } catch { /* browser already closed */ }
}
