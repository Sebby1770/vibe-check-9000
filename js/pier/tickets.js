// Save owned lamp sets, ride counts and personal bests. Never save a ride in motion.
export const themes = [
    { name: "Boardwalk", cost: 0, colors: ["#ff5348", "#ffd977", "#43edda"] },
    { name: "Cotton candy", cost: 12, colors: ["#ff5aa8", "#fff0b3", "#9b79ff"] },
    { name: "Sea glass", cost: 20, colors: ["#40ebff", "#beff77", "#4387ff"] },
    { name: "Gold rush", cost: 32, colors: ["#ff9947", "#fff5ad", "#ff622d"] },
];
const clamp = (n) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(n, 9999999) : 0);
export function normalizePier(raw) {
    const owned = themes.map((_, i) => !i || raw?.owned?.[i] === true);
    const theme = clamp(raw?.theme);
    return {
        tickets: clamp(raw?.tickets),
        wheel: clamp(raw?.wheel),
        coaster: clamp(raw?.coaster),
        orbit: clamp(raw?.orbit),
        roll: clamp(raw?.roll),
        owned,
        theme: owned[theme] ? theme : 0,
    };
}
export function award(raw, activity, score = 0) {
    const state = normalizePier(raw);
    let tickets = 0;
    if (activity === "wheel" || activity === "coaster") {
        tickets = state[activity] ? 3 : 8;
        state[activity] = clamp(state[activity] + 1);
    } else if (activity === "roll" || activity === "orbit") {
        score = clamp(score);
        tickets = Math.min(30, Math.ceil(score / (activity === "roll" ? 15 : 160)));
        state[activity] = Math.max(state[activity], score);
    }
    tickets = Math.min(tickets, 9999999 - state.tickets);
    state.tickets += tickets;
    return { state, tickets };
}
export function redeem(raw, id) {
    const state = normalizePier(raw);
    if (!Number.isInteger(id) || !themes[id]) return state;
    if (!state.owned[id]) {
        if (state.tickets < themes[id].cost) return state;
        state.tickets -= themes[id].cost;
        state.owned[id] = true;
    }
    state.theme = id;
    return state;
}
