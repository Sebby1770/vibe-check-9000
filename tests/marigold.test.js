import assert from "node:assert/strict";
import {
    attempt,
    cases,
    clues,
    deckFor,
    decks,
    digits,
    fileFor,
    labels,
    missing,
    nextLead,
    normalizeCase,
    people,
    ports,
    walk,
} from "../js/marigold/cases.js";
import { normalizeCommerce } from "../js/commerce.js";
import { credit } from "../js/life.js";
import { searchMap } from "../js/map/map-search.js";
import { stops, targets } from "../js/pier/layout.js";
import { loadProgress, saveProgress, touchVisit } from "../js/progress.js";
import { readBackup, writeBackup } from "../js/save-backup.js";

const empty = { solved: 0, found: [] };
assert.equal(cases.length, 3);
assert.equal(new Set(clues).size, 9);
assert.equal(decks.length, 3);
assert.deepEqual(digits, ["piano", "trunk", "radio"]);
assert.deepEqual(normalizeCommerce().marigold, empty);
for (const solved of [-1, 4, "1", 1.5, null, Infinity]) assert.deepEqual(normalizeCase({ solved, found: "case" }), empty);
assert.equal(deckFor("missing"), -1);
for (const id of clues) {
    assert.ok(labels[id]);
    assert.ok(decks[deckFor(id)].items.includes(id));
}
assert.deepEqual(
    normalizeCase({ solved: 1, found: ["safe", "piano", "radio", "trunk", "vanity", "trunk", null, "phone", "unknown"] }),
    { solved: 1, found: ["phone", "vanity", "trunk"] },
);

// Every possible subset of saved evidence must normalize to a playable state.
// Even a known combination cannot bypass a missing item on another deck.
const locks = { piano: "poster", trunk: "vanity", radio: "chart" };
for (let mask = 0; mask < 2 ** clues.length; mask++) {
    const found = clues.filter((_, i) => mask & (1 << i));
    const state = normalizeCase({ solved: 0, found: found.slice().reverse() });
    assert.deepEqual(normalizeCase(state), state);
    for (const [lock, key] of Object.entries(locks)) {
        assert.equal(state.found.includes(lock), found.includes(lock) && found.includes(key));
        assert.equal(missing(state, lock), found.includes(key) ? undefined : key);
    }
    assert.equal(state.found.includes("safe"), found.length === clues.length);
    const firstMissing = clues.find((id) => !state.found.includes(id));
    assert.equal(nextLead(state), firstMissing ?? "accuse");
    assert.equal(missing(state, "safe"), firstMissing === "safe" ? undefined : firstMissing);
    if (missing(state, "safe")) assert.deepEqual(attempt(state, "safe", cases[0].code), { state, pay: 0 });
}

function unchanged(state, id, answer) {
    const expected = normalizeCase(state);
    assert.deepEqual(attempt(state, id, answer), { state: expected, pay: 0 }, id + " must not progress or pay");
    assert.deepEqual(normalizeCase(state), expected, "the input save must stay intact");
}

function carry(state, life) {
    const entries = new Map();
    const storage = { getItem: (key) => entries.get(key), setItem: (key, value) => entries.set(key, value) };
    const tonight = touchVisit(loadProgress(storage), "2026-12-27");
    Object.assign(tonight.night.commerce, { marigold: state, life });
    saveProgress(tonight, storage);
    const saved = loadProgress(storage);
    const imported = readBackup(writeBackup(saved)).progress;
    const tomorrow = touchVisit(imported, "2026-12-28");
    for (const visit of [saved, imported, tomorrow]) {
        assert.deepEqual(visit.night.commerce.marigold, state);
        assert.equal(visit.night.commerce.life.wallet, life.wallet);
    }
    return tomorrow.night.commerce.marigold;
}

let state = normalizeCase(),
    life = normalizeCommerce().life;
const initial = life.wallet;
for (const [index, file] of cases.entries()) {
    assert.equal(fileFor(state), file);
    assert.ok(people[file.who]);
    // Each solution is representable by the player-facing piano, three wheels, tuner and keypad.
    assert.match(file.notes, /^[A-G]+$/);
    assert.equal(file.trip.length, 3);
    assert.ok(file.trip.every((i) => Number.isInteger(i) && ports[i]));
    assert.ok(file.frequency >= 540 && file.frequency <= 1540 && file.frequency % 10 === 0);
    assert.match(file.code, /^\d{3}$/);
    const answers = { piano: file.notes, trunk: file.trip.join(""), radio: file.frequency, safe: file.code };
    const wrong = { piano: file.notes + "B", trunk: "999", radio: file.frequency + 10, safe: "000" };
    unchanged(state, "missing");
    for (const id of digits) unchanged(state, id, answers[id]);
    for (const id of clues) {
        assert.equal(nextLead(state), id);
        assert.equal(missing(state, id), undefined);
        unchanged(state, "accuse", file.who);
        if (id in wrong) unchanged(state, id, wrong[id]);
        const before = state.found.slice();
        const evidence = attempt(state, id, answers[id]);
        assert.equal(evidence.pay, 0);
        assert.deepEqual(state.found, before);
        assert.deepEqual(evidence.state, { solved: index, found: [...before, id] });
        state = evidence.state;
        unchanged(state, id, answers[id]);
        if (id === "trunk") state = carry(state, life);
    }
    assert.equal(nextLead(state), "accuse");
    for (const suspect of people.keys()) if (suspect !== file.who) unchanged(state, "accuse", suspect);
    const solved = attempt(state, "accuse", file.who);
    assert.equal(solved.pay, 100);
    assert.deepEqual(solved.state, { solved: index + 1, found: [] });
    life = credit(life, solved.pay, "Marigold · Case closed");
    state = carry(solved.state, life);
    unchanged(state, "accuse", file.who);
}
assert.equal(life.wallet, initial + 300);
assert.equal(nextLead(state), null);
assert.equal(fileFor(state), cases.at(-1));
assert.deepEqual(normalizeCase({ ...state, found: clues }), state);
for (const id of clues) unchanged(state, id);

// The map and the pier guide should put the player in reach of the same gangway.
const stop = stops.find((s) => s.id === "marigold"),
    target = targets.find((t) => t.id === "marigold");
for (const term of ["S.S. Marigold", "detective", "mystery", "midnight gala", "diamond", "caper"]) {
    const { item } = searchMap(term, { x: 0, z: 15 })[0];
    assert.deepEqual([item.id, item.x, item.z], [stop.id, stop.x, stop.z]);
}
assert.ok(Math.hypot(stop.x - target.x, stop.z - target.z) < target.reach);

// A fast diagonal approach hits a thin partition, slides along it, then clears the end.
const room = { bounds: [-4, 4, -3, 3], blocks: [[-0.03, 0.03, -2, 1]] };
const p = { x: -2, z: -1 };
walk(p, 6, 1.5, room);
assert.ok(p.x < -0.25 && p.x > -0.4 && Math.abs(p.z - 0.5) < 1e-9);
walk(p, 0, 1, room);
walk(p, 12, 0, room);
assert.ok(p.x > 3.6 && p.x < 3.78);
walk(p, 0, -11, room);
assert.ok(p.z < -2.6 && p.z > -2.78);
console.log("Marigold's three cases, all evidence subsets, locks, payouts, saves, boarding and cabin movement passed.");
