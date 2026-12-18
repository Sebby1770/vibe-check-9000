import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { digitFor, PHONES } from "../js/dispatch.js";

// Like the other browser suites this runs against the local, inspect-enabled game.
const url = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "dispatch-" + process.pid;
// Resolve the pinned CLI once. Repeating npm package resolution for every keypress is slow.
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args],
  { encoding: "utf8", timeout: 120000 });
const ev = (s) => JSON.parse(cli("eval", s).trim());
const call = () => ev("__vibeInspect.dispatch()");
const wallet = () => ev("__vibeInspect.snapshot().commerce.life.wallet");
const wait = (s) => cli("wait", "--fn", s, "--timeout", "60000");
function click(selector) {
  const target = ".dispatch " + selector;
  // A short viewport can clip the footer inside the scrollable dialog.
  // Bring it into view before asking the browser to click its centre.
  cli("scrollintoview", target);
  cli("click", target);
}
const key = (key) => ev(`document.activeElement.dispatchEvent(new KeyboardEvent("keydown", {key:"${key}", bubbles: true})); true`);
function enter() {
  wait("!!window.__vibeInspect && !document.getElementById('enterBtn').disabled");
  cli("click", "#enterBtn");
  wait("document.querySelector('.dispatch[open]')");
}
function visit(phone, touch = false) {
  const { x, z, yaw } = phone;
  ev(`__vibeInspect.place(${x + Math.sin(yaw) * 1.25}, ${z + Math.cos(yaw) * 1.25}, ${x}, ${z}); true`);
  if (touch) ev("document.getElementById('mobileInteract').click(); true");
  else key("e");
  assert.equal(call().page, "dial", "answered " + phone.name);
}
function dialRest() {
  const { word, call: c } = call();
  const digits = [...word].slice(c.cursor).map(digitFor);
  // Use a real click and then finish the word with the keyboard.
  click(`[data-digit="${digits.shift()}"]`);
  ev(`for (const key of "${digits.join("")}") document.activeElement.dispatchEvent(new KeyboardEvent("keydown", {key, bubbles: true})); true`);
}

try {
  cli("open", url + "/?inspect=1&start=dispatch&quality=low");
  enter();
  assert.equal(call().page, "list");
  const initial = wallet();
  click('[data-call="take"]');
  wait("document.getElementById('wayfinder').textContent.includes('Rivoli')");
  assert.equal(ev("__vibeInspect.destination.id"), "dispatch");
  key("e");
  assert.equal(call().page, "", "too far away to answer");
  visit(PHONES.rivoli);
  click('[data-digit="0"]');
  assert.match(ev("document.querySelector('.ds-feedback').textContent"), /Operator/);
  assert.equal(call().call.misses, 0, "operator gives a free hint");
  click('[data-digit="1"]');
  assert.equal(call().call.misses, 1);
  dialRest();
  assert.deepEqual(call().target, PHONES.rex);
  assert.equal(wallet(), initial);
  console.log("ok  first phone, keyboard and dial buttons, no early payout");

  cli("reload");
  enter();
  const held = call();
  assert.equal(held.page, "manage");
  assert.equal(held.live, false);
  assert.equal(held.call.stage, 1);
  assert.equal(held.call.misses, 1);
  click('[data-action="resume"]');
  visit(PHONES.rex, true);
  dialRest();
  assert.equal(call().page, "choose");
  click('[data-branch="1"]');
  assert.deepEqual(call().target, PHONES.hotel);
  console.log("ok  saved line resumes on hold, action button and branching choice");

  visit(PHONES.hotel);
  const quick = call().call.elapsed <= 39;
  dialRest();
  const done = call();
  assert.equal(done.page, "receipt");
  assert.deepEqual(done.log.take.endings, [1]);
  assert.equal(done.target, null);
  assert.equal(wallet(), initial + 20 + 8 + (quick ? 10 : 0));
  key("Escape");
  key("p");
  assert.equal(call().page, "list", "P opens directory");
  click('[data-action="log"]');
  assert.match(ev("document.querySelector('.ds-paper').textContent"), /A second engagement/);
  cli("reload");
  enter();
  assert.deepEqual(call().log, done.log);
  assert.equal(call().page, "list");
  assert.equal(wallet(), initial + 20 + 8 + (quick ? 10 : 0));
  console.log("ok  ending, one payout, call book and saved best on reload");
} finally {
  try { cli("close"); } catch { /* session may already be closed */ }
}
