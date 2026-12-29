import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { PRIZE, STAR_MAPS } from "../js/tower/pass.js";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "tower-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args], {
  encoding: "utf8", timeout: 120000,
  env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "100000", AGENT_BROWSER_ARGS: "--mute-audio", ...process.env },
});
const ev = (code) => JSON.parse(cli("eval", code).trim());
// A discrete down/up pair avoids repeated toggles when the browser runner
// retries a combined press while a scene is being drawn.
const tap = key => {
    cli("keydown", key);
    cli("keyup", key);
};
const wait = (condition) => cli("wait", "--fn", condition, "--timeout", "90000");
const snapshot = "__vibeInspect.snapshot()";
const pass = snapshot + ".commerce.starlight";
const wallet = () => ev(snapshot + ".commerce.life.wallet");
const dialog = "dialog.tower[open]";
const view = (id) => wait(`!!document.querySelector('${dialog}[data-view="${id}"]')`);
const click = (selector) => cli("click", dialog + " " + selector);
const explore = (zone) => wait(`document.body.dataset.phase === "explore" && ${snapshot}.zone === "${zone}"`);

function enter() {
  wait("!!window.__vibeInspect && !document.getElementById('enterBtn').disabled");
  assert.equal(ev("document.body.dataset.start"), "tower");
  cli("click", "#enterBtn");
  explore("lanes");
}
function use(target, panel, pose) {
  if (pose) ev(`__vibeInspect.place(${pose.join(",")}); true`);
  wait(`${snapshot}.target === "${target}"`);
  tap("e");
  view(panel);
}
function ride(zone, stamps) {
  view("pass");
  assert.equal(ev("document.querySelector('.tower-status strong').textContent"), stamps + " / 3");
  click(`[data-stop="${zone}"]`);
  explore(zone);
}
function lift(floor, y) {
  use("lift-" + floor, "pass", [65, 186, 65, 189, y]);
}
function observatory() {
  use("play-roof", "roof", [65, 172, 65, 169, 52]);
}
function show(label) {
  assert.equal(ev("document.querySelector('.tower .finale').textContent"), label);
  click(".finale");
  explore("roof");
  wait("__vibeInspect.world.tower.fireworks.active");
}

try {
  cli("open", base + "/?inspect=1&quality=low&start=tower");
  enter();
  assert.deepEqual(ev(pass), { best: 0, charts: 0, song: null, paid: false });

  // Face lane 07 at the actual lift landing. Do not move closer to trigger E.
  use("play-lanes", "bowl");
  ev(`for (const [id,value] of [["laneAim",10],["lanePower",12]]) {
    const slider = document.getElementById(id);
    slider.value = value;
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  } true`);
  // Each shot must settle in the renderer before the next roll is enabled.
  for (let frame = 1; frame <= 3; frame++) {
    click(".throw");
    wait(`document.querySelector('.tower .frames span:last-child b')?.textContent === "${frame * 10}"`);
    if (frame < 3) wait("!!document.querySelector('.tower .throw:enabled')");
  }
  assert.equal(ev(pass + ".best"), 30);
  assert.match(ev("document.querySelector('.tower output').textContent"), /Stamp earned/);
  click(".next-floor");
  ride("studio", 1);
  console.log("ok  Starlight start, three strikes and the elevator from Lucky Lanes to WBLM");

  // Walk all the way into the console. Its front edge must not hide the interaction.
  use("play-studio", "studio", [65, 176.06, 65, 175, 34]);
  click(".clear");
  click('[data-row="0"][data-step="0"]');
  assert.equal(ev("document.querySelector('.tower .publish').disabled"), true, "a beat alone is incomplete");
  click('[data-row="3"][data-step="4"]');
  click(".publish");
  wait(`!!${pass}.song`);
  assert.deepEqual(ev(pass + ".song.rows"), [1, 0, 0, 16, 0, 0]);
  assert.match(ev("document.querySelector('.tower .mix-status').textContent"), /On air/);
  click(".tower-close");
  explore("studio");
  lift("studio", 34);
  ride("roof", 2);
  console.log("ok  studio composition, broadcast and physical elevator to Starlight Gardens");

  observatory();
  const before = wallet();
  for (const [index, chart] of STAR_MAPS.entries()) {
    assert.equal(ev("document.querySelector('#towerTitle').textContent"), chart.name);
    const order = chart.path || chart.points.map((_, i) => i);
    for (const star of order) click(`[data-star="${star}"]`);
    assert.equal(ev(pass + ".charts"), index + 1);
  }
  assert.equal(ev(pass + ".paid"), false);
  assert.equal(wallet(), before, "the prize waits for the fireworks");
  show("Start fireworks");
  const completed = ev(pass);
  assert.equal(completed.paid, true);
  assert.equal(wallet(), before + PRIZE);
  console.log("ok  all three charts, including repeated stars, unlock a paid fireworks show");

  cli("reload");
  enter();
  assert.deepEqual(ev(pass), completed);
  assert.equal(wallet(), before + PRIZE);
  assert.equal(ev("document.getElementById('liftStamps').textContent"), "3 / 3");
  ev("__vibeInspect.place(50, 183.2, 50, 185, 18); true");
  wait(snapshot + ".target === 'tower-lanes0'");
  tap("e");
  wait(snapshot + ".sitting");
  tap("e");
  wait("!" + snapshot + ".sitting");
  tap("b");
  view("pass");
  click(".tower-close");
  explore("lanes");
  lift("lanes", 18);
  ride("roof", 3);
  observatory();
  show("Play encore");
  assert.equal(wallet(), before + PRIZE, "the encore must not pay twice");
  lift("roof", 52);
  ride("plaza", 3);
  assert.equal(cli("errors").trim(), "");
  console.log("ok  pass survives reload, free encore and return to the Photo Salon lobby");
} finally {
  try { cli("close"); } catch { /* browser already closed */ }
}
