// The save only stores the case count and completed evidence. All solutions,
// physical clues and narrative are derived from the same record on every visit.
export const decks = [
    { name: "Grand Salon", items: ["case", "poster", "piano"] },
    { name: "Suite 47", items: ["phone", "vanity", "trunk"] },
    { name: "Bridge", items: ["chart", "radio", "safe"] },
];
export const labels = {
    case: "Display case",
    poster: "Gala poster",
    piano: "Grand piano",
    phone: "Telephone",
    vanity: "Vanity",
    trunk: "Travel trunk",
    chart: "Chart table",
    radio: "Wireless",
    safe: "Captain’s safe",
};
export const people = [
    ["Ruby Bell", "Pianist"],
    ["Kit West", "Purser"],
    ["Ellis Ward", "Radio officer"],
];
export const ports = ["Havana", "Oslo", "Nice", "Rio", "Rome", "Lima"];
export const cases = [
    {
        title: "The Sunburst",
        stone: "Sunburst diamond",
        time: "11:42",
        tint: "#76d8f7",
        who: 1,
        intro: "A blackout at the gala. When the lights came back, the Sunburst diamond was gone. Who moved it?",
        case: "The glass is intact. A white glove left a print in the blue sealing wax. Three parallel stripes from a uniform cuff cut across it.",
        phone: "The tailor picks up. “Ward wears two stripes. Three for the purser. Ruby borrowed my only pair of black gloves.”",
        piece: "Blue Hour",
        notes: "CEGDC",
        trip: [1, 3, 2],
        frequency: 860,
        code: "472",
        piano: "A recording hidden in the piano bench runs straight through the blackout. Ruby never missed a bar.",
        trunk: "Inside Kit’s spare uniform lies one white glove. Its partner is missing.",
        radio: "The coast station confirms that Ward was tapping out a weather bulletin at 11:42.",
        reveal: "Kit opens a damp white glove. A pipe had burst above the display. The purser rescued the diamond and locked it away before the water reached the wiring.",
    },
    {
        title: "The Velvet Switch",
        stone: "Velvet ruby",
        time: "11:51",
        tint: "#ff6578",
        who: 0,
        intro: "The charity auctioneer just held a red sugar drop to the light. Someone switched out the Velvet ruby. Who made the swap?",
        case: "A smear of red sugar glistens on the stand. A sliver of ivory is wedged beneath its brass latch.",
        phone: "“Room service. Just one order for red sugar drops tonight. The pianist said they settled her nerves.”",
        piece: "Cherry Fizz",
        notes: "EGAFDE",
        trip: [4, 0, 5],
        frequency: 1240,
        code: "635",
        piano: "A fresh chip is missing from middle C. The shape matches the sliver in the display. Red syrup sticks to the key.",
        trunk: "A roll of developed film shows Kit posing with the mayor during the auction. The clock behind them reads 11:51.",
        radio: "Ward’s signed weather log includes a report of red candies rolling under the stage after the encore.",
        reveal: "Ruby takes a bow. A fake bidder planned to walk off with the ruby on a forged cheque. She switched in a sweet and put the real stone in the captain’s safe.",
    },
    {
        title: "The Green Signal",
        stone: "Meridian emerald",
        time: "12:03",
        tint: "#6ef0ae",
        who: 2,
        intro: "A green flash lit the bridge. The Meridian emerald vanished seconds later. Who took it out of the case?",
        case: "Two short stripes are pressed into the dust. A strand of copper wire catches the light under the plinth.",
        phone: "The switchboard has a line open to the wireless room. A voice whispers, “They’ll see the right shade of green this time.”",
        piece: "Last Light",
        notes: "GDEACFG",
        trip: [5, 1, 4],
        frequency: 680,
        code: "918",
        piano: "Ruby’s score is covered in tiny green dots. They line up with the bridge windows, far above her piano.",
        trunk: "Three stripes on Kit’s jacket. In the breast pocket, a repair ticket for a broken green signal lens, issued to Ward.",
        radio: "A tug captain replies to the officer’s call sign. “Got your green light. We’ve cleared the rocks.”",
        reveal: "Ward needed green glass to signal a tug in danger. The emerald made a perfect lens. Once the tug was safe, the officer put the gem under lock and key.",
    },
];
export const digits = ["piano", "trunk", "radio"];
export const clues = decks.flatMap((d) => d.items);
const needs = { piano: "poster", trunk: "vanity", radio: "chart" };
export const deckFor = (id) => decks.findIndex((d) => d.items.includes(id));
export function fileFor(state) {
    return cases[Math.min(cases.length - 1, state.solved)];
}
export function normalizeCase(raw) {
    const solved = Number.isInteger(raw?.solved) && raw.solved >= 0 && raw.solved <= cases.length ? raw.solved : 0;
    const found = clues.filter(
        (id) => Array.isArray(raw?.found) && raw.found.includes(id) && (!needs[id] || raw.found.includes(needs[id])),
    );
    if (found.includes("safe") && found.length !== clues.length) found.pop();
    return { solved, found: solved === cases.length ? [] : found };
}
export function missing(state, id) {
    if (id === "safe") return clues.find((k) => k !== "safe" && !state.found.includes(k));
    if (needs[id] && !state.found.includes(needs[id])) return needs[id];
}
export function nextLead(state) {
    if (state.solved === cases.length) return null;
    return clues.find((k) => !state.found.includes(k)) || "accuse";
}
export function attempt(raw, id, answer) {
    const state = normalizeCase(raw),
        file = fileFor(state);
    const unchanged = { state, pay: 0 };
    if (state.solved === cases.length) return unchanged;
    if (id === "accuse") {
        if (!state.found.includes("safe") || answer !== file.who) return unchanged;
        return { state: { solved: state.solved + 1, found: [] }, pay: 100 };
    }
    if (!clues.includes(id) || missing(state, id) || state.found.includes(id)) return unchanged;
    const solutions = { piano: file.notes, trunk: file.trip.join(""), radio: file.frequency, safe: file.code };
    if (Object.hasOwn(solutions, id) && solutions[id] !== answer) return unchanged;
    return { state: { solved: state.solved, found: [...state.found, id] }, pay: 0 };
}

// A small bounding circle with axis-separated motion lets the player slide
// along furniture. Substeps prevent tunnelling through the thinner railings.
export function walk(p, dx, dz, room) {
    const [l, r, back, front] = room.bounds;
    const rad = 0.22;
    const clear = (x, z) =>
        x > l + rad &&
        x < r - rad &&
        z > back + rad &&
        z < front - rad &&
        !room.blocks.some(([x1, x2, z1, z2]) => x > x1 - rad && x < x2 + rad && z > z1 - rad && z < z2 + rad);
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.14));
    for (let i = 0; i < steps; i++) {
        if (clear(p.x + dx / steps, p.z)) p.x += dx / steps;
        if (clear(p.x, p.z + dz / steps)) p.z += dz / steps;
    }
}
