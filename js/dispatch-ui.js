/* Midnight Dispatch: the operator's directory and working dial. All saved strings are looked up
   in the fixed call list before display. The saved line comes back on hold after a reload. */
import { CALLS, PHONES, DIGITS, callById, exchange, digitFor, choosing, stopFor, startDispatch, dial, chooseLine } from "./dispatch.js";
import { buildDispatchWorld } from "./dispatch-world.js";

const elapsed = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const countEndings = (log) => Object.values(log).reduce((n, entry) => n + entry.endings.length, 0);
const phoneIcon = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M4 13Q24 3 44 13L47 24H35L34 18Q24 14 14 18L13 24H1Z M16 21H20V24H28V21H32V25L39 33V40H9V33L16 25Z"/><circle cx="24" cy="32" r="5" fill="#164541"/></svg>';
const paper = (kicker, title, text) => `<span class="ds-label">${kicker}</span><h3>${title}</h3><p>${text}</p>`;
const button = (action, title, kind = "") => `<button type="button" class="ds-btn ${kind}" data-action="${action}">${title}</button>`;
const prompt = "Answer on foot with E or Use.";

function directory(log) {
  return `<div class="ds-brow"><b>Choose a line</b><span>01 — 03</span></div>
    <p>Start at the Rivoli phone. Connect three calls and decide who gets the last one.</p>
    <div class="ds-lines">${CALLS.map((job, i) => {
      const entry = log[job.id];
      return `<button type="button" data-call="${job.id}" class="ds-card">
        <span class="ds-index">0${i + 1}</span>
        <span class="ds-copy"><strong>${job.title}</strong><span>${job.teaser}</span>
          <small>${job.distance} · ${entry ? entry.endings.length + "/2 endings · Best " + entry.best : "Unplayed"}</small></span>
        <span class="ds-fee">$${job.fee}<small>+ tips</small></span>
      </button>`;
    }).join("")}</div>
    <footer><span>$10 for speed · Up to $10 for accuracy</span>
      ${countEndings(log) ? button("log", "Call book · " + countEndings(log) + "/6", "minor") : ""}</footer>`;
}

function dialBoard(call) {
  const job = callById(call.id), stop = stopFor(call);
  const text = [job.first, job.middle, job.endings[call.branch]?.line][call.stage];
  return `<div class="ds-connect">
    <div>${paper(`Phone 0${call.stage + 1} / 03 · ${stop.name}`, job.title, text)}
      <div class="ds-code" aria-label="Exchange ${exchange(call)}">${[...exchange(call)].map((l) => `<b>${l}</b>`).join("")}</div>
      <p class="ds-help">Find each letter on the dial. Tap its number or use the number keys.</p>
      <p class="ds-feedback" role="status"></p>
    </div>
    <div class="ds-phone">
      <div class="ds-dial"><div class="ds-wheel"></div><div class="ds-hub">${phoneIcon}<span>NY • 1954</span></div>
        ${Array.from({ length: 10 }, (_, i) => {
          const n = (i + 1) % 10, angle = (30 + i * 30) * Math.PI / 180;
          return `<button type="button" data-digit="${n}" style="left:${50 + 38 * Math.cos(angle)}%;top:${50 - 38 * Math.sin(angle)}%" aria-label="${n} ${n === 0 ? "Operator hint" : DIGITS[n]}">
             <b>${n}</b><small>${n === 0 ? "HELP" : DIGITS[n]}</small></button>`;
        }).join("")}
      </div>
    </div></div>
    <footer>${button("manage", "Line options", "minor")}<span>Travel clock paused · ${elapsed(call.elapsed)}</span></footer>`;
}

function decision({ call, log }) {
  const job = callById(call.id);
  return `${paper("Line connected · " + stopFor(call).name, "Who gets the call?", job.middle)}
    <div class="ds-options">${job.endings.map((end, i) => `
      <button type="button" class="ds-card" data-branch="${i}">
        <span class="ds-index">${log[job.id]?.endings.includes(i) ? "✓" : i ? "B" : "A"}</span>
        <span class="ds-copy"><strong>${end.choice}</strong>
        <small>${PHONES[end.to].name} · Bonus by ${elapsed(end.par)}</small></span>
        <span class="ds-fee">→</span></button>`).join("")}</div>
    <footer>${button("manage", "Line options", "minor")}<span>✓ Previously connected</span></footer>`;
}

function receipt(result) {
  const { call, score, reward, fee, quick, clean, newBest, fresh, par } = result;
  const job = callById(call.id), end = job.endings[call.branch];
  return `${paper(job.title + (fresh ? " · New ending" : " · Connected"), end.title, end.coda)}
    <div class="ds-receipt">
      <div><b>$${fee}</b>Line fee</div><div><b>+$${quick}</b>${elapsed(call.elapsed)} / ${elapsed(par)}</div>
      <div><b>+$${clean}</b>${call.misses} wrong</div><div><b>+$${reward}</b>Paid</div>
    </div>
    <div class="ds-brow"><b>${score} points</b><span>${newBest ? "Personal best" : "Line complete"}</span></div>
    <footer>${button("list", "Take another", "minor")}${button("close", "Back to Midtown")}</footer>`;
}

function callBook(log) {
  return `<div class="ds-brow"><b>Call book</b><span>${countEndings(log)} / 6 endings</span></div>
    ${CALLS.map((job) => `<div class="ds-entry"><strong>${job.title}</strong>
      ${job.endings.map((end, i) => log[job.id]?.endings.includes(i) ?
        `<details><summary>${end.title}</summary><p>${end.coda}</p></details>` :
        `<span>Open line · ${PHONES[end.to].name}</span>`).join("")}</div>`).join("")}
    <footer>${button("list", "Back to lines")}</footer>`;
}

export function createDispatch({ world, hud, audio, controls, driving, resumeStreet, busy, seed, read, save }) {
  const phones = buildDispatchWorld(world);
  const panel = document.createElement("dialog");
  panel.className = "dispatch";
  panel.setAttribute("aria-labelledby", "dispatchName");
  panel.innerHTML = `<header><div class="ds-mark">${phoneIcon}</div><div>
    <span>Midtown Telephone Co.</span><h2 id="dispatchName">Midnight Dispatch</h2></div>
    <button type="button" data-action="close" aria-label="Back to Midtown">×</button></header>
    <section class="ds-paper" tabindex="-1"></section>`;
  document.body.append(panel);
  const sheet = panel.querySelector(".ds-paper");

  let page = "", live = false, bell = 0, dirty = false;
  const routes = new Map(Object.values(PHONES).map((p) => [p, { id: "dispatch", name: "☎ " + p.name, x: p.x, y: 0, z: p.z }]));
  const target = () => live && read().call && !busy() ? stopFor(read().call) : null;
  const nearby = () => {
    if (busy() || driving.active || controls.sitting || controls.airborne || Math.abs(controls.floorY) > 0.5) return null;
    return phones.nearby(world.camera.position, target());
  };

  function render(next, html) {
    page = next;
    sheet.innerHTML = html;
    panel.dataset.page = next;
    if (!panel.open) {
      hud.setPhase("activity");
      panel.showModal();
    }
    panel.scrollTop = 0;
    sheet.focus({ preventScroll: true });
  }

  function flush() {
    if (dirty) save(read(), 0);
    dirty = false;
  }
  function close() {
    flush();
    panel.close();
    if (panel.contains(document.activeElement)) document.activeElement.blur();
    page = "";
    resumeStreet();
  }

  function manage() {
    flush();
    const call = read().call;
    if (!call) return render("list", directory(read().log));
    const job = callById(call.id), stop = stopFor(call);
    const how = call.stage === 0 ? "Cross 47th from the club and look for the green phone outside the Rivoli." :
      `Follow the map to the phone at ${stop.name}. ${call.stage === 2 ? "Reach it by " + elapsed(job.endings[call.branch].par) + " to earn the speed bonus." : "You’ll choose the last stop there."}`;
    render("manage", `${paper(live ? "On the line" : "On hold", job.title, how + " " + prompt)}
      <div class="ds-brow"><b>${stop.name} · ${call.stage + 1}/3</b><span>${elapsed(call.elapsed)} · ${call.misses} wrong</span></div>
      <footer>${button("release", "Drop call", "minor")}${live ? button("hold", "Put on hold", "minor") : ""}
      ${button("resume", "Resume call")}</footer>`);
  }
  function openDispatch() {
    if (panel.open || !["explore", "pause"].includes(hud.phase)) return;
    if (busy()) return hud.toast("Finish the race, dance, chase or taxi shift before taking a call.", "#ffdc94");
    manage();
  }
  function connect() {
    const call = read().call;
    if (choosing(call)) return render("choose", decision(read()));
    render("dial", dialBoard(call));
    paintCode(false);
  }

  function paintCode(miss) {
    const call = read().call;
    const word = exchange(call), next = word[call.cursor];
    sheet.querySelectorAll(".ds-code b").forEach((slot, i) => {
      slot.className = i < call.cursor ? "done" : i === call.cursor ? "next" : "";
    });
    const msg = sheet.querySelector(".ds-feedback");
    msg.textContent = miss ? `Try ${digitFor(next)} for ${next}. ${call.misses} wrong so far.` : `${call.cursor}/${word.length} connected · Next letter ${next}`;
    msg.classList.toggle("miss", miss);
  }

  function press(n) {
    if (page !== "dial") return;
    if (n === 0) {
      const call = read().call, next = exchange(call)[call.cursor];
      sheet.querySelector(".ds-feedback").textContent = `Operator · Dial ${digitFor(next)} for ${next}.`;
      audio.chime([330, 440], { dur: 0.2 });
      return;
    }
    const { record, event, result } = dial(read(), n);
    if (!event) return;
    if (event === "miss" || event === "digit") {
      // Keep automatic checkpoints current without repainting the world on every digit.
      read().call = record.call;
      dirty = true;
      paintCode(event === "miss");
      if (!hud.reducedFx) {
        sheet.querySelector(".ds-wheel").animate([{ transform: "rotate(0)" }, { transform: `rotate(${(n || 10) * 25}deg)` }, { transform: "rotate(0)" }], { duration: 380, easing: "ease-in-out" });
        sheet.querySelector(`[data-digit="${n}"]`).animate([{ background: event === "miss" ? "#ff927d" : "#96ffe3" }, { background: "#ffefc9" }], 380);
      }
      audio.chime(event === "miss" ? [182, 128] : [300 + n * 35], { type: "triangle", dur: 0.14, gap: 0.06 });
      return;
    }
    dirty = false;
    save(record, result?.reward || 0);
    if (event === "complete") {
      live = false;
      audio.chime([392, 493.88, 587.33, 783.99], { gap: 0.13, dur: 0.7 });
      render("receipt", receipt(result));
    } else {
      audio.chime([480, 620], { dur: 0.24 });
      if (event === "choose") render("choose", decision(record));
      else travel();
    }
  }

  function travel() {
    live = true;
    bell = 0;
    if (nearby()) return connect();
    close();
    hud.toast("Ringing at " + stopFor(read().call).name + " · Follow the marker", "#ffdc94");
  }

  panel.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const { action, call, branch, digit } = btn.dataset;
    if (digit != null) return press(Number(digit));
    if (call && page === "list") {
      save(startDispatch(read(), call, seed), 0);
      return travel();
    }
    if (branch != null && page === "choose") {
      save(chooseLine(read(), Number(branch)), 0);
      return travel();
    }
    switch (action) {
      case "close": close(); break;
      case "list":
      case "manage": manage(); break;
      case "resume": travel(); break;
      case "hold": live = false; close(); hud.toast("Line on hold · P to resume", "#ffdc94"); break;
      case "release":
        render("release", `${paper("Disconnect", "Drop this call?", "You’ll lose this route. Your completed calls, money and scores are safe.")}
          <footer>${button("manage", "Keep call")}${button("drop", "Drop call", "minor")}</footer>`); break;
      case "drop": live = false; save({ ...read(), call: null }, 0); manage(); break;
      case "log": render("log", callBook(read().log)); break;
    }
  });
  panel.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  panel.addEventListener("keydown", (e) => {
    if (!panel.open) return; // Some browsers restore focus a frame after the dialog closes.
    e.stopPropagation();
    if (e.key === "Escape" || (e.key.toLowerCase() === "p" && !e.metaKey && !e.ctrlKey && !e.altKey)) {
      e.preventDefault();
      if (!e.repeat) close();
    } else if (page === "dial" && /^[0-9]$/.test(e.key) && !e.repeat) press(Number(e.key));
  });
  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "p" || hud.phase !== "explore" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    openDispatch();
  });

  return {
    openDispatch,
    get active() { return live && !!read().call; },
    get target() {
      return routes.get(target()) || null;
    },
    get prompt() {
      if (!nearby()) return "";
      return target() ? "[E] ANSWER THE RINGING PHONE" : "[E] MIDNIGHT DISPATCH";
    },
    get line() {
      if (!target() || hud.phase !== "explore") return null;
      const call = read().call, job = callById(call.id);
      const hint = driving.active ? "Get out to answer the phone." : call.stage === 0 ? "Find the green phone outside the Rivoli." : "Answer the ringing phone on foot.";
      const left = call.stage === 0 ? "P · Lines" : elapsed(call.elapsed) + (call.stage === 2 ? " / " + elapsed(job.endings[call.branch].par) : "");
      return { title: `${job.title.toUpperCase()} · PHONE ${call.stage + 1}/3`, line: hint, left };
    },
    answer() {
      if (hud.phase !== "explore" || !nearby()) return false;
      if (target()) connect();
      else openDispatch();
      return true;
    },
    update(dt, t) {
      if (panel.open && hud.phase !== "activity") { flush(); panel.close(); page = ""; }
      const phone = target(), p = world.camera.position;
      phones.update(t, p, phone, hud.reducedFx);
      if (!phone || hud.phase !== "explore") return;
      const call = read().call;
      if (call.stage > 0) call.elapsed = Math.min(86400, call.elapsed + dt);
      bell -= dt;
      if (bell <= 0 && Math.hypot(p.x - phone.x, p.z - phone.z) < 24) {
        bell = 4.4;
        audio.chime([856, 1070, 856, 1070, 856, 1070], { at: phone, gap: 0.085, dur: 0.21, level: 0.045 });
      }
    },
    debug() {
      const record = read();
      return { ...record, live, page, word: record.call && exchange(record.call), target: target() };
    },
  };
}
