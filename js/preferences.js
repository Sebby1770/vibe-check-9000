/* Device preferences never belong in a portable save. */
const KEY = "vc9k-preferences";
export function preferences(data, reduced = false) {
    const bool = (v, fallback) => typeof v === "boolean" ? v : fallback;
    const range = (v, lo, hi, fallback) => Number.isFinite(v) && v >= lo && v <= hi ? v : fallback;
    return {
        sensitivity: range(data?.sensitivity, .3, 2.4, 1),
        fov: range(data?.fov, 70, 110, 82),
        reducedFx: bool(data?.reducedFx, reduced),
        muted: bool(data?.muted, false),
        crowd: bool(data?.crowd, true),
        hands: bool(data?.hands, true),
    };
}

export function loadPreferences(reduced) {
    try { return preferences(JSON.parse(localStorage.getItem(KEY)), reduced); }
    catch { return preferences(null, reduced); }
}

export function savePreferences(settings) {
    try { localStorage.setItem(KEY, JSON.stringify(preferences(settings))); }
    catch { /* Session-only settings still work without storage. */ }
}
