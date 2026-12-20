import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { SALON_PAY } from "../js/exhibition.js";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "exhibition-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args], {
  encoding: "utf8", timeout: 120000,
  env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "100000", AGENT_BROWSER_ARGS: "--mute-audio", ...process.env },
});
const ev = (code) => JSON.parse(cli("eval", code).trim());
const wait = (condition) => cli("wait", "--fn", condition, "--timeout", "60000");
const phase = (name) => wait(`document.body.dataset.phase === "${name}"`);
const wallet = () => ev("__vibeInspect.snapshot().commerce.life.wallet");
const show = "__vibeInspect.snapshot().commerce.exhibition";
const dialog = "dialog.exhibition[open]";
const hasDialog = () => wait(`!!document.querySelector("${dialog}")`);
const route = (zone) => wait(`__vibeInspect.destination?.id === "salon-${zone}"`);
function enter() {
  wait("!!window.__vibeInspect && !document.getElementById('enterBtn').disabled");
  assert.equal(ev("document.body.dataset.start"), "salon");
  cli("click", "#enterBtn");
  phase("explore");
  wait("__vibeInspect.snapshot().zone === 'plaza'");
}
function place(pose, zone) {
  ev(`__vibeInspect.place(${pose.join(",")}); true`);
  wait(`__vibeInspect.snapshot().zone === "${zone}"`);
}
function desk() {
  place([65, 165, 65, 168], "plaza");
  wait("__vibeInspect.snapshot().target === 'salon-desk'");
  cli("press", "e");
  hasDialog();
}
function choose(selector) {
  const target = dialog + " " + selector;
  cli("scrollintoview", target);
  cli("click", target);
  phase("explore");
}
function primary(label) {
  const selector = "footer button:first-child";
  assert.match(ev(`document.querySelector("${dialog} ${selector}").textContent`), label);
  choose(selector);
}
function ride(pose, from, station, to, hint) {
  place(pose, from);
  cli("press", "e");
  const button = '.map-ride[data-station="' + station + '"]';
  wait(`!!document.querySelector('${button}')`);
  cli("click", button);
  phase("explore");
  wait(`__vibeInspect.snapshot().zone === "${to}"`);
  assert.match(ev("document.getElementById('wayfinder').innerText"), hint);
}
const rooms = [
  ["club", [0, 7, 0, -12]],
  ["lounge", [0, -8, 0, -12, 4.4]],
  ["diner", [-27, 10, -29, -6]],
  ["records", [-33, 33, -33, 39]],
  ["florist", [-12.2, 33, -12.2, 39]],
  ["hotel", [25, 11, 25, 2]],
];

try {
  cli("open", base + "/?quality=low&inspect=1&start=salon");
  enter();
  desk();
  assert.equal(ev(`Object.keys(${show}.prints).length`), 0);
  primary(/Take assignment/);
  assert.equal(ev(`${show}.active && __vibeInspect.snapshot().commerce.expansion.camera`), true);
  ride([27.6, 157, 24, 157], "plaza", "47th", "subway", /Up to 47th Street/);

  for (const [i, [zone, pose]] of rooms.entries()) {
    route(zone);
    place(pose, zone);
    cli("press", "c");
    wait(`${show}.prints.${zone}?.startsWith("data:image/jpeg;base64,")`);
    assert.equal(ev(`Object.keys(${show}.prints).length`), i + 1, zone);
  }
  route("plaza");
  console.log("ok  Photo Salon start, desk, loan camera and automatic routing after six shots");

  cli("press", "Escape");
  phase("pause");
  cli("click", "#pauseSalonBtn");
  hasDialog();
  assert.doesNotMatch(ev("document.querySelector('.exhibition footer').textContent"), /Open exhibition/);
  primary(/Mark the Plaza/);
  route("plaza");
  ride([-16.7, 28.8, -16.7, 27.3, -5.2], "subway", "plaza", "plaza", /Enter under the canopy/);
  console.log("ok  subway directions survive the round trip between the Plaza and 47th Street");

  desk();
  const before = wallet();
  primary(/Open exhibition/);
  wait(`${show}.paid && !${show}.active`);
  assert.equal(wallet(), before + SALON_PAY);
  // Keep just one print for the comparison. The full save is too big for the CLI.
  const original = ev(`${show}.prints.diner`);
  cli("reload");
  enter();
  assert.equal(ev(`${show}.prints.diner`), original);
  assert.equal(ev(`Object.keys(${show}.prints).length`), 6);
  assert.equal(wallet(), before + SALON_PAY);
  desk();
  assert.match(ev("document.querySelector('.salon-note').textContent"), /Fee paid/);
  assert.doesNotMatch(ev("document.querySelector('.exhibition footer').textContent"), /Open exhibition/);
  console.log("ok  opening fee only at the desk, six saved prints and no repeat payment after reload");

  choose('.proofs button[aria-label="Retake photo at Dottie’s Diner"]');
  route("diner");
  assert.equal(ev(`${show}.active`), true);
  place([-27, 8, -27, -4], "diner");
  cli("press", "c");
  wait(`${show}.paid && !${show}.active`);
  assert.notEqual(ev(`${show}.prints.diner`), original);
  assert.equal(ev(`Object.keys(${show}.prints).length`), 6);
  assert.equal(wallet(), before + SALON_PAY);
  assert.equal(cli("errors").trim(), "");
  console.log("ok  a retake replaces the print and keeps the show open without another fee");
} finally {
  try { cli("close"); } catch { /* browser already closed */ }
}
