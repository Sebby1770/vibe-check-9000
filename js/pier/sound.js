// The paper roll at Comet Pier. Each bar has six eighth-note slots in 3/4.
// A dot holds the current pipe open. The offbeats sit just behind the beat.
const chords = {
    F: [41, 53, 57, 60],
    C7: [48, 52, 58, 60],
    Bb: [46, 53, 58, 62],
    Dm: [38, 53, 57, 62],
    Gm: [43, 55, 58, 62],
    A7: [45, 52, 55, 61],
    G7: [43, 53, 59, 62],
};
const roll = [
    ["F", "A.CDCA"],
    ["Bb", "B..AGF"],
    ["F", "A.C.A."],
    ["C7", "G...eF"],
    ["F", "ACf.ga"],
    ["Bb", "g.f.D."],
    ["C7", "E.DCBG"],
    ["F", "A...CA"],
    ["Dm", "DfE.D."],
    ["Dm", "A..GFA"],
    ["A7", "e.A.c."],
    ["A7", "E...Ec"],
    ["Dm", "D.fEDC"],
    ["Bb", "B.D.f."],
    ["G7", "g..fED"],
    ["C7", "C...GB"],
    ["F", "A.CDCA"],
    ["Bb", "B..AGF"],
    ["F", "A.C.f."],
    ["C7", "E...gC"],
    ["F", "FAf.C."],
    ["Bb", "B.D.f."],
    ["C7", "EDC.BG"],
    ["F", "F...GA"],
    ["Bb", "B.D.B."],
    ["F", "A.C.A."],
    ["G7", "B.D.g."],
    ["C7", "E...DC"],
    ["Bb", "DfB.D."],
    ["F", "ACf.A."],
    ["C7", "G.BDEC"],
    ["F", "F...e."],
];
const notes = { F: 65, G: 67, A: 69, B: 70, C: 72, c: 73, D: 74, E: 76, e: 64, f: 77, g: 79, a: 81 };
const rate = 22050,
    beat = 60 / 138,
    tau = 2 * Math.PI;
const seconds = (slot) => beat * (Math.floor(slot / 2) + (slot % 2 ? 0.575 : 0));
const { sin, exp, min, max } = Math;
function randomNoise() {
    let state = 47;
    return () => (2 * (state = (state * 16807) % 2147483647)) / 2147483647 - 1;
}

// Render once per context. The audio clock carries the waltz through frame
// drops on the coaster. Only the three ride stems need live modulation.
function organ(ctx) {
    const frames = Math.round(rate * beat * 3 * roll.length),
        track = ctx.createBuffer(2, frames, rate);
    const left = track.getChannelData(0),
        right = track.getChannelData(1);
    const noise = randomNoise();
    // Strike a given pipe only once, then reuse the waveform across all bars.
    const pipes = new Map();
    function strike(stop, note) {
        const freq = 440 * 2 ** ((note - 69) / 12);
        const length = { bass: 0.86, reed: 0.56, flute: 2, chime: 1.5 }[stop] * beat;
        const samples = new Float32Array(Math.ceil(length * rate));
        let phase = 0;
        for (let i = 0; i < samples.length; i++) {
            const t = i / rate;
            // The pipes and bass reeds take a moment to come up to pressure.
            phase += ((tau * freq) / rate) * (1 - 0.025 * exp(-58 * t) + 0.0025 * sin(t * 31));
            const core = sin(phase);
            let wave;
            if (stop === "bass") wave = 0.83 * core + 0.48 * sin(2 * phase) + 0.19 * sin(3 * phase);
            else if (stop === "reed") wave = 0.76 * core + 0.34 * sin(3 * phase) + 0.21 * sin(4 * phase);
            else if (stop === "chime") wave = exp(-6 * t) * (core + 0.42 * sin(phase * 2.76));
            else
                wave =
                    0.69 * core + 0.25 * sin(phase * 2.006) + 0.17 * sin(3 * phase) + 0.18 * sin(phase * 0.997) + 0.025 * noise();
            samples[i] = wave * min(1, t / 0.015);
        }
        return samples;
    }
    function pipe(note, when, duration, volume, pan, stop) {
        const key = stop + note;
        if (!pipes.has(key)) pipes.set(key, strike(stop, note));
        const samples = pipes.get(key),
            start = Math.round(when * rate),
            len = Math.ceil(duration * rate);
        const l = volume * (1 - pan),
            r = volume * (1 + pan);
        for (let i = 0; i < len; i++) {
            const sample = samples[i] * min(1, (len - i) / (0.044 * rate));
            const k = (start + i) % frames;
            left[k] += sample * l;
            right[k] += sample * r;
        }
    }
    roll.forEach(([chord, bar], index) => {
        const start = index * beat * 3;
        const [bass, ...reeds] = chords[chord];
        pipe(bass, start, beat * 0.86, 0.155, 0, "bass");
        for (let j = 0; j < reeds.length; j++)
            for (let k = 1; k < 3; k++) {
                pipe(reeds[j], start + beat * k + j * 0.004, beat * (k === 1 ? 0.48 : 0.56), 0.054, -0.27 + 0.14 * j, "reed");
            }
        for (let slot = 0; slot < 6; slot++) {
            const key = bar[slot];
            if (key === ".") continue;
            let next = slot + 1;
            while (bar[next] === ".") next++;
            const n = notes[key],
                at = start + seconds(slot);
            const held = seconds(next) - seconds(slot);
            pipe(n, at, held * 0.92, 0.144, 0.108, "flute");
            if (slot === 0 || (index >= 24 && slot === 2)) pipe(n + 12, at, 0.63, 0.073, -0.32, "chime");
        }
    });
    return track;
}

const lengths = {
    wind: 3,
    steel: 2,
    chain: 1.6,
    launch: 0.36,
    flip: 0.104,
    bumper: 0.32,
    drain: 0.52,
    score: 0.33,
    win: 1.37,
    bell: 1.08,
};
function recording(ctx, id) {
    const duration = lengths[id],
        size = Math.round(duration * rate);
    const buffer = ctx.createBuffer(1, size, rate);
    const data = buffer.getChannelData(0),
        noise = randomNoise();
    let low = 0,
        high = 0;
    const chime = (frequency, t) =>
        t < 0 ? 0 : exp(-6 * t) * (0.78 * sin(tau * frequency * t) + 0.23 * sin(tau * frequency * 2.67 * t));
    for (let i = 0; i < size; i++) {
        const t = i / rate,
            n = noise();
        low += 0.032 * (n - low);
        high += 0.32 * (n - high);
        let wave = 0;
        switch (id) {
            case "wind":
                wave = (high - low) * 0.46 + low;
                break;
            case "steel": {
                const seam = t % 0.25;
                wave =
                    0.71 * low +
                    0.31 * sin(tau * 47 * t) +
                    0.253 * sin(tau * 59 * t) +
                    0.34 * exp(-62 * seam) * sin(tau * 146 * seam);
                break;
            }
            case "chain": {
                const click = t % 0.16;
                wave = exp(-59 * click) * (0.7 * high + 0.5 * sin(tau * 503 * click));
                if (click > 0.056) wave += exp(-44 * (click - 0.056)) * sin(tau * 305 * (click - 0.056)) * 0.41;
                break;
            }
            case "launch":
                wave = sin(tau * (106 * t + 543 * t * t)) * 0.47 * exp(-6 * t) + high * exp(-29 * t);
                break;
            case "flip":
                wave = exp(-48 * t) * (0.68 * sin(tau * 258 * t) + n * 0.45);
                break;
            case "bumper":
                wave = exp(-14 * t) * sin(tau * (487 * t - 346 * t * t)) * 0.53 + chime(932, t) * 0.48;
                break;
            case "drain":
                wave = exp(-5 * t) * sin(tau * (350 * t - 313 * t * t)) * 0.79;
                break;
            case "score":
                wave = chime(1046.5, t) * 0.78 + chime(1396.91, t - 0.097) * 0.54;
                break;
            case "win":
                for (const [j, hz] of [349.23, 440, 523.25, 698.46, 880, 1046.5].entries())
                    wave += chime(hz, t - 0.115 * j) * 0.48;
                break;
            case "bell":
                wave = chime(830.61, t) * 0.6 + chime(1244.5, t - 0.061) * 0.38;
                break;
        }
        data[i] = wave * min(1, t / 0.003, (duration - t) / 0.012);
    }
    return buffer;
}

const effects = { launch: 0.22, flip: 0.147, bumper: 0.168, drain: 0.177, score: 0.13, win: 0.227, bell: 0.194 };

export function createPierSound(audio) {
    let ctx = null,
        bus = null,
        music = null,
        rides = null;
    const recordings = new Map();
    const lastHit = new Map();
    let bumper = 0;
    function stop() {
        if (!bus) return;
        const old = bus;
        old.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
        for (const stem of [music, ...(rides || [])]) stem.source.stop(ctx.currentTime + 0.115);
        setTimeout(() => old.disconnect(), 160);
        bus = music = rides = null;
        lastHit.clear();
    }
    function voice(id, loop = false) {
        if (!recordings.has(id)) recordings.set(id, id === "organ" ? organ(ctx) : recording(ctx, id));
        const source = ctx.createBufferSource(),
            gain = ctx.createGain();
        source.buffer = recordings.get(id);
        source.loop = loop;
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect(bus);
        source.onended = () => {
            source.disconnect();
            gain.disconnect();
        };
        source.start();
        return { source, gain: gain.gain, level: 0 };
    }
    function set(stem, level, speed = 1) {
        if (Math.abs(stem.level - level) > 0.001) {
            stem.gain.setTargetAtTime(level, ctx.currentTime, 0.08);
            stem.level = level;
        }
        if (Math.abs((stem.speed ?? 1) - speed) > 0.008) {
            stem.source.playbackRate.setTargetAtTime(speed, ctx.currentTime, 0.04);
            stem.speed = speed;
        }
    }
    return {
        update({ zone, ride, speed = 0, paused, game }) {
            if (audio.context !== ctx) {
                stop();
                ctx = audio.context;
                recordings.clear();
            }
            if (!ctx || !audio.musicBus || ctx.state !== "running" || audio.muted || (zone !== "comet" && zone !== "palace")) {
                stop();
                return;
            }
            if (!bus) {
                bus = ctx.createGain();
                bus.connect(audio.musicBus);
                music = voice("organ", true);
            }
            const moving = ride === "coaster" && !paused;
            const rush = max(0, min(1, speed / 24));
            if (moving && !rides) rides = ["wind", "steel", "chain"].map((id) => voice(id, true));
            if (rides) {
                const [wind, steel, chain] = rides;
                set(wind, moving ? 0.4 * rush * rush : 0, 0.66 + 0.74 * rush);
                set(steel, moving ? 0.196 * rush : 0, 0.41 + 1.22 * rush);
                const climbing = Math.abs(speed - 6.25) < 0.015;
                set(chain, moving && climbing ? 0.202 : 0);
            }
            let level = zone === "palace" ? 0.44 : 0.64;
            if (game) level = 0.24;
            if (ride === "wheel") level = 0.33;
            if (moving) level = 0.31 - 0.16 * rush;
            set(music, paused ? 0 : level);
        },
        effect(type) {
            if (!bus || audio.muted || !Object.hasOwn(effects, type)) return;
            // One solenoid sound per impact even when several contacts arrive
            // on the same physics tick. Successive bumpers form a major triad.
            if (ctx.currentTime - (lastHit.get(type) ?? -1) < 0.028) return;
            lastHit.set(type, ctx.currentTime);
            const hit = voice(type);
            if (type === "bumper") hit.source.playbackRate.value = [1, 1.26, 1.5][bumper++ % 3];
            hit.gain.value = effects[type];
        },
    };
}
