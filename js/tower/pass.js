// Three independent stamps. Save only small, portable data, never scene objects.
export const FLOORS = [
    {
        id: "roof",
        number: "R",
        y: 52,
        title: "Starlight Gardens",
        activity: "Trace three constellations at the telescope.",
        z: -6,
        prompt: "USE THE TELESCOPE",
    },
    {
        id: "studio",
        number: "09",
        y: 34,
        title: "WBLM 900",
        activity: "Make a record and put it on the air.",
        z: 0,
        prompt: "MIX A RECORD",
    },
    {
        id: "lanes",
        number: "05",
        y: 18,
        title: "Lucky Lanes",
        activity: "Knock down 12 pins in three frames.",
        z: 5,
        prompt: "BOWL · LANE 07",
    },
    { id: "plaza", number: "G", y: 0, title: "Photo Salon", activity: "See the galleries or walk out to 50th Street." },
];
export const upper = FLOORS.filter((f) => f.y);
export const floorAt = (y) => (y >= 50 ? "roof" : y >= 32 ? "studio" : y >= 16 ? "lanes" : "plaza");
export const PRIZE = 150;
export const STAR_MAPS = [
    {
        name: "The Crown",
        points: [
            [9, 55],
            [23, 70],
            [45, 78],
            [70, 68],
            [86, 42],
            [92, 20],
        ],
    },
    {
        name: "The Swan",
        points: [
            [13, 78],
            [32, 62],
            [50, 47],
            [70, 30],
            [88, 16],
            [22, 29],
            [78, 72],
        ],
        path: [0, 1, 2, 3, 4, 2, 5, 2, 6],
    },
    {
        name: "The Dipper",
        points: [
            [11, 19],
            [28, 26],
            [43, 42],
            [62, 36],
            [89, 42],
            [82, 73],
            [59, 68],
        ],
        path: [0, 1, 2, 3, 4, 5, 6, 3],
    },
];
export const tracks = ["Kick", "Snare", "Brush", "Bass", "Keys", "Bells"];
export const presets = [
    { name: "Uptown", bpm: 108, rows: [0x1111, 0x1010, 0x4444, 0x2509, 0x4244, 0x8042] },
    { name: "Night train", bpm: 128, rows: [0x4145, 0x1090, 0xaaaa, 0xa143, 0x4422, 0x1028] },
    { name: "Blue hour", bpm: 84, rows: [0x0401, 0x1010, 0x5151, 0x1141, 0x0812, 0x4104] },
];
export const activeStep = (mask, step) => !!(mask & (1 << step));
const int = (n, limit) => (Number.isInteger(n) && n >= 0 && n <= limit ? n : 0);
export function pattern(raw) {
    return { bpm: int(raw?.bpm, 160) >= 70 ? raw.bpm : 108, rows: tracks.map((_, i) => int(raw?.rows?.[i], 65535)) };
}
export function playable(song) {
    return song.rows.slice(0, 3).some(Boolean) && song.rows.slice(3).some(Boolean);
}
export function stamps(pass) {
    return { lanes: pass.best >= 12, studio: !!pass.song, roof: pass.charts === STAR_MAPS.length };
}
export function countStamps(pass) {
    return Object.values(stamps(pass)).filter(Boolean).length;
}
export function normalizePass(raw) {
    const song = pattern(raw?.song);
    const pass = { best: int(raw?.best, 30), charts: int(raw?.charts, STAR_MAPS.length), song: playable(song) ? song : null };
    return { ...pass, paid: !!raw?.paid && countStamps(pass) === 3 };
}
export function record(pass, action) {
    const next = { ...pass };
    let pay = 0;
    if (action.type === "bowl") next.best = Math.max(pass.best, int(action.score, 30));
    if (action.type === "publish") {
        const song = pattern(action.song);
        if (playable(song)) next.song = song;
    }
    if (action.type === "chart" && action.index === pass.charts && pass.charts < STAR_MAPS.length) next.charts++;
    if (action.type === "finale" && countStamps(pass) === 3 && !pass.paid) {
        next.paid = true;
        pay = PRIZE;
    }
    return { pass: next, pay };
}
export function chartStep(index, path, star) {
    const chart = STAR_MAPS[index];
    if (!chart) return { path };
    const sequence = chart.path || chart.points.map((_, i) => i);
    if (star !== sequence[path.length]) return { path, miss: true };
    const next = [...path, star];
    return { path: next, done: next.length === sequence.length };
}
