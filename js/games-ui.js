/* On-screen parts of the night's games: the race clock, its countdown and the cards that tell you how you did
   (a run finished, a round of Floor Fever, a record found). Plain DOM over the canvas, styled by games.css. */
import { clock } from "./runs.js";

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

export function createGamesUI() {
  const root = el("div", "games-hud");
  root.id = "gamesHud";
  const bar = el("div", "run-bar"), name = el("span", "run-name"), time = el("strong", "run-time", "0:00.00"), gate = el("span", "run-gate"), delta = el("span", "run-delta gone");
  bar.append(name, time, gate, delta);
  bar.hidden = true;
  const count = el("div", "run-count");
  count.hidden = true;
  count.setAttribute("aria-live", "assertive");
  const card = el("div", "game-card");
  card.hidden = true;
  card.setAttribute("role", "status");
  // A chase: who's after you, how far back, and how close you are to shaking him.
  const heat = el("div", "heat-bar"), heatTitle = el("strong", "heat-title", "MULDOON'S ON YOUR TAIL"), heatDist = el("span", "heat-dist"), heatMeter = el("span", "heat-meter"), heatFill = el("i");
  heatMeter.append(heatFill);
  heat.append(heatTitle, heatDist, heatMeter);
  heat.hidden = true;
  // The scoop's viewfinder: corners at the edge of what counts as "in the picture" (85% of the frame), and a label.
  const finder = el("div", "viewfinder"), finderLabel = el("span", "finder-label");
  for (const c of ["tl", "tr", "bl", "br"]) finder.append(el("i", `corner ${c}`));
  finder.append(finderLabel);
  finder.hidden = true;
  let shownFinder = "";
  // A street happening: what it is, what to do next, and the clock.
  const job = el("div", "job-bar"), jobTitle = el("strong", "job-title"), jobLeft = el("span", "job-left"), jobLine = el("span", "job-line");
  job.append(jobTitle, jobLeft, jobLine);
  job.hidden = true;
  // Night Ledger ticks: small stamps in the corner that stack and fade, so they never cover the toast line.
  const stamps = el("div", "ledger-stamps");
  stamps.setAttribute("aria-live", "polite");
  root.append(finder, bar, heat, job, count, card, stamps);
  let shownJob = "";
  // The Night Ledger: a list over the pause screen.
  const ledger = el("section", "ledger-panel");
  ledger.hidden = true;
  ledger.setAttribute("role", "dialog");
  ledger.setAttribute("aria-label", "The Night Ledger");
  const ledgerHead = el("header"), ledgerTitle = el("h3", "", "THE NIGHT LEDGER"), ledgerCount = el("span", "ledger-count"), ledgerClose = el("button", "btn-secondary", "CLOSE");
  ledgerClose.type = "button";
  ledgerHead.append(ledgerTitle, ledgerCount, ledgerClose);
  const ledgerList = el("ol", "ledger-list");
  ledger.append(ledgerHead, ledgerList, el("p", "ledger-foot", "Each one pays $10 the first time."));
  document.body.append(root, ledger);
  ledgerClose.addEventListener("click", () => { ledger.hidden = true; });
  let countTimer = 0, deltaTimer = 0, cardTimer = 0, shownTime = "", shownGate = "", shownDist = "";

  return {
    root,
    get cardOpen() { return !card.hidden; },
    runStart(course) {
      name.textContent = course.name.toUpperCase();
      time.textContent = shownTime = "0:00.00";
      gate.textContent = shownGate = `GATE 1/${course.gates.length}`;
      delta.className = "run-delta gone";
      bar.hidden = false;
    },
    /** Each frame of a run. */
    runClock(t, next, total) {
      const text = clock(t), g = `GATE ${Math.min(next + 1, total)}/${total}`;
      if (text !== shownTime) time.textContent = shownTime = text;
      if (g !== shownGate) gate.textContent = shownGate = g;
    },
    /** The count before the off: 3, 2, 1, then "GO". */
    count(text) {
      count.textContent = String(text);
      count.className = `run-count pop${text === "GO" ? " go" : ""}`;
      count.hidden = false;
      // Restart the pop.
      count.style.animation = "none"; void count.offsetWidth; count.style.animation = "";
      clearTimeout(countTimer);
      countTimer = setTimeout(() => { count.hidden = true; }, 900);
    },
    /** Seconds ahead of (negative) or behind your best at a gate; null on a first run. */
    gateDelta(d) {
      if (d == null) return;
      delta.textContent = `${d <= 0 ? "−" : "+"}${Math.abs(d).toFixed(2)}`;
      delta.className = `run-delta ${d <= 0 ? "ahead" : "behind"}`;
      clearTimeout(deltaTimer);
      deltaTimer = setTimeout(() => { delta.className += " gone"; }, 2400);
    },
    runEnd() {
      bar.hidden = true;
      count.hidden = true;
      clearTimeout(countTimer);
    },
    /** A card in the middle of the screen: {kicker, title, lines: [text | {text, cls}], color, ms}. */
    card({ kicker = "", title = "", lines = [], color = "", ms = 7000 }) {
      card.replaceChildren(el("div", "kicker", kicker), el("h3", "", title), ...lines.filter(Boolean).map((l) => (typeof l === "string" ? el("p", "", l) : el("p", l.cls, l.text))));
      card.style.setProperty("--card", color || "");
      card.hidden = false;
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
      clearTimeout(cardTimer);
      cardTimer = setTimeout(() => { card.hidden = true; }, ms);
    },
    closeCard() {
      clearTimeout(cardTimer);
      card.hidden = true;
    },
    heatStart(why) {
      heatTitle.textContent = why === "crash" ? "MULDOON SAW THAT" : "MULDOON'S ON YOUR TAIL";
      heat.hidden = false;
      shownDist = "";
    },
    /** dist in metres; shake 0–1: how far through the eight clear seconds you are. */
    heatUpdate(dist, shake, loseRange) {
      const text = dist > loseRange ? `${Math.round(dist)} M BACK · KEEP GOING` : `${Math.round(dist)} M BACK · GET ${loseRange} M CLEAR`;
      if (text !== shownDist) heatDist.textContent = shownDist = text;
      heatFill.style.width = `${Math.round(Math.max(0, Math.min(1, shake)) * 100)}%`;
    },
    heatEnd() { heat.hidden = true; },
    /** The scoop's viewfinder: {state: "in" | "aim" | "blocked" | "far", text}, or null to hide it. */
    viewfinder(info) {
      const key = info ? `${info.state}|${info.text}` : "";
      if (key === shownFinder) return;
      shownFinder = key;
      finder.hidden = !info;
      if (!info) return;
      finder.dataset.state = info.state;
      finderLabel.textContent = info.text;
    },
    /** A happening's bar: {title, line, left} (happenings.js jobLine), or null to hide it. */
    job(info) {
      if (!info) { job.hidden = true; shownJob = ""; return; }
      const key = `${info.title}|${info.line}|${info.left}`;
      if (key === shownJob) return;
      shownJob = key;
      jobTitle.textContent = info.title;
      jobLeft.textContent = info.left;
      jobLine.textContent = info.line;
      job.hidden = false;
      job.classList.toggle("under-heat", !heat.hidden);
    },
    /** A ledger line ticked: {name, reward, complete}. */
    stamp({ name, reward, complete = false }) {
      const s = el("div", "ledger-stamp");
      s.append(el("span", "kicker", complete ? "NIGHT LEDGER · EVERY LINE TICKED" : "NIGHT LEDGER"), el("strong", "", `✓ ${name}`), el("span", "pay", `+$${reward}`));
      stamps.append(s);
      setTimeout(() => s.classList.add("gone"), 4200);
      setTimeout(() => stamps.removeChild(s), 4800);
    },
    get ledgerOpen() { return !ledger.hidden; },
    closeLedger() { ledger.hidden = true; },
    /** goals: ledger.js GOALS; done: the ids ticked. */
    openLedger(goals, done) {
      ledgerCount.textContent = `${done.length} OF ${goals.length}`;
      ledgerList.replaceChildren(...goals.map((g) => {
        const li = el("li", done.includes(g.id) ? "done" : "");
        li.append(el("span", "tick", done.includes(g.id) ? "✓" : ""), el("strong", "", g.name), el("span", "hint", g.hint));
        return li;
      }));
      ledger.hidden = false;
      ledgerClose.focus();
    },
  };
}
