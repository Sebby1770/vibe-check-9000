/* WBLM house sextet. The transport reads the edited masks at each new step.
   Playback and the four-bar WAV use the same voices, score and swing timing. */
import { activeStep, pattern } from "./pass.js";

const rate = 44100,
    tau = 2 * Math.PI;
const samples = new Map();
const lengths = {
    kick: 0.38,
    snare: 0.29,
    brush: 0.224,
    bass: 0.49,
    keys: 0.84,
    bells: 1.22,
    lift: 0.66,
    chime: 0.93,
    pins: 0.94,
    roll: 1.67,
};

// Make the instruments once. Decaying FM supplies the hammer strike of the
// electric piano, and the inharmonic bell modes ring above the chord tones.
function voice(id) {
    if (samples.has(id)) return samples.get(id);
    const wave = new Float32Array(Math.ceil(rate * lengths[id]));
    let seed = 1954,
        lp = 0,
        prev = 0;
    const noise = () => (2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1;
    const { sin, exp } = Math;
    // Each falling pin has a short wooden click followed by its own resonances.
    const impacts =
        id === "pins"
            ? Array.from({ length: 16 }, (_, i) => ({
                  at: i === 0 ? 0 : 0.013 + noise() * 0.012 + i * i * 0.00279,
                  pitch: 413 + noise() * 162,
                  strength: 0.57 / (1 + i * 0.21),
              }))
            : null;
    const notes = id === "lift" ? [880, 659.25] : [698.46, 880, 1046.5, 1396.91];
    for (let i = 0; i < wave.length; i++) {
        const t = i / rate,
            a = tau * t,
            n = noise(),
            high = n - prev;
        prev = n;
        lp += 0.14 * (n - lp);
        let value = 0;
        switch (id) {
            case "kick":
                value = sin(49 * a + 5.3 * (1 - exp(-69 * t))) * exp(-12 * t) + 0.34 * n * exp(-288 * t);
                break;
            case "snare":
                value =
                    0.64 * (n - lp) * exp(-17 * t) +
                    0.66 * sin(181 * a + 1.6 * (1 - exp(-100 * t))) * exp(-24 * t) +
                    0.28 * sin(334 * a) * exp(-32 * t);
                break;
            case "brush":
                value = (high * 0.43 + (n - lp) * 0.43 + 0.13 * sin(4317 * a) + 0.075 * sin(6161 * a)) * exp(-21 * t);
                break;
            case "bass": {
                const p = 82.407 * a + 0.18 * (1 - exp(-120 * t));
                value =
                    (sin(p) + 0.36 * sin(2 * p + 0.14) + 0.16 * sin(3 * p + 0.06)) * exp(-6.92 * t) +
                    (0.18 * sin(5 * p) + 0.28 * lp) * exp(-53 * t);
                break;
            }
            case "keys": {
                const p = 261.626 * a;
                value =
                    (0.72 * sin(p + 1.21 * exp(-12 * t) * sin(2.006 * p)) + 0.29 * sin(p * 1.003)) * exp(-5.73 * t) +
                    0.086 * sin(4.006 * p) * exp(-24 * t);
                break;
            }
            case "bells": {
                const p = 523.251 * a;
                value =
                    (0.88 + 0.12 * sin(5.7 * a)) * sin(p) * exp(-4.15 * t) +
                    0.38 * sin(3.992 * p) * exp(-11 * t) +
                    0.19 * sin(6.73 * p) * exp(-21 * t);
                break;
            }
            case "roll":
                value =
                    (lp * 0.83 + sin(51 * a + 34 * t * t) * 0.18 + 0.071 * sin(99 * a)) *
                    (1 - 0.44 * t) *
                    (0.69 + 0.19 * sin(5 * a) + 0.09 * sin(13 * a)) *
                    Math.min(1, t * 13);
                break;
            case "pins":
                for (const p of impacts) {
                    const u = t - p.at;
                    if (u < 0) break;
                    if (u < 0.18)
                        value +=
                            p.strength *
                            ((sin(p.pitch * tau * u) + 0.42 * sin(p.pitch * tau * u * 2.32)) * exp(-40 * u) + n * exp(-165 * u));
                }
                break;
            case "lift":
            case "chime": {
                for (let j = 0; j < notes.length; j++) {
                    const u = t - j * (id === "lift" ? 0.161 : 0.087);
                    if (u < 0) break;
                    const p = notes[j] * tau * u;
                    value += (sin(p) + 0.22 * sin(2.011 * p) + 0.14 * sin(3.88 * p)) * exp(-6.4 * u) * Math.min(1, u * 500);
                }
                break;
            }
        }
        const attack = id === "bass" || id === "keys" ? 112 : 22;
        wave[i] = value * Math.min(1, i / attack, (wave.length - 1 - i) / 750);
    }
    samples.set(id, wave);
    return wave;
}

// Fmaj9 → D7(b9) → Gm9 → C13. Walk toward the next root at the bar line.
// Each pair of sixteenths shares a lead tone, keeping dense edits singable.
const changes = [
    { bass: [41, 45, 48, 39], keys: [53, 57, 64, 67], bells: [76, 79, 81, 84, 81, 79, 76, 72] },
    { bass: [38, 45, 42, 42], keys: [54, 60, 63, 69], bells: [78, 81, 84, 87, 84, 81, 78, 75] },
    { bass: [43, 46, 50, 37], keys: [53, 58, 62, 69], bells: [74, 77, 79, 81, 82, 81, 79, 77] },
    { bass: [36, 40, 43, 40], keys: [52, 58, 62, 69], bells: [76, 79, 81, 82, 79, 76, 74, 72] },
];
const ratio = (note, base) => 2 ** ((note - base) / 12);
function score(song, index, at, emit) {
    const step = index % 16,
        chord = changes[Math.floor(index / 16) % 4];
    const on = (row) => activeStep(song.rows[row], step);
    const accent = step % 4 === 0 ? 1 : step % 2 === 0 ? 0.86 : 0.74;
    if (on(0)) emit("kick", at, 1, 0.444 * accent, 0);
    if (on(1)) emit("snare", at + 0.005, 1, 0.273 * accent, -0.105);
    if (on(2)) emit("brush", at, step % 4 === 2 ? 0.88 : 1.12, 0.134 * accent, 0.35);
    if (on(3)) emit("bass", at + 0.002, ratio(chord.bass[step >> 2], 40), 0.262, -0.065);
    if (on(4)) chord.keys.forEach((note, i) => emit("keys", at + i * 0.004, ratio(note, 60), 0.079 * accent, -0.29 + i * 0.094));
    if (on(5)) emit("bells", at + 0.006, ratio(chord.bells[step >> 1], 72), 0.136, 0.235);
}
// Delay the second eighth note of each quarter. Every pair still ends on time.
const duration = (bpm, index) => (15 / bpm) * (index % 4 < 2 ? 1.14 : 0.86);

export function createPlayer(audio) {
    const buffers = new Map();
    let ctx = null,
        output = null,
        current = 0,
        index = 0,
        next = 0;
    const due = [];
    function ready() {
        if (!audio.context || !audio.musicBus) return false;
        if (ctx !== audio.context) {
            stop();
            ctx = audio.context;
            buffers.clear();
        }
        return ctx.state === "running";
    }
    function play(bus, id, when, speed, level, pan) {
        if (!buffers.has(id)) {
            const wave = voice(id);
            const buffer = ctx.createBuffer(1, wave.length, rate);
            buffer.copyToChannel(wave, 0);
            buffers.set(id, buffer);
        }
        const source = ctx.createBufferSource(),
            gain = ctx.createGain();
        source.buffer = buffers.get(id);
        source.playbackRate.value = speed;
        gain.gain.value = level;
        source.connect(gain);
        if (pan) {
            const panner = ctx.createStereoPanner();
            panner.pan.value = pan;
            gain.connect(panner);
            panner.connect(bus);
        } else gain.connect(bus);
        source.start(when);
    }
    const emit = (...args) => play(output, ...args);
    function stop() {
        if (output) {
            // Ramp the old bus, including any hits scheduled just ahead of the playhead.
            const old = output;
            old.gain.setTargetAtTime(0, ctx.currentTime, 0.011);
            setTimeout(() => old.disconnect(), 90);
            output = null;
        }
        due.length = 0;
        current = 0;
        index = 0;
    }
    return {
        stop,
        get beat() {
            return current;
        },
        update(song) {
            if (!song) {
                stop();
                return;
            }
            if (!ready()) return;
            if (!output) {
                output = ctx.createGain();
                output.connect(audio.musicBus);
                next = ctx.currentTime + 0.035;
            }
            const now = ctx.currentTime;
            while (due.length && due[0].at <= now) current = due.shift().step;
            // Skip missed bars after a background-tab suspension, never play a burst.
            const bar = 240 / song.bpm;
            if (next < now - bar) {
                const skip = Math.floor((now - next) / bar);
                index += 16 * skip;
                next += skip * bar;
            }
            while (next < now + 0.12) {
                if (next >= now - 0.025) score(song, index, next, emit);
                if (next <= now) current = index % 16;
                else due.push({ at: next, step: index % 16 });
                next += duration(song.bpm, index++);
            }
        },
        effect(type) {
            const level = { roll: 0.32, pins: 0.38, lift: 0.108, chime: 0.115 }[type];
            if (!level || audio.muted || !ready()) return;
            play(audio.musicBus, type, ctx.currentTime, 1, level, 0);
        },
    };
}

// No live audio graph or microphone required. Add a short decay after the last
// bar so a bell struck on the last step has time to ring out.
export async function renderRecord(input) {
    const song = pattern(input),
        frames = Math.ceil((960 / song.bpm + 1.32) * rate);
    const left = new Float32Array(frames),
        right = new Float32Array(frames);
    function mix(id, when, speed, level, pan) {
        const s = voice(id),
            theta = ((pan + 1) * Math.PI) / 4;
        const l = level * Math.cos(theta),
            r = level * Math.sin(theta);
        for (let i = Math.round(when * rate), p = 0; i < frames && p < s.length - 1; i++, p += speed) {
            const j = Math.floor(p),
                v = s[j] + (s[j + 1] - s[j]) * (p - j);
            left[i] += v * l;
            right[i] += v * r;
        }
    }
    let at = 0;
    for (let i = 0; i < 64; i++) {
        score(song, i, at, mix);
        at += duration(song.bpm, i);
    }
    const wav = new ArrayBuffer(44 + 4 * frames),
        view = new DataView(wav);
    const text = (offset, s) => {
        for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };
    const u16 = (o, v) => view.setUint16(o, v, true),
        u32 = (o, v) => view.setUint32(o, v, true);
    text(0, "RIFF");
    u32(4, wav.byteLength - 8);
    text(8, "WAVEfmt ");
    u32(16, 16);
    u16(20, 1);
    u16(22, 2);
    u32(24, rate);
    u32(28, rate * 4);
    u16(32, 4);
    u16(34, 16);
    text(36, "data");
    u32(40, frames * 4);
    let peak = 0.01;
    for (let i = 0; i < frames; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
    const level = 30000 / peak;
    for (let i = 0; i < frames; i++) {
        view.setInt16(44 + i * 4, Math.round(level * left[i]), true);
        view.setInt16(46 + i * 4, Math.round(level * right[i]), true);
    }
    return new Blob([wav], { type: "audio/wav" });
}
