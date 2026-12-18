import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

// Use a fresh, muted browser. The first story launch is deliberately outside inspect mode,
// where the game starts the prologue by itself. Other starts share that browser's save.
const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const session = process.env.VIBE_TEST_SESSION || "midtown-" + process.pid;
const cmd = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], { encoding: "utf8" }).trim();
const cli = (...args) => execFileSync(cmd, ["--session", session, ...args], {
  encoding: "utf8", timeout: 120000,
  // Repeated WebGL page loads on a busy GPU can take over a minute.
  // Keep the separate gameplay readiness checks at 45 seconds.
  env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "100000", AGENT_BROWSER_ARGS: "--mute-audio", ...process.env },
});
const ev = (s) => JSON.parse(cli("eval", s).trim());
const wait = (s) => cli("wait", "--fn", s, "--timeout", "45000");
const click = (id) => cli("click", "#" + id);
const phase = (name) => wait(`document.body.dataset.phase === "${name}"`);
const key = (key) => ev(`for (const type of ["keydown","keyup"]) window.dispatchEvent(new KeyboardEvent(type, {key:"${key}"})); true`);
const start = () => ev("document.body.dataset.start");
const tracker = "document.querySelector('.story-tracker')";
const checkStory = () => {
  phase("explore");
  wait(`${tracker} && !${tracker}.hidden`);
  assert.match(ev("document.querySelector('.story-objective').textContent"), /REXA/i);
};
function ready() {
  phase("boot");
  wait("!document.getElementById('enterBtn').disabled");
  assert.equal(ev("document.getElementById('bootProblem').hidden"), true);
}
function open(start) {
  cli("open", base + "/?quality=low" + (start ? "&inspect=1&start=" + start : ""));
  ready();
  if (start) wait("!!window.__vibeInspect");
}
const settings = () => ev(`["sensSlider", "fovSlider", "muteToggle", "fxToggle", "crowdToggle", "handsToggle"].map(id => {
  const el = document.getElementById(id);
  return el.type === "checkbox" ? el.checked : Number(el.value);
})`);

try {
  open();
  assert.equal(start(), "story");
  click("prevStart");
  assert.equal(start(), "street");
  key("ArrowRight");
  key("ArrowRight");
  assert.equal(start(), "dispatch");
  click("nextStart");
  assert.equal(start(), "taxi");
  key("ArrowLeft");
  key("ArrowLeft");
  assert.equal(start(), "story");
  click("sceneBtn");
  assert.equal(ev("document.getElementById('boot').classList.contains('live')"), true);
  click("sceneBtn");
  assert.equal(ev("document.getElementById('sceneBtn').getAttribute('aria-pressed') === 'false'"), true);
  click("fieldGuideBtn");
  phase("guide");
  assert.equal(ev("document.activeElement.id"), "guideClose");
  key("ArrowRight");
  assert.equal(start(), "story", "guide doesn't switch the title selection");
  key("Escape");
  phase("boot");
  console.log("ok  title buttons, keyboard wraparound, street preview and controls");

  click("settingsBtn");
  phase("settings");
  ev(`for (const [id, value] of [["sensSlider", 1.6], ["fovSlider", 94]]) {
    const slider = document.getElementById(id);
    slider.value = value;
    slider.dispatchEvent(new Event("input", {bubbles:true}));
  } true`);
  for (const [index, id] of ["muteToggle", "fxToggle", "crowdToggle", "handsToggle"].entries()) {
    if (settings()[index + 2] !== (index < 2)) click(id);
  }
  const prefs = [1.6, 94, true, true, false, false];
  assert.deepEqual(settings(), prefs);
  click("settingsClose");
  phase("boot");
  click("enterBtn");
  checkStory();
  key("Escape");
  phase("pause");
  click("fieldGuideBtn");
  phase("guide");
  click("guideClose");
  phase("pause");
  click("settingsBtn");
  phase("settings");
  key("Escape");
  phase("pause");
  click("resumeBtn");
  checkStory();
  console.log("ok  automatic story, prologue tracker and nested pause panels");

  key("Escape");
  phase("pause");
  click("pauseTitleBtn");
  ready();
  assert.match(ev("document.getElementById('startBlurb').textContent"), /Continue.*REXA/);
  assert.deepEqual(settings(), prefs);
  assert.equal(ev("document.documentElement.classList.contains('reduced-fx')"), true);
  console.log("ok  save and leave restores story and device preferences");

  open("street");
  assert.equal(start(), "street");
  click("enterBtn");
  phase("explore");
  wait("__vibeInspect.snapshot().zone === 'street'");
  const street = ev("({story: __vibeInspect.snapshot().story.started, muted: __vibeInspect.snapshot().audio.muted, drive: __vibeInspect.drive().active, route: __vibeInspect.destination})");
  assert.deepEqual(street, { story: true, muted: true, drive: false, route: null });
  assert.equal(ev(tracker + ".hidden"), true);
  key("Escape");
  phase("pause");
  click("pauseStoryBtn");
  checkStory();
  assert.match(ev("__vibeInspect.destination.id"), /^story-/);
  console.log("ok  free roam keeps the saved plot offscreen until explicitly resumed");

  open("dispatch");
  click("enterBtn");
  phase("activity");
  assert.equal(ev("__vibeInspect.dispatch().page"), "list");
  assert.equal(ev("document.querySelectorAll('.dispatch [data-call]').length"), 3);
  cli("click", ".dispatch [data-call='fog']");
  phase("explore");
  assert.equal(ev("__vibeInspect.destination.id"), "dispatch");

  open("taxi");
  click("enterBtn");
  phase("explore");
  wait("__vibeInspect.taxi().stage === 'pickup' && __vibeInspect.navigation()?.points?.length > 1");
  assert.equal(ev("__vibeInspect.drive().car?.kind"), "checker");
  assert.equal(ev("__vibeInspect.destination.id"), "taxi-pickup");
  key("m");
  phase("activity");
  cli("fill", "#mapSearch", "Mercer");
  cli("press", "Enter");
  wait("document.activeElement.id === 'mapCard'");
  assert.equal(ev("document.getElementById('mapCardMark').disabled"), true);
  assert.match(ev("document.getElementById('mapCardHint').textContent"), /taxi light/);
  key("Escape");
  phase("explore");
  assert.equal(ev("__vibeInspect.destination.id"), "taxi-pickup");
  console.log("ok  map search previews a place without replacing the current fare");
  assert.equal(ev("__vibeInspect.dispatch().live"), false);
  assert.equal(ev("__vibeInspect.dispatch().call.id"), "fog");
  assert.equal(ev(tracker + ".hidden"), true);
  const before = ev("__vibeInspect.snapshot().commerce.life.wallet");
  ev("const p = __vibeInspect.taxi().fare.pickup; __vibeInspect.moveCar(p.cabX,p.cabZ)");
  wait("__vibeInspect.taxi().riderInCab && __vibeInspect.destination?.id === 'taxi-dropoff'");
  ev("const k = __vibeInspect.taxi().fare.kerb; __vibeInspect.moveCar(k.cabX,k.cabZ)");
  wait("__vibeInspect.taxi().fares === 1");
  assert.ok(ev("__vibeInspect.snapshot().commerce.life.wallet") > before);
  key("f");
  wait("!__vibeInspect.drive().active && !__vibeInspect.taxi().on");
  assert.equal(cli("errors").trim(), "");
  console.log("ok  Dispatch on hold, Checker quick start, route, fare, payment and exit");

  ev("__vibeInspect.storySet({ chapter: 5, step: 4, started: true }); __vibeInspect.place(-16.7,28.8,-16.7,27.3,-5.2); true");
  phase("talk");
  key("Escape");
  phase("explore");
  wait("document.getElementById('interact').textContent.includes('12:04')");
  key("e");
  phase("talk");
  cli("click", "#talkChoices button:last-child");
  wait("__vibeInspect.snapshot().story.ending === 'stay'");
  assert.equal(cli("errors").trim(), "");
  console.log("ok  closing and reopening the final conversation still allows an ending");
} finally {
  try { cli("close"); } catch { /* browser already closed */ }
}
