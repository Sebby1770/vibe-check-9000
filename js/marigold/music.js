// A quiet twelve-bar nocturne. Schedule a beat ahead, with space for the
// playable piano and a different instrumentation on the bridge.
const bars = [
    [38, 53, 57, 60, 64],
    [43, 53, 57, 59, 64],
    [36, 52, 55, 59, 62],
    [33, 49, 55, 58, 64],
    [38, 53, 57, 60, 65],
    [31, 50, 53, 59, 62],
    [36, 52, 57, 59, 64],
    [35, 50, 53, 57, 62],
    [40, 50, 56, 59, 65],
    [33, 48, 55, 59, 64],
    [34, 50, 56, 60, 65],
    [33, 49, 55, 58, 64],
];
const tune = [72, 76, 77, 74, 67, 69, 71, 67, 64, 65, 69, 73];
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
export function shipMusic(audio) {
    const out = audio.setScreening(true),
        ctx = audio.context;
    if (!ctx || !out) return { play() {}, room() {}, close() {}, tune() {}, duck() {} };
    const bus = ctx.createGain(),
        band = ctx.createGain(),
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    bus.connect(out);
    band.connect(bus);
    let bar = 0,
        next = ctx.currentTime + 0.12,
        deck = 0,
        quiet = false,
        closed = false;
    const sources = new Set();
    function play(n, delay = 0, volume = 0.085, duration = 1.4, dest = bus, type = "sine") {
        if (closed || audio.muted) return;
        const start = ctx.currentTime + delay;
        const o = ctx.createOscillator(),
            gain = ctx.createGain();
        o.type = type;
        o.frequency.value = hz(n);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        o.connect(gain).connect(dest);
        o.start(start);
        o.stop(start + duration + 0.05);
        sources.add(o);
        o.onended = () => sources.delete(o);
    }
    function schedule() {
        if (document.hidden || next > ctx.currentTime + 0.22) return;
        next = Math.max(ctx.currentTime, next);
        const d = next - ctx.currentTime,
            b = 0.71;
        const [bass, ...chord] = bars[bar];
        play(bass, d, 0.067, 2.8, band, "triangle");
        play(bass + 7, d + 2 * b, 0.038, 1.5, band);
        chord.forEach((n, i) => play(n, d + 0.033 * i, 0.026, 3.5, band));
        if (deck !== 2) {
            const lead = tune[bar];
            play(lead, d + b, 0.031, 2.7, band);
            if (bar % 3 !== 1) play(chord[2] + 12, d + 2.67 * b, 0.018, 1.3, band);
        }
        bar = (bar + 1) % bars.length;
        next += 4 * b;
    }
    const loop = setInterval(schedule, 90);
    schedule();
    const random = noise.getChannelData(0);
    for (let i = 0; i < random.length; i++) random[i] = Math.random() * 2 - 1;
    const hiss = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        level = ctx.createGain();
    hiss.buffer = noise;
    hiss.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = 1640;
    level.gain.value = 0;
    hiss.connect(filter).connect(level).connect(bus);
    hiss.start();
    function mix() {
        band.gain.setTargetAtTime(quiet ? 0.08 : deck === 0 ? 0.95 : 0.61, ctx.currentTime, 0.15);
    }
    return {
        play,
        room(index) {
            deck = index;
            mix();
        },
        duck(value) {
            quiet = value;
            mix();
        },
        tune(distance) {
            level.gain.setTargetAtTime(Math.min(1, distance / 115) * 0.058, ctx.currentTime, 0.03);
        },
        close() {
            closed = true;
            clearInterval(loop);
            bus.gain.setTargetAtTime(0, ctx.currentTime, 0.026);
            hiss.stop(ctx.currentTime + 0.14);
            for (const s of sources) s.stop(ctx.currentTime + 0.14);
            hiss.onended = () => bus.disconnect();
        },
    };
}
