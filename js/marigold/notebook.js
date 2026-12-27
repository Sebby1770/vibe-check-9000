import { people, ports, cases, labels, decks, clues, digits, fileFor, nextLead, deckFor, attempt, missing } from "./cases.js";

const control = (act, text, style = "") => `<button data-do="${act}" class="${style}">${text}</button>`;
const lead = (id, style = "mg-primary") => control(id, "Inspect " + labels[id], style);
const staff = (letters) =>
    `<div class="mg-staff">${Array.from(letters)
        .map((n) => `<i style="--note:${"CDEFGAB".indexOf(n)}"><span>${n}</span></i>`)
        .join("")}</div>`;
const GEM = `<svg viewBox="0 0 200 120" aria-hidden="true" class="mg-gem"><g stroke="currentColor" fill="none" stroke-width="1.3"><circle cx="100" cy="56" r="51"/><circle cx="100" cy="56" r="46"/><path d="M63 48H7m54 8H18m49 8H29m108-16h56m-54 8h43m-49 8h38"/></g><g fill="var(--gem)" stroke="#0b202b" stroke-width="1.5"><path d="M57 47l20-18h46l20 18-43 44z"/><path fill="#ffffff86" d="M57 47h86l-20-18-23 18-23-18z"/><path fill="#08142e44" d="M57 47h26l17 44 17-44h26l-43 44z"/><path fill="none" d="M83 47l17-18 17 18"/></g></svg>`;

export function createNotebook({ panel, read, save, sound, room, go, returnToView }) {
    const $ = (s) => panel.querySelector(s);
    let turn = 0,
        timers = [],
        active = "";
    function cancel() {
        for (const id of timers) clearTimeout(id);
        timers = [];
        sound.tune(0);
        sound.duck(false);
        active = "";
    }
    function show(id) {
        cancel();
        active = id;
        turn++;
        const state = read(),
            file = fileFor(state),
            closed = state.solved === cases.length;
        const has = (k) => state.found.includes(k);
        const known = has(id);
        const current = turn;
        const prompt = (message) => {
            if (current === turn && $(".mg-feedback")) $(".mg-feedback").textContent = message;
        };
        function sheet(kicker, title, content) {
            panel.style.setProperty("--gem", file.tint);
            panel.dataset.sheet = id;
            panel.classList.toggle("mg-detail", clues.includes(id));
            panel.innerHTML = `<section aria-labelledby="mg-heading" class="mg-page">
            <header><span>${kicker}</span><button data-do="close" aria-label="Close">×</button></header>
            <h2 id="mg-heading">${title}</h2>${content}</section>`;
            panel.hidden = false;
            panel.scrollTop = 0;
            $("header button").focus({ preventScroll: true });
        }
        function play(n, delay = 0) {
            sound.play(n, delay, 0.12, 1.6);
            sound.play(n + 12, delay, 0.044, 0.85);
        }
        function success() {
            [60, 64, 67, 72].forEach((n, i) => play(n, i * 0.081));
        }
        function saveAnswer(answer) {
            const result = attempt(state, id, answer);
            if (result.state.found.length === state.found.length) return false;
            save(result.state, 0);
            return true;
        }
        const codeSlot = (k) => `<span><small>${labels[k]}</small>${has(k) ? file.code[digits.indexOf(k)] : "?"}</span>`;
        const codeStrip = `<div class="mg-code">${digits.map(codeSlot).join("")}</div>`;
        const footer = `<div class="mg-feedback" role="status"></div>`;
        const report = () =>
            `<div class="mg-witnesses">${people.map(([name, job], i) => control("suspect" + i, `${name}<small>${job}</small>`)).join("")}</div>${footer}`;
        const next = () => {
            const k = nextLead(read());
            return `<footer>${control("close", "Look around")}${k === "accuse" ? control("accuse", "Make a deduction", "mg-primary") : k ? control(k, `Next · ${labels[k]} →`, "mg-primary") : ""}</footer>`;
        };
        function finish(value) {
            if (saveAnswer(value)) {
                success();
                show(id);
                return true;
            }
            return false;
        }
        if (id === "journal") {
            const index = state.solved + 1;
            const lines = decks
                .map(
                    (d, i) =>
                        `<div class="mg-line"><b>${d.name}</b>${d.items.map((k) => control(k, (has(k) ? "✓ " : "") + labels[k], has(k) ? "found" : "")).join("")}</div>`,
                )
                .join("");
            sheet(
                "Detective’s notebook  /  " + (closed ? "Complete" : "Case 0" + index + " of 03"),
                closed ? "Case closed" : file.title,
                closed
                    ? `${GEM}<p>All three jewels are safe. You earned $300 on the Marigold. The ship is yours to explore.</p>${cases.map((f, i) => control("archive" + i, `0${i + 1} &nbsp; ${f.title} &nbsp; ✓`, "mg-wide")).join("")}`
                    : `<p>${file.intro}</p>${lines}${codeStrip}${next()}`,
            );
        } else if (id.startsWith("archive")) {
            const f = cases[+id.slice(-1)];
            sheet("Ship’s archive", f.title, `${GEM}<p>${f.reveal}</p>${control("journal", "Back to notebook")}`);
            panel.style.setProperty("--gem", f.tint);
        } else if (id === "accuse") {
            if (!has("safe")) return show("journal");
            sheet(
                "Final deduction  /  " + file.time,
                "Who moved it?",
                `<p>${file.intro}</p>
                <div class="mg-evidence">${["case", "phone", "piano", "trunk", "radio"].map((k) => `<p><b>${labels[k]}</b> &nbsp; ${file[k]}</p>`).join("")}</div>${report()}`,
            );
        } else if (clues.includes(id)) {
            const title = labels[id],
                section = decks[deckFor(id)].name + "  /  " + file.time;
            const need = missing(state, id);
            if (need) {
                const info =
                    id === "safe"
                        ? "The captain requires all eight pieces of evidence before you open the safe."
                        : {
                              piano: "The pianist left the score on the gala poster.",
                              trunk: "The three locks need ports in the order on the vanity postcards.",
                              radio: "Look for the listening frequency on the chart.",
                          }[id];
                sheet(section, title, `<p>${info}</p>${id === "safe" ? codeStrip : ""}${lead(need)}`);
            } else if (digits.includes(id) && known) {
                sheet(
                    section,
                    title,
                    `<div class="mg-digit"><small>Safe digit</small><b>${file.code[digits.indexOf(id)]}</b></div><p>${file[id]}</p>${next()}`,
                );
            } else if (id === "piano") {
                sound.duck(true);
                const scale = "CDEFGAB",
                    notes = [60, 62, 64, 65, 67, 69, 71];
                sheet(
                    section,
                    file.piece,
                    `<p>Play the notes from the gala poster in order.</p>${staff(file.notes)}
                <div class="mg-piano">${Array.from(scale)
                    .map((n, i) => control("key" + i, n))
                    .join("")}</div>
                <footer>${control("listen", "♫ Listen")}<span class="mg-feedback" role="status">Ready</span></footer>`,
                );
                let cursor = 0;
                const key = (n) => {
                    const b = $('[data-do="key' + n + '"]');
                    b.classList.add("lit");
                    play(notes[n]);
                    timers.push(setTimeout(() => b.classList.remove("lit"), 224));
                };
                $('[data-do="listen"]').onclick = () => {
                    for (const t of timers) clearTimeout(t);
                    $(".mg-piano")
                        .querySelectorAll("button")
                        .forEach((b) => b.classList.remove("lit"));
                    Array.from(file.notes).forEach((n, i) => timers.push(setTimeout(() => key(scale.indexOf(n)), i * 395)));
                };
                $(".mg-piano").onclick = (e) => {
                    const target = e.target.closest("button");
                    if (!target) return;
                    const i = +target.dataset.do.slice(-1);
                    key(i);
                    if (file.notes[cursor] === scale[i]) {
                        $(".mg-staff").children[cursor++].classList.add("hit");
                        prompt(cursor + " / " + file.notes.length);
                        if (cursor === file.notes.length) finish(file.notes);
                    } else {
                        cursor = 0;
                        prompt("Try again from the first note.");
                        $(".mg-staff")
                            .querySelectorAll("i")
                            .forEach((n) => n.classList.remove("hit"));
                    }
                };
            } else if (id === "trunk") {
                const wheels = [0, 0, 0];
                sheet(
                    section,
                    title,
                    `<p>Set the three locks to match the postcards, earliest first.</p>
                <div class="mg-posts">${file.trip.map((p, i) => `<span>${8 + i} Nov · ${ports[p]}</span>`).join("")}</div>
                <div class="mg-locks">${wheels.map((_, i) => control("dial" + i, "Havana")).join("")}</div>
                ${footer}${control("unpack", "Open trunk", "mg-primary")}`,
                );
                $(".mg-locks").onclick = (e) => {
                    const b = e.target.closest("button");
                    if (!b) return;
                    const i = +b.dataset.do.slice(-1);
                    wheels[i] = (wheels[i] + 1) % ports.length;
                    b.textContent = ports[wheels[i]];
                    play(47 + wheels[i]);
                    prompt("");
                };
                $('[data-do="unpack"]').onclick = () => {
                    if (!finish(wheels.join(""))) prompt("Still locked. Tap a port to change it.");
                };
            } else if (id === "radio") {
                sound.duck(true);
                sheet(
                    section,
                    title,
                    `<p>Find the signal marked <strong>${file.frequency} kHz</strong> on the chart.</p>
                <div class="mg-radio"><output></output><div></div>
                <input type="range" min="540" max="1540" step="10" value="980" aria-label="Frequency in kilohertz">
                <footer>${control("minus", "− 10")}${control("plus", "+ 10")}</footer></div>
                ${footer}${control("receive", "Receive message", "mg-primary")}`,
                );
                const input = $("input");
                function tune() {
                    const gap = Math.abs(+input.value - file.frequency);
                    $("output").textContent = input.value + " kHz";
                    sound.tune(gap);
                    prompt(!gap ? "Signal locked" : gap < 60 ? "Faint signal" : "Static");
                    if (!gap) play(79);
                }
                input.oninput = tune;
                tune();
                $('[data-do="minus"]').onclick = () => {
                    input.stepDown();
                    tune();
                };
                $('[data-do="plus"]').onclick = () => {
                    input.stepUp();
                    tune();
                };
                $('[data-do="receive"]').onclick = () => {
                    if (!finish(+input.value)) prompt("Adjust the dial to " + file.frequency + " kHz.");
                };
            } else if (id === "safe" && !known) {
                sheet(
                    section,
                    title,
                    `<p>Enter the three digits in the order below.</p>${codeStrip}<div class="mg-combination"></div>
                    <div class="mg-keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "Clear", 0, "Enter"].map((k) => control("num" + k, k)).join("")}</div>${footer}`,
                );
                let entry = "";
                const refresh = () => ($(".mg-combination").textContent = entry.padEnd(3, "–").split("").join("   "));
                refresh();
                $(".mg-keypad").onclick = (e) => {
                    const b = e.target.closest("button");
                    if (!b) return;
                    const k = b.dataset.do.slice(3);
                    sound.play(44, 0, 0.08, 0.19);
                    if (k === "Clear") entry = "";
                    else if (k === "Enter") {
                        if (finish(entry)) return;
                        prompt("The dial won’t turn. Check the order.");
                        entry = "";
                    } else if (entry.length < 3) entry += k;
                    refresh();
                };
            } else {
                if (!known) saveAnswer();
                const extra = {
                    poster: `<div class="mg-poster"><small>Midnight gala · Ruby Bell</small><b>${file.piece}</b>${staff(file.notes)}</div><p>Play this phrase on the grand piano to release the hidden compartment.</p>`,
                    vanity: `<p>Three postcards propped against the mirror. Each bears a different postmark.</p><div class="mg-posts">${file.trip.map((p, i) => `<span>${ports[p]}<small>${8 + i} Nov 1954</small></span>`).join("")}</div><p>The trunk locks follow the route, earliest first.</p>`,
                    chart: `<div class="mg-poster"><small>✦ &nbsp; North River &nbsp; ✦</small><b>${file.frequency} kHz</b></div><p>A listening frequency is circled beside the captain’s initials. Tune the wireless.</p>`,
                    safe: `${GEM}<p>The ${file.stone} is here, wrapped in a chart. All that remains is to name the person who moved it.</p>`,
                };
                const briefing = id === "case" ? `<p class="mg-brief">${file.intro}</p>` : "";
                sheet(section, title, briefing + (extra[id] || `<p>${file[id]}</p>`) + next());
            }
        }
        panel.onclick = (e) => {
            if (turn !== current) return;
            const key = e.target.closest("button")?.dataset.do;
            if (key === "close" || e.target === panel) {
                returnToView();
                return;
            }
            if (!key) return;
            if (key.startsWith("suspect")) {
                const { state: updated, pay } = attempt(state, "accuse", +key.slice(-1));
                if (!pay) {
                    prompt("That account doesn’t fit. Read the witness statements again.");
                    return;
                }
                save(updated, pay);
                success();
                sheet(
                    "Case closed   /   +$100",
                    file.title,
                    `${GEM}<p>${file.reveal}</p>${control("journal", updated.solved === cases.length ? "View the archive" : "Next case →", "mg-primary")}`,
                );
            } else if (clues.includes(key) && deckFor(key) !== room()) go(deckFor(key), key);
            else if (clues.includes(key) || ["journal", "accuse"].includes(key) || key.startsWith("archive")) show(key);
        };
    }
    return {
        show,
        cancel,
        get active() {
            return active;
        },
    };
}
