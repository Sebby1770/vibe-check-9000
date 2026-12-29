import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cases } from "../js/marigold/cases.js";

const base = (process.env.VIBE_TEST_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const command = execFileSync("npx", ["--yes", "--package=agent-browser@0.37.1", "-c", "command -v agent-browser"], {
    encoding: "utf8",
}).trim();
const cli = (...args) =>
    execFileSync(command, ["--session", "marigold-" + process.pid, ...args], {
        encoding: "utf8",
        timeout: 135000,
        env: { AGENT_BROWSER_DEFAULT_TIMEOUT: "90000", ...process.env },
    });
// A discrete down/up pair avoids repeated toggles when the browser runner
// retries a combined press while a scene is being drawn.
const tap = key => {
    cli("keydown", key);
    cli("keyup", key);
};
const wait = (expr) => cli("wait", "--fn", expr, "--timeout", "90000");
const ev = (expr) => JSON.parse(cli("eval", expr));
const ship = "__vibeInspect.ship()",
    state = () => ev("__vibeInspect.snapshot().commerce");
function board() {
    wait("!!window.__vibeInspect && !document.querySelector('#enterBtn').disabled");
    assert.equal(ev("document.body.dataset.start"), "marigold");
    cli("click", "#enterBtn");
    wait(ship + "?.room===0 && !" + ship + ".loading && !!document.querySelector('#marigold[open] .mg-pin:not([hidden])')");
}

// Use the notebook and real controls, with no writes to game state.
async function investigate(file, complete) {
    const q = (s) => document.querySelector("#marigold " + s);
    const frame = () => new Promise(requestAnimationFrame);
    async function press(name) {
        const button = q('[data-do="' + name + '"]');
        if (!button) throw Error("Missing " + name + " on " + q(".mg-layer").innerText.slice(0, 80));
        button.click();
        await frame();
        while (window.__vibeInspect.ship()?.loading) await frame();
    }
    q('[data-cmd="journal"]').click();
    if (!q('[data-do="trunk"]').classList.contains("found")) {
        await press("case");
        await press("poster");
        await press("piano");
        for (const n of file.notes) await press("key" + "CDEFGAB".indexOf(n));
        await press("phone");
        await press("vanity");
        await press("trunk");
        for (const [i, city] of file.trip.entries()) for (let j = 0; j < city; j++) await press("dial" + i);
        await press("unpack");
    }
    if (!complete) return "checkpoint";
    await press("chart");
    await press("radio");
    const dial = q(".mg-radio input");
    dial.value = file.frequency;
    dial.dispatchEvent(new Event("input", { bubbles: true }));
    await press("receive");
    await press("safe");
    await press("numEnter");
    if (!q(".mg-feedback").textContent) throw Error("Empty combination accepted");
    for (const digit of file.code) await press("num" + digit);
    await press("numEnter");
    await press("accuse");
    await press("suspect" + ((file.who + 1) % 3));
    if (!q(".mg-feedback").textContent) throw Error("Missing witness feedback");
    await press("suspect" + file.who);
    const receipt = q("header").textContent;
    await press("close");
    return receipt;
}
try {
    cli("open", base + "/?start=marigold&inspect=1&quality=low");
    board();
    const wallet = state().life.wallet;
    const start = ev(ship + ".position[2]");
    cli("keydown", "w");
    wait(ship + ".position[2]<" + (start - 0.2));
    cli("keyup", "w");
    tap("x");
    assert.equal(ev(ship + ".photo"), true);
    tap("Escape");
    cli("click", '[data-cmd="reset"]');
    assert.equal(ev(ship + ".position[2]"), start);
    const run = (file, complete) => ev(`(${investigate.toString()})(${JSON.stringify(file)},${complete})`);
    assert.equal(run(cases[0], false), "checkpoint");
    const found = state().marigold.found;
    assert.equal(found.length, 6);
    cli("reload");
    board();
    assert.deepEqual(state().marigold.found, found);
    for (const [i, file] of cases.entries()) {
        assert.match(run(file, true), /100/);
        const current = state();
        assert.equal(current.marigold.solved, i + 1);
        assert.equal(current.life.wallet, wallet + 100 * (i + 1));
    }
    tap("Escape");
    wait("document.body.dataset.phase==='explore'");
    tap("k");
    cli("click", '[data-go="marigold"]');
    wait("__vibeInspect.snapshot().target==='marigold'");
    tap("e");
    wait(ship + "?.room===0 && !" + ship + ".loading");
    tap("n");
    wait("document.querySelectorAll('#marigold .mg-wide').length===3");
    assert.equal(ev("__vibeInspect.world.renderer.getContext().getError()"), 0);
    assert.equal(cli("errors").trim(), "");
    console.log("ok  Marigold movement, photo, all 3 mysteries, partial reload, rewards, wrong guesses, gangway and archive");
} finally {
    cli("close");
}
