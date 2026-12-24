// The Last Express. Twenty bars, each four beats at 80 bpm. The music and the
// train share the same pulse until the cat leaves the platform in bar fourteen.
const BAR = 3;
const LENGTH = 20 * BAR;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

// Record one reel at film sound bandwidth. Only one source is needed live,
// including on a seek in the middle of a sustained note or a reverb tail.
async function record() {
    const rate = 24000;
    const tape = new OfflineAudioContext(2, LENGTH * rate, rate);
    const room = tape.createGain();
    const master = tape.createGain();
    room.connect(master);
    master.connect(tape.destination);
    master.gain.value = 1.62;
    master.gain.setValueAtTime(master.gain.value, 58.75);
    master.gain.linearRampToValueAtTime(0, 59.95);

    let seed = 1204;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 31 - 1;

    // Short stereo hall, with a dark, diffuse tail behind the original attack.
    const hall = tape.createConvolver();
    const impulse = tape.createBuffer(2, rate * 1.65, rate);
    for (let i = 0; i < 2; i++) {
        const samples = impulse.getChannelData(i);
        let last = 0;
        for (let k = Math.floor(rate * 0.034); k < samples.length; k++) {
            last = 0.71 * last + 0.29 * random();
            samples[k] = last * Math.exp((-4.2 * k) / rate);
        }
    }
    hall.buffer = impulse;
    const wet = tape.createGain();
    wet.gain.value = 0.42;
    room.connect(hall).connect(wet).connect(master);

    function desk(pan) {
        const node = tape.createStereoPanner();
        node.pan.value = pan;
        node.connect(room);
        return node;
    }
    const left = desk(-0.47),
        right = desk(0.47),
        piano = desk(-0.2),
        horn = desk(0.16);

    function voice(...partials) {
        const imag = Float32Array.of(0, ...partials);
        return tape.createPeriodicWave(new Float32Array(imag.length), imag);
    }
    const keys = voice(1, 0.47, 0.27, 0.13, 0.05, 0.042, 0.022, 0.015);
    const brass = voice(1, 0.42, 0.26, 0.18, 0.085, 0.04, 0.026);
    const bow = voice(1, 0.5, 0.52, 0.29, 0.29, 0.21, 0.14, 0.19, 0.13, 0.08, 0.05, 0.03);
    const pluck = voice(0.88, 1, 0.41, 0.23, 0.09);
    const whistle = voice(1, 0.41, 0.1, 0.1, 0.023);

    function vibrato(freq, cents) {
        const lfo = tape.createOscillator(),
            depth = tape.createGain();
        lfo.frequency.value = freq;
        depth.gain.value = cents;
        lfo.connect(depth);
        lfo.start();
        return depth;
    }
    const stringsL = vibrato(5.2, 6),
        stringsR = vibrato(4.6, 7);
    const solo = vibrato(5.53, 9),
        pipe = vibrato(6.4, 11);

    // Feeding the whole percussion part into a single graph makes its
    // first block visit hundreds of voices that have yet to start.
    // Queue one scene at a time while the offline renderer is suspended.
    const section = 2 * BAR;
    const scenes = Array.from({ length: LENGTH / section }, () => []);
    function queue(t, build) {
        scenes[Math.floor(t / section)].push(build);
    }

    function note(bus, timbre, midi, t, length, level, attack, sustain, tail, modulation, scoop = 0, fall = false) {
        queue(t, () => {
            const osc = tape.createOscillator(),
                gain = tape.createGain();
            osc.setPeriodicWave(timbre);
            osc.frequency.value = hz(midi);
            if (modulation) modulation.connect(osc.detune);
            if (scoop) {
                osc.detune.setValueAtTime(-scoop, t);
                osc.detune.setTargetAtTime(0, t, 0.043);
            }
            const amp = gain.gain;
            amp.setValueAtTime(0, t);
            amp.linearRampToValueAtTime(level, t + attack);
            amp.exponentialRampToValueAtTime(level * sustain, t + length);
            amp.exponentialRampToValueAtTime(0.00002, t + length + tail);
            osc.connect(gain).connect(bus);
            osc.start(t);
            osc.stop(t + length + tail);
            if (fall) {
                osc.frequency.setValueAtTime(hz(midi), t + 0.89);
                osc.frequency.linearRampToValueAtTime(hz(midi - 1.64), t + 1.63);
            }
        });
    }

    function hammer(n, t, volume) {
        note(piano, keys, n, t, 0.83, volume, 0.006, 0.15, 1.2);
        note(piano, keys, n + 0.042, t, 0.19, volume * 0.54, 0.003, 0.13, 0.27);
    }
    const noise = tape.createBuffer(1, rate * 3, rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random();

    function air(freq, q, pan) {
        const filter = tape.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = q;
        filter.frequency.value = freq;
        filter.connect(desk(pan));
        return (t, length, level, attack) => {
            queue(t, () => {
                const source = tape.createBufferSource(),
                    gain = tape.createGain();
                source.buffer = noise;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(level, t + attack);
                gain.gain.exponentialRampToValueAtTime(0.00001, t + length);
                source.connect(gain).connect(filter);
                source.start(t, (1 + random()) * 0.18, length);
            });
        };
    }
    const steam = air(2450, 0.9, 0.34),
        rail = air(1100, 1.8, -0.24),
        puff = air(342, 1.4, -0.13);

    // From the opening minor-major seventh to the major sixth after the catch.
    // Parts from bottom to top are bass, violas, two violins and first violin.
    // prettier-ignore
    const score = [
        [38, 53, 57, 61, 64], [34, 53, 56, 62, 64],
        [38, 53, 57, 60, 64], [31, 53, 58, 62, 69],
        [33, 55, 58, 61, 64], [38, 53, 57, 62, 65],
        [34, 53, 57, 60, 62], [33, 52, 55, 58, 61],
        [31, 53, 58, 62, 69], [36, 52, 58, 62, 65],
        [41, 52, 57, 60, 67], [34, 53, 57, 62, 65],
        [40, 55, 58, 62, 67], [33, 55, 58, 61, 64],
        [38, 54, 57, 61, 66], [35, 54, 57, 62, 66],
        [31, 54, 59, 62, 69], [33, 55, 59, 61, 64],
        [38, 54, 57, 61, 66], [38, 54, 59, 64, 69],
    ];
    score.forEach(([bass, ...chord], bar) => {
        const start = bar * BAR,
            run = bar >= 5 && bar < 13;
        const dynamic = [1, 0.78, 0.32, 0.38, 0.65, 1, 0.8, 0.92, 0.65, 0.74, 0.8, 0.94, 1, 1.2, 1, 0.67, 0.86, 0.82, 1, 0.84][
            bar
        ];
        const end = bar === 13 ? 1.36 : 2.77;
        chord.forEach((n, k) => {
            const time = start + 0.014 * k;
            const amp = 0.027 * dynamic;
            note(left, bow, n - 0.056, time, end, amp, 0.42, 0.87, 0.83, stringsL);
            note(right, bow, n + 0.062, time, end, amp, 0.55, 0.8, 0.88, stringsR);
            hammer(n, time, 0.032 * dynamic);
        });
        note(room, pluck, bass, start, end, 0.108, 0.025, 0.33, 0.4);
        if (bar === 13 || bar === 19) return;
        note(room, pluck, bass + 7, start + 1.5, 0.86, 0.074, 0.016, 0.26, 0.52);
        if (run || bar === 2 || bar === 3) {
            for (const step of [0.78, 2.28]) {
                chord.slice(1).forEach((n, k) => hammer(n, start + step + k * 0.012, 0.025));
            }
        }
    });

    // The opening call returns in major, an octave higher on the piano.
    // prettier-ignore
    const theme = [
        [0, 69, 1.18], [1.28, 72, .2], [1.5, 71, .44], [2.06, 69, .73],
        [3, 65, 1.16], [4.26, 64, .31], [4.69, 62, .94],
        [15, 62, .8], [17.3, 69, .56], [18, 72, 1.23], [19.46, 69, .4], [20, 65, .77],
        [21, 64, .91], [22.04, 65, .33], [22.5, 61, 1.13],
        [24, 58, 1.26], [25.5, 62, .88], [26.46, 65, .38],
        [27, 64, 1.07], [28.27, 62, .38], [28.8, 60, .92],
        [30, 69, .9], [31, 72, .4], [31.55, 76, 1.21], [33, 74, 1],
        [34.24, 72, .37], [34.76, 69, 1.12], [36, 67, .98], [37.16, 70, .55], [37.92, 74, .88],
        [39, 76, 1.36], [42, 74, 1.96], [44.3, 73, .43],
        [45, 69, 1.18], [46.28, 73, .2], [46.5, 71, .44], [47.06, 69, .73],
        [48, 66, 1.16], [49.26, 64, .31], [49.69, 62, .94],
        [51, 61, 1.1], [53.1, 64, .71], [54, 66, 1.12], [55.5, 69, 1.3], [57, 74, 1.63],
    ];
    for (const [t, n, d] of theme) {
        note(horn, brass, n, t, d, 0.103, Math.min(0.1, d / 4), 0.8, 0.37, solo, d > 0.7 ? 50 : 12);
        if (t >= 42) hammer(n + 12, t + 0.042, 0.038);
    }
    // Padded paws on the platform, then the run-up and leap.
    for (const [t, n] of [
        [6, 74],
        [6.5, 69],
        [7.5, 65],
        [8, 64],
        [8.26, 62],
        [9.5, 70],
        [10, 69],
        [10.5, 65],
        [11, 62],
    ]) {
        hammer(n, t, 0.094);
    }
    [64, 67, 70, 73, 76, 79, 82, 85].forEach((n, i) => hammer(n, 38.27 + i * 0.117, 0.078));

    // A struck clock at 12:04. Inharmonic upper partials decay first.
    [1, 2.007, 2.71, 4.18, 5.39].forEach((partial, i) => {
        note(right, keys, 69 + 12 * Math.log2(partial), 12, 1.9 / (1 + i), 0.104 / (1 + i), 0.004, 0.1, 0.66);
    });
    steam(12.75, 2.54, 0.18, 0.85);
    puff(12.75, 2.57, 0.3, 1.01);
    // A four-chime whistle. Each pipe reaches its pitch at a different
    // pressure and the note falls away as the engine passes the camera.
    for (const t of [16, 52]) {
        steam(t, 2.1, 0.065, 0.14);
        for (const [i, n] of [62.08, 69.05, 74.19, 77.1].entries()) {
            note(left, whistle, n, t + i * 0.016, 1.14, t === 16 ? 0.078 : 0.06, 0.11, 0.68, 0.86, pipe, 253, true);
        }
    }
    const sixteenth = BAR / 16;
    for (let step = 0; step < 14 * 16; step++) {
        const t = 13.5 + step * sixteenth;
        if (t >= 39 && t < 42) continue;
        const level = (t < 15 ? 0.5 : t < 24 ? 1 : t < 30 ? 0.47 : t < 39 ? 1.2 : 0.33) * (1 + random() * 0.1);
        const accent = step % 4 === 0;
        puff(t, 0.31, (accent ? 0.31 : 0.12) * level, 0.015);
        steam(t, 0.24, (accent ? 0.073 : 0.032) * level, 0.013);
        if (accent) {
            rail(t, 0.156, 0.13 * level, 0.004);
            rail(t + 0.096, 0.125, 0.098 * level, 0.004);
        }
    }
    const scheduled = scenes.map(async (events, i) => {
        const pause = i > 0 && typeof tape.suspend === "function";
        if (pause) await tape.suspend(section * i - 0.01);
        for (const add of events) add();
        if (pause) await tape.resume();
    });
    const [reel] = await Promise.all([tape.startRendering(), ...scheduled]);
    return reel;
}

export function createOverture(ctx, destination) {
    let reel,
        current,
        disposed = false;
    const ready = record()
        .then((buffer) => {
            if (!disposed) reel = buffer;
        })
        .catch((error) => console.warn("Unable to render Royal score", error));

    function stop() {
        const shot = current;
        current = null;
        if (!shot?.source) return;
        const now = ctx.currentTime;
        const volume = shot.gain.gain;
        const level = volume.value;
        volume.cancelScheduledValues(now);
        volume.setValueAtTime(level, now);
        volume.linearRampToValueAtTime(0, now + 0.026);
        shot.source.stop(now + 0.03);
    }

    function play(offset = 0) {
        stop();
        if (disposed || offset >= LENGTH || !Number.isFinite(offset)) return;
        const shot = { start: ctx.currentTime - Math.max(0, offset) };
        current = shot;
        ready.then(() => {
            if (shot !== current || !reel) return;
            const now = ctx.currentTime;
            const elapsed = now - shot.start;
            if (elapsed >= reel.duration) return;
            const source = ctx.createBufferSource(),
                gain = ctx.createGain();
            shot.source = source;
            shot.gain = gain;
            source.buffer = reel;
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(1, now + 0.025);
            source.connect(gain).connect(destination);
            source.onended = () => {
                source.disconnect();
                gain.disconnect();
                if (shot === current) current = null;
            };
            source.start(now, elapsed);
        });
    }

    return {
        ready,
        play,
        stop,
        dispose() {
            stop();
            disposed = true;
            reel = null;
        },
    };
}
